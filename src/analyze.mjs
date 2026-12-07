import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, '..', 'data', 'chokepoints_2026.csv');

export function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

export function loadDataset(path = DATA_PATH) {
  const raw = readFileSync(path, 'utf8').trim();
  const lines = raw.split(/\r?\n/);
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = Object.fromEntries(headers.map((h, idx) => [h, cols[idx] ?? '']));
    const shares = JSON.parse(row.shares_json);
    const hhi = computeHhi(shares);
    const entries = Object.entries(shares).sort((a, b) => b[1] - a[1]);
    return {
      ...row,
      lead_time_months: Number(row.lead_time_months),
      replacement_capex_usd_bn: Number(row.replacement_capex_usd_bn),
      shares,
      hhi,
      concentration_band: classifyHhi(hhi),
      top_region: entries[0]?.[0] ?? 'UNKNOWN',
      top_share_pct: entries[0]?.[1] ?? 0,
      single_point_of_failure: (entries[0]?.[1] ?? 0) >= 65,
    };
  });
}

export function computeHhi(shares) {
  return Math.round(
    Object.values(shares).reduce((sum, pct) => sum + pct * pct, 0),
  );
}

export function classifyHhi(hhi) {
  if (hhi >= 5000) return 'EXTREME_CHOKEPOINT';
  if (hhi >= 2500) return 'HIGHLY_CONCENTRATED';
  if (hhi >= 1500) return 'MODERATELY_CONCENTRATED';
  return 'DISTRIBUTED';
}

export function summarizeInterdependence(rows) {
  const regionControl = {};
  for (const row of rows) {
    for (const [region, share] of Object.entries(row.shares)) {
      if (region === 'OTHER') continue;
      if (!regionControl[region]) {
        regionControl[region] = {
          region,
          layers_above_50pct: [],
          layers_above_20pct: [],
          max_share_pct: 0,
          exposed_layers_below_10pct: 0,
        };
      }
      const bucket = regionControl[region];
      if (share >= 50) bucket.layers_above_50pct.push(row.layer_id);
      if (share >= 20) bucket.layers_above_20pct.push(row.layer_id);
      if (share > bucket.max_share_pct) bucket.max_share_pct = share;
    }
  }
  for (const bucket of Object.values(regionControl)) {
    bucket.exposed_layers_below_10pct = rows.filter(
      (r) => (r.shares[bucket.region] ?? 0) < 10,
    ).length;
    bucket.can_achieve_autarky = bucket.exposed_layers_below_10pct === 0;
  }
  return Object.values(regionControl).sort(
    (a, b) => b.layers_above_50pct.length - a.layers_above_50pct.length || b.max_share_pct - a.max_share_pct,
  );
}

export function simulateDisruption(rows, regionCode) {
  const impacted = rows
    .filter((r) => (r.shares[regionCode] ?? 0) >= 20)
    .map((r) => ({
      layer_id: r.layer_id,
      layer_name: r.layer_name,
      region_share_pct: r.shares[regionCode],
      lead_time_months: r.lead_time_months,
      replacement_capex_usd_bn: r.replacement_capex_usd_bn,
    }))
    .sort((a, b) => b.region_share_pct - a.region_share_pct);

  return {
    region: regionCode,
    impacted_layer_count: impacted.length,
    total_replacement_capex_usd_bn: Number(
      impacted.reduce((s, x) => s + x.replacement_capex_usd_bn, 0).toFixed(1),
    ),
    max_lead_time_months: impacted.reduce((m, x) => Math.max(m, x.lead_time_months), 0),
    impacted_layers: impacted,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rows = loadDataset();
  const spof = rows.filter((r) => r.single_point_of_failure);
  const summary = summarizeInterdependence(rows);
  const regionArg = process.argv.find((a) => a.startsWith('--disrupt='));

  if (regionArg) {
    const code = regionArg.split('=')[1].toUpperCase();
    console.log(JSON.stringify(simulateDisruption(rows, code), null, 2));
  } else {
    console.log('=== Global AI Infrastructure Chokepoints Dataset v1.0 (Victor Brooks / Digbijoy Labs) ===');
    console.log(`Layers analyzed: ${rows.length} | Single-point chokepoints (>=65% share): ${spof.length}`);
    console.log('\nTop Concentration Layers (by HHI):');
    for (const r of [...rows].sort((a, b) => b.hhi - a.hhi)) {
      console.log(
        `  ${r.layer_id} | HHI ${String(r.hhi).padStart(5)} | ${r.top_region.padEnd(3)} ${String(r.top_share_pct).padStart(3)}% | ${r.layer_name} (${r.concentration_band})`,
      );
    }
    console.log('\nRegional Interdependence Check (Can Any Region Achieve Full Autarky?):');
    for (const item of summary.slice(0, 8)) {
      console.log(
        `  ${item.region.padEnd(4)} | >=50% control: ${String(item.layers_above_50pct.length).padStart(2)} layers | <10% domestic share in: ${String(item.exposed_layers_below_10pct).padStart(2)}/${rows.length} layers | Autarky: ${item.can_achieve_autarky}`,
      );
    }
  }
}

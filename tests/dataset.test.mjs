import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  loadDataset,
  computeHhi,
  classifyHhi,
  summarizeInterdependence,
  simulateDisruption,
} from '../src/analyze.mjs';

const rows = loadDataset();

describe('Global AI Infrastructure Chokepoints Dataset v1.0', () => {
  test('contains 16 distinct physical stack layers with complete source citations', () => {
    assert.equal(rows.length, 16);
    const ids = new Set(rows.map((r) => r.layer_id));
    assert.equal(ids.size, 16);
    for (const r of rows) {
      assert.ok(r.layer_name.length > 5, `missing name for ${r.layer_id}`);
      assert.ok(r.primary_sources.length > 10, `missing primary_sources for ${r.layer_id}`);
      assert.match(r.primary_sources, /2025|2026/, `primary_sources missing date year for ${r.layer_id}`);
      assert.ok(r.estimate_basis && r.estimate_basis.length > 10, `missing estimate_basis for ${r.layer_id}`);
      assert.ok(r.lead_time_months >= 12, `unrealistic lead time for ${r.layer_id}`);
      assert.ok(r.replacement_capex_usd_bn > 0, `invalid capex for ${r.layer_id}`);
    }
  });

  test('regional percentage shares sum to exactly 100 on every layer', () => {
    for (const r of rows) {
      const total = Object.values(r.shares).reduce((a, b) => a + b, 0);
      assert.equal(total, 100, `${r.layer_id} shares sum to ${total}, expected 100`);
    }
  });

  test('HHI math and classification bands are exact', () => {
    assert.equal(computeHhi({ NL: 100 }), 10000);
    assert.equal(classifyHhi(10000), 'EXTREME_CHOKEPOINT');
    assert.equal(classifyHhi(3000), 'HIGHLY_CONCENTRATED');
    assert.equal(classifyHhi(1800), 'MODERATELY_CONCENTRATED');
    assert.equal(classifyHhi(1200), 'DISTRIBUTED');
    const euv = rows.find((r) => r.layer_id === 'L01');
    assert.equal(euv.hhi, 10000);
    assert.equal(euv.single_point_of_failure, true);
  });

  test('empirical core finding: zero individual countries achieve unilateral autarky across all 16 layers', () => {
    const summary = summarizeInterdependence(rows);
    assert.ok(summary.length >= 6);
    for (const region of summary) {
      assert.equal(
        region.can_achieve_autarky,
        false,
        `${region.region} unexpectedly showed full autarky`,
      );
      assert.ok(
        region.exposed_layers_below_10pct >= 6,
        `${region.region} has fewer than 6 exposed layers`,
      );
    }
  });

  test('disruption simulator identifies multi-layer shock exposure for major hubs', () => {
    for (const code of ['TW', 'KR', 'JP', 'US', 'CN', 'NL']) {
      const shock = simulateDisruption(rows, code);
      assert.ok(shock.impacted_layer_count >= 1, `${code} should impact at least 1 layer`);
      assert.ok(shock.total_replacement_capex_usd_bn > 0);
    }
  });
});

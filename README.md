# Global AI Infrastructure Chokepoints Dataset (v1.0)

> [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/digbijoylabs/open-labs-and-notebooks/blob/main/notebooks/ai_chokepoints_hhi_simulator_kaggle_colab.ipynb) · **Free Companion Briefing:** [Download Global AI Chokepoints 2026 Briefing (v1.0.0 Release)](https://github.com/digbijoylabs/ai-chokepoints-dataset/releases/tag/v1.0.0)


**Author:** Victor Brooks — Digbijoy Labs Publications (`contact@digbijoylabs.com`)  
**Companion Monograph:** [*The Sovereign Illusion: AI, Geopolitics, and Power in an Interdependent World*](https://digbijoylabs.com/books/the-sovereign-illusion/) · [CERN Zenodo DOI `10.5281/zenodo.24100427`](https://doi.org/10.5281/zenodo.24100427) · [Interactive Simulator](https://digbijoylabs.github.io/the-sovereign-illusion/)  
**License:** MIT (code) / CC-BY-4.0 (dataset CSV)

---

## Why This Dataset Exists

Public debates about "sovereign AI" frequently focus on foundation-model weights while overlooking the 16 physical industrial layers required to manufacture, cool, interconnect, and power frontier compute.

This open, zero-dependency dataset and analyzer measures geographic concentration (via the **Herfindahl–Hirschman Index, HHI**) across **16 physical layers**—from 13.5nm EUV lithography scanners in the Netherlands and multilayer optics in Germany, to photoresists and 300mm wafers in Japan, HBM3E/HBM4 stacks in South Korea, sub-5nm logic fabrication and CoWoS packaging in Taiwan, EDA and high-purity quartz in the United States, and midstream gallium, germanium, and rare-earth refining in China.

### Headline Empirical Finding
**No single country or regional bloc holds ≥10% domestic capacity across all 16 layers.** Every major semiconductor or AI economy remains structurally exposed on at least half the physical stack, with multi-year lead times (12–60 months) and tens of billions of dollars in replacement capital expenditure per layer.

---

## Quick Start (Zero Dependencies, Node.js ≥ 20)

```bash
# Run full 16-layer HHI concentration & regional interdependence report
npm run analyze

# Simulate a supply disruption in any regional hub (TW, KR, JP, NL, DE, US, CN)
node src/analyze.mjs --disrupt=TW
node src/analyze.mjs --disrupt=KR
node src/analyze.mjs --disrupt=JP
node src/analyze.mjs --disrupt=CN

# Run automated schema, share-sum, and HHI math tests
npm test
```

---

## Dataset Schema (`data/chokepoints_2026.csv`)

| Column | Type | Description |
| :--- | :--- | :--- |
| `layer_id` | string | Unique identifier (`L01`–`L16`) |
| `layer_name` | string | Physical supply-chain layer |
| `stack_tier` | string | `Equipment`, `Materials`, `Design`, `Fabrication`, `Packaging`, `Memory`, `Minerals`, `Energy`, `Connectivity`, `Compute` |
| `primary_bottleneck` | string | Core physical or industrial constraint |
| `lead_time_months` | integer | Typical greenfield/expansion lead time in months |
| `replacement_capex_usd_bn` | number | Indicative global greenfield replication capex (USD billions) |
| `estimate_basis` | string | Explicit disclosure of estimate basis and source year range (`2025-2026`) |
| `shares_json` | JSON object | Indicative regional market-share estimates summing to `100` |
| `primary_suppliers` | string | Representative industrial leaders |
| `primary_sources` | string | Public corporate filings, industry associations, and agencies (ASML, TSMC, SK Hynix, USGS, IEA, SEMI, TeleGeography) |
| `notes` | string | Analytical context and cross-layer dependencies |

---

## Methodology, Limitations & Community Corrections

- Market shares are rounded, order-of-magnitude structural estimates synthesized from public annual reports (ASML Form 20-F, TSMC/SK Hynix/Micron/Synopsys/Cadence filings), USGS Mineral Commodity Summaries, IEA Electricity & Critical Minerals reports, SEMI industry surveys, and TeleGeography submarine cable data.
- This dataset is designed for **structural stress-testing and policy/engineering analysis**, not securities valuation or real-time procurement pricing.
- **Pull requests and sourced corrections are welcome**: open an issue or email `contact@digbijoylabs.com` with a primary filing URL to update any layer share or lead-time estimate.

---

## Citation

See [`CITATION.cff`](./CITATION.cff) or cite:

> Brooks, V. (2026). *Global AI Infrastructure Chokepoints Dataset (v1.0)*. Digbijoy Labs Publications. Companion to *The Sovereign Illusion* (Zenodo DOI: `10.5281/zenodo.24100427`).

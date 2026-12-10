# Citations

Marx Atlas v3 使用的第三方历史地理数据、原典权威文献、学术百科与开源工具署名及许可说明。

## Geographic Data

### CShapes-Europe (1815–1925 TopoJSON Subset)

- **License:** CC BY-NC-SA 4.0 (Attribution-NonCommercial-ShareAlike 4.0 International)
- **Source:** https://icr.ethz.ch/data/cshapes/
- **Used in:**
  - `public/geo/cshapes-europe-1815-1925.topo.json` (312.7 KB，由 `scripts/compress-cshapes.ts` 裁剪并量化压缩，较原 4.47 MB GeoJSON 瘦身 **93.0%**；原始 4.47 MB 存档源永久保留于 `m-b2-complete` 分支，v3 主分支已移除冗余未压缩资产)
  - 专题 2「19 世纪西欧精绘流亡图」严格锁定 `1818–1883` 年代切片并采用兰伯特等角圆锥投影（`d3.geoConicConformal`）渲染。
- **Citations:**
  - Schvitz, G., Girardin, L., Rüegger, S., Weidmann, N. B., Cederman, L.-E., & Gleditsch, K. S. (2022).
    Mapping the international system, 1886-2019: The CShapes 2.0 dataset.
    _Journal of Conflict Resolution_, 66(1), 144-161.
  - Cederman, L.-E., Girardin, L., & Schvitz, G. (2025).
    _The Atlas of Western European States, 1816-2020_. Cambridge University Press.
- **ShareAlike obligation:** Marx 项目本身 MIT · cshapes 数据子集（`public/geo/cshapes-*`）
  保留原 CC BY-NC-SA 4.0 license · downstream 使用此数据须沿 SA / NC 链。

## Primary Texts & Scholarly Sources (v3 Canonical Knowledge Graph)

All **12 canonical JSON tables** in `data/canonical/` (compiled to `public/data/marx-atlas.json`, containing **146 verbatim bilingual primary-source quotations**) pass `scripts/validate-data.ts` 8-gate enforcement and `scripts/verify-citations.ts` real HTTP link verification (**174 unique URLs verified, 0 broken 404s** — see [`docs/2026-12-10-citation-http-verification.md`](2026-12-10-citation-http-verification.md)):

- **MEGA² / MEGAdigital** (*Marx-Engels-Gesamtausgabe*, Berlin-Brandenburgische Akademie der Wissenschaften / IMES): https://megadigital.bbaw.de/
- **Marxists Internet Archive (MIA)** — English *MECW* & 中文马克思主义文库（中央编译局《马克思恩格斯全集/文集》译本体系）: https://www.marxists.org/
- **Stanford Encyclopedia of Philosophy (SEP)** — *Karl Marx* & related peer-reviewed entries: https://plato.stanford.edu/entries/marx/
- **Encyclopædia Britannica** — Biographical & historical cross-verification: https://www.britannica.com/biography/Karl-Marx
- **Karl-Marx-Haus (Friedrich-Ebert-Stiftung, Trier)** — Biographical chronology & Trier archive: https://www.fes.de/museum-karl-marx-haus

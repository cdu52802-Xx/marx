# Marx Atlas v2 · 全权接手续接锚点（Progress Anchor · 2026-12-10）

> **⚡ 最新交接入口（v3 推翻重构已获拍板）**：请直接转读 **[`docs/2026-12-10-v3-handoff-anchor.md`](2026-12-10-v3-handoff-anchor.md)**（配套 [`specs/2026-12-10-marx-atlas-v3-overhaul-spec.md`](../specs/2026-12-10-marx-atlas-v3-overhaul-spec.md) 与 [`plans/2026-12-10-marx-atlas-v3-execution-plan.md`](../plans/2026-12-10-marx-atlas-v3-execution-plan.md)）。本文件留作 v2 阶段完结历史记录。
>
> **用途**：30 秒重建上下文（遵循 `AGENTS.md` 跨窗口持续性协议）。新窗口或协作 AI 接手时，先读本文件，再按需延伸至下方关联文档。
> **当前状态**：**M0–M6 核心交付已全部实现并通过 3 轮真实 Chromium 视觉/交互回归 QA（0 console errors / 0 pageerrors）**，所有代码位于新建分支 **`v2-marx-atlas`** 工作区，等待 PM 人工 review 后决定是否 commit / push / 合并部署。
> **分支保护**：`main` 与归档分支 `m-b2-complete`（`006f536`）保持完整无损。

---

## 1. 本次 v2 全权接手落档文档地图

| 文档路径 | 角色定位 | 核心内容 |
|---|---|---|
| [`docs/2026-12-10-takeover-audit.md`](2026-12-10-takeover-audit.md) | 深度体检报告 | 旧版 5 大类数据污染与 4 大工程隐疾诊断（Wikidata 噪声、Magee 普及书、3 处学理纠偏、EB Garamond 未加载、`B-7` 根因、1,754 行 `main.ts`、4.47MB GeoJSON） |
| [`docs/2026-12-10-authoritative-marx-dossier.md`](2026-12-10-authoritative-marx-dossier.md) | 权威资料考证档案（Academic SSOT） | Tier 1/2/3 来源白名单（MEGA² / MIA / SEP / Britannica / Karl-Marx-Haus / CShapes）、四时期 13 站精确轨迹、23 部原典（写作年/出版年分离）、45 人物、14 概念 + 45 后来者旁注矩阵 |
| [`specs/2026-12-10-marx-atlas-v2-design.md`](../specs/2026-12-10-marx-atlas-v2-design.md) | v2 第一性原理设计规格书 | 学者 × PM × UI/UX × 工程师四视角、「一库四镜」架构、视觉风格定调、CSS Grid 应用壳、开源库选型矩阵、DR-201~210 |
| [`plans/2026-12-10-marx-atlas-v2-workflow-plan.md`](../plans/2026-12-10-marx-atlas-v2-workflow-plan.md) | 工作流与工程计划 | 五层质量门禁工作流、Zod v4 七重反脏数据校验规范、M0–M6 排期与验收标准 |
| [`docs/2026-12-10-v2-atlas-takeaway.md`](2026-12-10-v2-atlas-takeaway.md) | 阶段完结 Takeaway（Compound Engineering） | 量化交付指标、3 轮真实浏览器 QA 排雷复盘（含 `versor@1.0.1` API 陷阱与 `d3-zoom` `SVGLength` 陷阱）、后续演进建议 |
| **`docs/2026-12-10-takeover-progress-anchor.md`** | **本文件（续接锚点）** | 当前状态 + 实测证据 + 下一步 PM 拍板项 |

---

## 2. 已拍板决策与里程碑总表

- **PM 拍板决策**：`1A`（首屏落地镜头 1「思想星图」） / `2A`（朱砂红 `#8b2635` 主角与书眉强调 + 学术深紫 `#5b3a8c` 人物实体） / `3A`（Preact ~4KB UI 壳层 + 纯 TypeScript D3 渲染引擎）。

| Milestone | 内容 | 状态 | 实测证据 |
|---|---|---|---|
| **M0** | 体检审计 + 权威考证 + v2 规格书 + 工作流计划 | ✅ **已完成** | 4 份深度文档落库 |
| **M1** | 零脏数据底座（Zod v4 七重门禁 + 9 张权威 JSON 表 + CShapes TopoJSON 瘦身） | ✅ **已完成** | `npm run data:validate` **0 errors**；`marx-atlas.json` **252.5 KB**；CShapes **4,467 KB → 312.7 KB (-93.0%)** |
| **M2** | CSS Grid 应用壳 + 完整字体链 + MiniSearch ⌘K 跨语种搜索 + 统一《编辑档案抽屉》 + 四时期时空轴 | ✅ **已完成** | `index.html` 加载 6 套字体；不透明 `#fcfaf4` 抽屉 + `← 返回` 历史栈 |
| **M3** | 镜头 1「思想星图」（铜版四象限确定性轨道 + 7+7 双环概念 + 可展开百年回响外环 + 1-hop 聚光灯） | ✅ **已完成** | 0 遮挡、外环自动 `0.5×` 适配 |
| **M4** | 镜头 2「生平编年与历史地图」（32 事件 + 13 站轨迹 + CShapes 动态国界 + `versor` 拖拽飞越 + 「▶ 生平导览」 + `B-7` 根治） | ✅ **已完成** | 3 轮真实浏览器实测欧洲 6.8× 居中、导览 0 报错、密集城市/人物点选 100% 命中 |
| **M5** | 镜头 3「论战谱系」（93 主张 + 45 弧 + `d3-delaunay` 拾取 + 弧向对齐图例）+ 镜头 4「概念词典」（14 概念 + 45 后来者旁注） | ✅ **已完成** | 镜头切换 0 `SVGLength` 报错、绿弧左下/红弧右上一致、4 域筛选胶囊无截断 |
| **M6** | 质量门禁、3 轮实机视觉回归 QA、文档收官 | ✅ **已完成（待提交）** | `eslint --max-warnings=0` **0/0**；`vite build` **831ms (JS 80.49 KB gzip)**；8 组 v2+核心单测 **106/106 passed** |

---

## 3. 诚实披露的已知环境差异与非阻塞尾项

1. **本地 Playwright CLI 二进制缺失**：本机缓存路径 `D:\Software\Cache\ms-playwright\chromium_headless_shell-1217\...` 未安装浏览器可执行文件，故 `e2e/v2-marx-atlas.spec.ts`（6 条用例）尚未经 Playwright CLI 本地跑通；所有真实 Chromium 交互与视觉回归已由内置 Chromium 浏览器子代理分 3 轮实测覆盖。若需本机跑 Playwright CLI，可先执行 `npm run e2e:install`。
2. **既有 v1 旧测试基线未动**：`tests/unit/` 下保留的 2 处历史 v1 测试文件（`geographic-data.test.ts`、`search-result-popover.test.ts`）存在接手前已有的 TS 静态告警；v2 新增全部源码、脚本与测试（`src/`、`scripts/validate-data.ts`、`build-atlas-data.ts`、`compress-cshapes.ts`、`tests/unit/v2-*.test.ts`）均 **0 TypeScript 错误**。
3. **镜头 3 微小视觉余量**：在 `1440×900` 默认 `0.76×` 下，马克思 `1852–1865` 最底端几行主张尾部仍略与右下角图例框重合（用户可平移/缩放查看，不阻塞交互；后续可给图例加一键折叠按钮）。

---

## 4. 下一步操作建议（待 PM 确认）

1. 在浏览器打开本地预览核验体验：**`http://localhost:4173/marx/`**（预览服务已在后台就绪）。
2. 审核满意后，按 `AGENTS.md` 原子提交规范在 `v2-marx-atlas` 分支使用 `git commit -F <file>` 分批提交并 `git push -u origin v2-marx-atlas`。
3. 决定是否将 `v2-marx-atlas` 合并至 `main` 以触发 GitHub Pages 自动部署（保留 `m-b2-complete` 分支作旧版对照存档）。

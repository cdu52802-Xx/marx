# Marx Atlas v3 · 推翻重构执行计划（Execution Plan · 2026-12-10）

> 配套规格书：[`specs/2026-12-10-marx-atlas-v3-overhaul-spec.md`](../specs/2026-12-10-marx-atlas-v3-overhaul-spec.md)
> 执行前提：新窗口接手后，**直接从 Phase 1 开始按序落地**，无需再次向 PM 重复确认已拍板的大方向（除非遇到新的架构歧义）。

---

## Phase 1 · 全仓彻底清仓（Legacy Purge）

- [ ] **1.1 删除 `src/` 32+ 旧版死文件**：`src/main.ts`、`src/styles.css`、`src/components/`、`src/viz/`、`src/data/`、`src/types/Claim.ts`、`src/types/Node.ts`、`src/types/d3-geo-projection.d.ts`、`src/lib/{claim-schema,d3,geographic-data,geographic-relations,marx-itinerary,projection,schema,search-curate,search-index,versor-drag}.ts`。
- [ ] **1.2 删除旧版死测试与旧脚本**：删除 `tests/unit/` 中全部旧版测试（仅保留 `historical-borders.test.ts`、`border-names-zh.test.ts`、`great-circle.test.ts` 与 `v2-*.test.ts` 并按需重命名/扩充）；删除 `e2e/{m-b1-header-search,m-b2-geomap,m5-linea-zoom}.spec.ts`；删除 `scripts/` 下所有旧版 Wikidata/Magee 抓取和转换脚本（仅留 `validate-data.ts`、`build-atlas-data.ts`、`compress-cshapes.ts`）。
- [ ] **1.3 删除冗余静态资产**：删除 `public/geo/cshapes-europe.geojson` (4.47 MB)、`public/m4-archive/`、`public/m-b1-search-ux-mockup.html`、`public/m5-r2-arc-interaction-mockup.html`、`public/m5-stage3-brainstorm.html`；**保留** `public/m3-archive/`、`public/styles/`、`public/geo/cshapes-europe-1815-1925.topo.json`、`public/data/`。
- [ ] **1.4 清理 `package.json` & `tsconfig.json` & `.prettierignore`**：如确认不再用 `versor` / `d3-geo-projection`，用 `npm uninstall`（`BypassSandbox: true`）移除并清理对应类型文件；确保 `npm run typecheck` 全仓 0 错误！
- **阶段门禁**：`npm run typecheck` **0 errors**（全仓无任何旧测试报错）。

---

## Phase 2 · 权威原典语料升级与实网 HTTP 验链

- [ ] **2.1 升级 TypeScript 模型与 Zod v4 八重门禁**：更新 `src/types/atlas.ts`、`scripts/validate-data.ts`、`scripts/build-atlas-data.ts`，支持 `PrimaryQuote`（中译 + 原文 + 语言 + 精确卷页 + URL）、`Letter`（`data/canonical/letters.json`）、`DebateClash`（`data/canonical/debates.json`）、`LearningPath`（3 条策展路线）、以及 `Work` 的精读扩展字段（`writing_context`、`mega_history`、`structure_outline`、`primary_quotes`、`scholarly_debates`）。
- [ ] **2.2 联网权威考据补全数据**：
  - 使用 `search_web` 核查 MEGA² / MEGAdigital、MIA（英文 MECW + 中文马恩全集）、SEP、Britannica、Karl-Marx-Haus 的准确原典直引、德/英原文与精确链接；
  - 编写 `data/canonical/letters.json`（10 封里程碑书信，含已初步检索验证的 MIA URLs）；
  - 编写 `data/canonical/debates.json`（5 大思想交锋议题与结构化原典对垒卡）；
  - 升级 `data/canonical/works.json`（23 部著作全量补齐写作语境、MEGA² 版本史、章节导读、中德原典直引与学界争议）；
  - 升级 `data/canonical/claims.json`（全部 38 条马克思核心主张 + 关键交锋对手主张补齐 `primary_quote`）与 `concepts.json`（14 概念补齐原典直引与学界争鸣）。
- [ ] **2.3 实网 HTTP 全量验链（`scripts/verify-citations.ts`）**：
  - 编写限流并发探测脚本（`BypassSandbox: true` 执行真实网络请求），检查全库每一条唯一 URL；
  - 修复所有 404/失效链接（绝不保留死链或伪造 URL），生成带时间戳的验链证据报告 `docs/2026-12-10-citation-http-verification.md`。
- **阶段门禁**：`npm run data:validate` **0 errors** + `npm run data:verify-links` **0 条 404 死链** + `npm run data:build` 成功编译。

---

## Phase 3 · 应用壳层、上下文时间轴与全幅杂志精读升级

- [ ] **3.1 升级 `src/state/store.ts` 与 `src/lib/search-engine.ts`**：
  - 支持 `letters`（书信）、`debates`（5 大交锋）、`learningPaths`（3 条策展路线步进状态）、以及 `fullReaderTarget`（人物/著作/书信/概念全幅杂志精读态）；
  - `MiniSearch` 索引纳管书信、原典直引全文与交锋议题。
- [ ] **3.2 上下文感知外壳（`AppShell.tsx` + `global.css`）**：
  - CSS Grid 动态切换行模板：在时空视图（镜头 1 / 镜头 2）渲染 3 行（报头 + 舞台 + 时间轴），在精读/剧场视图（镜头 3 剧场模式 / 镜头 4 精读库 / 全幅档案态）渲染 2 行（报头 + 全高舞台），彻底消除无关时间轴占位！
  - 在镜头 2 中将时间轴默认/范围锁定为 **`1818–1883` 四时代历史国界**。
- [ ] **3.3 双层级阅读体验（`DossierDrawer.tsx` + 新增 `FullReaderView.tsx`）**：
  - 抽屉新增 **「原典直引（朱砂边栏 + 斜体原文 + 卷页）」与「学者导读」双层视觉区分**；
  - 抽屉顶部增加 **「展开全幅精读 ↗」** 按钮，一键打开全宽杂志级人物传记 / 著作精读 / 书信档案 / 概念词典页。

---

## Phase 4 · 重写专题 1（分层语义星图）与专题 2（19 世纪西欧精绘地图）

- [ ] **4.1 重写镜头 1（`src/lenses/constellation/`）**：
  - 构建 **5 大时代星团分层布局**（首屏仅渲染 ~18–22 个高可读大字星标，零拥挤、零蜘蛛网），支持点击任一星团平滑语义缩放潜入该时代全量节点 + 一键切换「分时代星团 / 全图星盘」；
  - 集成 **「策展精读路线（3 条主题路线）」** 轻量卡片导览条与步进控制条（跨镜头平滑联动跳转）。
  - 铭记防坑：`d3-zoom` 必须显式传入像素 `.extent([[0, 0], [w, h]])` 防 Chrome `SVGLength` 报错。
- [ ] **4.2 重写镜头 2（`src/lenses/chronicle-atlas/` + 新增 `src/lib/europe-projection.ts`）**：
  - 用 `d3.geoConicConformal()` 构建 **19 世纪西欧—中欧专属精绘投影**（聚焦伦敦–巴黎–布鲁塞尔–莱茵兰–柏林，核心区占画布 ~78%），彻底告别红圈重叠与右侧无效留白；
  - 右下角绘制独立线框 **「1882 阿尔及尔疗养」北非插图框（Inset Map）**，点击可高亮并打开第 12 站档案；
  - 锁定 **1818–1883** 四时代政区快捷按钮（`1818` / `1848` / `1867` / `1875`），绝对禁止出现 1924 年“苏联”穿帮；
  - 保持并验证 **B-7 三层防线** + **「▶ 生平导览」13 站丝滑飞越** + 零遮挡的 `.tour-caption-bar`。

---

## Phase 5 · 重写专题 3（五大交锋剧场 + 45° 海报）与专题 4（典籍书信词典库）

- [ ] **5.1 重写镜头 3（`src/lenses/debates/`）**：
  - 默认落地 **「五大思想交锋剧场」**（顶部 5 场大论战切换 + 双栏原典直引对垒卡 + 争鸣焦点与范式跃迁解读）；
  - 保留右上角切换按钮 **`45° 谱系海报`**，并为海报图例增加一键折叠功能，彻底消除底部主张文字遮挡。
- [ ] **5.2 升维镜头 4（`src/lenses/library/` 替代旧 `concepts/`）**：
  - 三联典籍书架：**`原典著作 (23)` | `关键书信 (10)` | `核心概念与百年回响 (14)`**；
  - 每部著作展示写作背景、MEGA² 版本流传、结构导读、中德原典直引与学界争议；每封书信展示收信人/日期/地点、原典摘录与思想转折意义；概念词典补齐原典直引与学界争鸣。

---

## Phase 6 · 全仓门禁、真机多轮视觉 QA 与文档收官

- [ ] **6.1 全仓自动化验证（零例外、零旧错误）**：
  - `npm run data:validate` → **0 errors**
  - `npm run typecheck` (`tsc --noEmit`) → **全仓 0 errors**（连一个旧测试报错都没有！）
  - `npm run lint` (`eslint . --max-warnings=0`) → **0 errors, 0 warnings**
  - `npm test` (`vitest run`) → **全仓 100% PASS**
  - `npm run build` → 生产构建成功且体积精简
- [ ] **6.2 真机 Chromium 多轮视觉 & 交互 QA（`browser` 子代理）**：
  - 沙箱外启动 `npm run preview`（`BypassSandbox: true`, `IsDaemon: true`）→ 派发 `browser` 子代理（`Model: "flash"`）全链路验收：
    - 镜头 1 宏观星团清晰无遮挡 + 点击潜入 + 策展路线跨镜头联动；
    - 镜头 2 西欧专属地图红圈零踩踏 + 阿尔及尔插图框 + 1818–1883 国界无苏联穿帮 + 生平导览 + B-7 点选；
    - 镜头 3 五大交锋剧场双栏原典对垒 + 45° 海报切换与图例折叠；
    - 镜头 4 著作/书信/概念三联精读 + 无底部时间轴占位 + 全幅精读切换 + ⌘K 检索；
    - 全程 **0 `console.error` / 0 `pageerror` / 0 失败网络请求**，主代理亲自 `read_file` 核验 host-verified 截图！
- [ ] **6.3 收官文档与等待 PM 提交确认**：
  - 更新 `docs/2026-12-10-v3-handoff-anchor.md` 与 `docs/2026-12-10-v3-takeaway.md`、`docs/CITATIONS.md`、`README.md`；
  - 汇报实测证据、提供 `http://localhost:4173/marx/` 预览链接，待 PM 审核后按 `AGENTS.md` 使用 `git commit -F <file>` 原子提交并推送。

---

## 附：Windows 环境与历史避坑清单（新窗口必读）

1. **沙箱边界（Windows 11 + `pwsh`）**：
   - 写 `.git/`（checkout/commit/push）、联网 `npm install/uninstall`、实网 HTTP 验链 `verify-citations.ts`、以及供浏览器/用户访问的 `npm run preview`（`IsDaemon: true`）需用 `BypassSandbox: true`；其余构建、格式化、lint、typecheck、vitest 一律在沙箱内执行。
   - 中文 commit message 必须走 `git commit -F <file>`（`AGENTS.md` 铁律）。
2. **`d3-zoom` + 百分比 SVG 陷阱**：凡 `<svg width="100%" height="100%">` 挂载 `d3-zoom` 必须显式传 `.extent([[0, 0], [w, h]])`，否则 Chrome 抛 `SVGLength` `NotSupportedError`。
3. **禁止手写 `.d.ts` 覆盖已安装库自带类型**：永远先查 `node_modules/<pkg>/package.json` 与 `dist/*.d.ts`。
4. **本地 Playwright CLI 现状**：本机缺少 `ms-playwright/chromium_headless_shell` 缓存文件；真实浏览器验证请直接调用内置 `browser` 子代理（`Model: "flash"`）并严格以 `BROWSER_HOST_FACTS` 校验截图与访问源。
5. **Prettier 忽略规则**：保持 `.prettierignore` 忽略 `public/data/`、`public/geo/`、`public/m3-archive/`、`public/styles/`、`*.md`。

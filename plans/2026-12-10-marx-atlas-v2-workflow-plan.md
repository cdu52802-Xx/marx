# Marx Atlas v2 · 工作流架构与工程实施计划（Workflow & Engineering Plan）

> **日期**：2026-12-10
> **对应规格书**：[`specs/2026-12-10-marx-atlas-v2-design.md`](../specs/2026-12-10-marx-atlas-v2-design.md)
> **对应资料档案**：[`docs/2026-12-10-authoritative-marx-dossier.md`](../docs/2026-12-10-authoritative-marx-dossier.md)
> **对应审计报告**：[`docs/2026-12-10-takeover-audit.md`](../docs/2026-12-10-takeover-audit.md)
> **受众**：人类 PM（0 代码视角可清晰把握每个可见里程碑）+ 后续接续开发/审查的 AI 工程师。

---

## 一、五层质量门禁工作流设计（Agentic Engineering Workflow）

为解决前序开发周期中「脏数据混入」「单文件膨胀」「视觉与布局回归」「跨窗口上下文丢失」四大痛点，v2 全面采用以下 **五层闭环工作流**：

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Layer 1 · 资料考证与防污染门禁（Data Governance Pipeline）                │
│   权威网站检索 → 落档 Dossier → 写入 data/canonical/*.json               │
│   → `npm run data:validate`（Zod v4 + 域名白名单 + 简繁检 + 外键检 + 年代检）│
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 2 · Spec-First 与决策可追溯（Reasoning Continuity）                │
│   大特性先落 `specs/` + `DR-*` → 每次设计分叉记录「被否决备选 + 第一性理由」 │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 3 · 可视化原子里程碑（Atomic Milestones M1–M6）                    │
│   每个里程碑都产出可打开预览的可见成果，绝不黑盒干聊数周                   │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 4 · 四重自动与真机验证（Verify Before Complete）                   │
│   1. data:validate (0 脏数据)   2. typecheck + lint (0 err/warn)        │
│   3. Vitest 单元全绿            4. Playwright + 真浏览器截图目视审查     │
├─────────────────────────────────────────────────────────────────────────┤
│ Layer 5 · 跨窗口交接协议（Handoff & Compound Engineering）               │
│   每个里程碑收工必更新 `docs/YYYY-MM-DD-*-anchor.md` 或 `takeaway.md`     │
│   原子 commit（中文走 `git commit -F`）+ push 保障双机与多 AI 协作       │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.1 反脏数据自动化校验规则（`scripts/validate-data.ts` 规范）

在 M1 第一时间落地，成为所有测试与构建的前置门禁（未通过则拒绝 build）：

1. **Schema 强校验（Zod v4）**：每类实体（`person` / `work` / `event` / `concept` / `place` / `claim` / `relation` / `itinerary`）必须 100% 符合 TypeScript + Zod 契约。
2. **权威来源域名白名单**：每条 `citation_urls` 必须命中允许域：
   - `megadigital.bbaw.de`、`mega.bbaw.de`、`marxists.org`、`plato.stanford.edu`、`britannica.com`、`fes.de`、`icr.ethz.ch`（`wikidata.org` 仅作 `wikidata_id` 元字段，不可作为唯一学术引文）。
   - 黑名单关键词自动报错：`Magee`、`Story of Philosophy`、`DK Pub`。
3. **引用完整性（零悬空外键）**：所有 `author_id`、`source_work_id`、`place_id`、`participants_ids`、`concept_ids`、`relation.source/target` 必须指向真实存在的实体 ID。
4. **地理坐标合法性**：严禁 `[0, 0]` 占位符；所有坐标落在合法 WGS84 范围（`lat ∈ [-90, 90]`，`lng ∈ [-180, 180]`）。
5. **时间逻辑自洽性**：
   - `person.birth_year < person.death_year`（在世学者允许 `death_year: null`）。
   - `work.written_year >= author.birth_year + 15` 且 `<= author.death_year`；允许 `pub_year > author.death_year`（如遗稿出版），自动标记 `posthumous: true`。
   - `claim.year >= author.birth_year + 15`。
6. **简繁正字法门禁**：检测 `name_zh`、`summary`、`bio_event_style`、`claim_text`、`definition_plain` 中非引文区的常见繁体字（如 `意識`、`魯東`、`蒂納`、`國`、`馬克` 等），自动报错防止简繁混杂。
7. **完整性指标门禁**：每个核心概念须含 3–5 条后来者旁注（每条含代表作、年份与权威引文），确保 `stage-c-successor-notes` 指标 100% 达标。

---

## 二、目标代码库与目录规划（Clean Modular Architecture）

```text
Marx/
├── data/
│   └── canonical/                 # [NEW] 权威人类可读源数据（单一真相源）
│       ├── eras.json              # 马克思生平四时期定义 (1818-1843 / 43-48 / 48-63 / 64-83)
│       ├── places.json            # 13 精确流亡与活动地点 + 居所坐标
│       ├── itinerary.json         # 13 站精确行迹时间表与迁徙分段
│       ├── persons.json           # 45 策展人物（6 群组，零噪声）
│       ├── works.json             # 22 核心原典著作（written_year + pub_year + MEGA²）
│       ├── events.json            # 32 考证生平与历史大事
│       ├── concepts.json          # 14 核心概念 + 46+ 后来者旁注
│       ├── claims.json            # 100+ 原典主张与论战弧线
│       └── relations.json         # 150+ 跨实体类型化关系边
├── public/
│   ├── data/
│   │   └── marx-atlas.json        # 构建生成的统一优化静态数据包（async fetch）
│   └── geo/
│       └── cshapes-europe-1815-1925.topo.json  # TopoJSON 压缩裁剪版（≤650KB）
├── scripts/
│   ├── validate-data.ts           # [NEW] Zod v4 + 7 重反脏数据门禁
│   ├── build-atlas-data.ts        # [NEW] 校验并编译 canonical → public/data/marx-atlas.json
│   ├── compress-cshapes.ts        # [NEW] GeoJSON → 1815-1925 裁剪 + TopoJSON 量化压缩
│   └── check-citation-urls.ts     # [NEW] 可选在线死链抽检脚本
├── src/
│   ├── main.tsx                   # 精简启动入口（< 80 行，告别 1,754 行单体）
│   ├── design/
│   │   ├── tokens.css             # 唯一视觉 Design Tokens（颜色/字体/间距/层级）
│   │   └── global.css             # CSS Grid App Shell、纸张肌理、动效与响应式
│   ├── types/
│   │   └── atlas.ts               # 统一强类型实体、关系与视图状态定义
│   ├── state/
│   │   └── store.ts               # 集中式响应式状态（当前镜头/年代/选中栈/筛选/导览态）
│   ├── lib/
│   │   ├── d3.ts                  # 按需 D3 模块导出
│   │   ├── search-engine.ts       # MiniSearch + CJK Bigram + 中德英跨语种检索
│   │   ├── projection.ts          # 沿用并升级 geoSatellite 连续过渡
│   │   ├── versor-drag.ts         # [NEW] 基于 versor 的无锁四元数地球拖拽
│   │   ├── historical-borders.ts  # 升级为 TopoJSON 解码 + 年代切片
│   │   ├── border-names-zh.ts     # 沿用 105 国年代自适应中文国名映射
│   │   └── great-circle.ts        # 沿用大圆弧几何
│   ├── shell/
│   │   ├── AppShell.tsx           # CSS Grid 3 行骨架 + 顶栏四镜头切换
│   │   ├── CommandSearch.tsx      # ⌘K 跨语种命令搜索 + 探索引导
│   │   ├── DossierDrawer.tsx      # 统一右侧《档案抽屉》（支持 7 类对象 + 返回栈）
│   │   ├── EraTimeline.tsx        # 底部四时期时空游标（1818-1883 / 全景切换）
│   │   └── AboutModal.tsx         # 学术方法论、MEGA²/SEP/CShapes 署名与免责说明
│   └── lenses/
│       ├── constellation/         # 镜头 1：思想星图（D3 语义四象限 + 百年外环）
│       ├── chronicle-atlas/       # 镜头 2：生平编年 + 动态历史地图 + 生平导览
│       ├── debates/               # 镜头 3：45° 论战与主张谱系（升级自 M4/M5 + Delaunay）
│       └── concepts/              # 镜头 4：概念词典与百年回响深度阅读视图
├── tests/                         # Vitest 单元 + 数据完整性测试
└── e2e/                           # Playwright 真 Chromium 跨镜头 + 移动端测试
```

---

## 三、六大里程碑详细排期与任务编排（M0 → M6）

> 注：本计划严格遵循「每个里程碑结束都有**可交互可视化成果 + 自动化验证通过**」原则，方便 PM 边看边校准。

### M0 · 全权接手、权威调研与蓝图落档（✅ 已完成 · 本次会话）
- **交付物**：
  - [`docs/2026-12-10-takeover-audit.md`](../docs/2026-12-10-takeover-audit.md)
  - [`docs/2026-12-10-authoritative-marx-dossier.md`](../docs/2026-12-10-authoritative-marx-dossier.md)
  - [`specs/2026-12-10-marx-atlas-v2-design.md`](../specs/2026-12-10-marx-atlas-v2-design.md)
  - [`plans/2026-12-10-marx-atlas-v2-workflow-plan.md`](2026-12-10-marx-atlas-v2-workflow-plan.md)
  - [`docs/2026-12-10-takeover-progress-anchor.md`](../docs/2026-12-10-takeover-progress-anchor.md)
- **关卡**：PM 确认关键设计分叉（见进度锚点文档 § 4）后立即启动 M1。

---

### M1 · 零脏数据底座与地理资产瘦身（Data Rebirth · 估时 1–2 个工作单元）
- **目标**：彻底清零脏数据、建立自动化反污染防线、补全 6 类权威实体与 46+ 后来者旁注、将 4.4MB 历史地图瘦身 ~88%。
- **具体任务**：
  1. **T1.1 · 依赖安装与分支创建**：新建 `v2-marx-atlas` 分支，安装 `zod`、`minisearch`、`versor`、`topojson-client`、`lucide-preact`（及 `preact` 如获确认）、devDep `topojson-server` / `topojson-simplify` / `@types/topojson-specification`。
  2. **T1.2 · Schema 与 7 重校验门禁**：实现 `src/types/atlas.ts`、`scripts/validate-data.ts` 与 `scripts/build-atlas-data.ts`，接入 `package.json`（`npm run data:validate`、`npm run data:build`）。
  3. **T1.3 · 编写权威 Canonical 数据集（严格依据 Dossier + 必要时二次查证 SEP/MIA/MEGAdigital）**：
     - `eras.json`（4 时期）、`places.json`（13 地点精确坐标与活动档案）、`itinerary.json`（13 站流亡轨迹）。
     - `persons.json`（45 策展人物，全简体、全事件式传记、全权威引用、零 `[0,0]`）。
     - `works.json`（22 核心著作，`written_year` / `pub_year` 分离，附 MEGA² 部门与 MIA/中文文库链接）。
     - `events.json`（32 考证生平与历史事件，关联人物、地点、著作）。
     - `concepts.json`（14 核心概念 + 术语考辨 + 马克思内部演变 + **46+ 条高质量后来者旁注**）。
     - `claims.json`（100+ 原典考证主张 + 纠偏后的同意/反对/延伸弧线）与 `relations.json`（150+ 多类型关系边）。
  4. **T1.4 · CShapes 历史国界 TopoJSON 压缩流水线**：编写 `scripts/compress-cshapes.ts`，将 `public/geo/cshapes-europe.geojson`（4.4 MB）按 1815–1925 年代裁剪并拓扑量化为 `public/geo/cshapes-europe-1815-1925.topo.json`（目标 ≤ 600 KB），保留 `docs/CITATIONS.md` CC BY-NC-SA 4.0 完整署名。
- **验收标准**：
  - `npm run data:validate` 0 error / 0 warning；
  - `public/data/marx-atlas.json` 成功编译；
  - `cshapes-europe-1815-1925.topo.json` ≤ 650 KB 且通过 `historical-borders` 单元测试；
  - 所有数据完整性 Vitest 测试 100% 变绿。

---

### M2 · CSS Grid 应用壳、视觉系统、⌘K 搜索与统一《档案抽屉》（App Shell & Core UX · 估时 1–2 个工作单元）
- **目标**：搭建高质感学术编辑壳层，彻底修复字体 Bug 与浮层遮挡，上线全实体跨语种搜索与可无限漫游的右侧《档案抽屉》。
- **具体任务**：
  1. **T2.1 · 视觉系统与字体修复**：编写 `src/design/tokens.css` 与 `src/design/global.css`；在 `index.html` 正确引入 `Playfair Display` + `EB Garamond` + `Source Serif 4` + `Noto Serif SC` + `JetBrains Mono`（配 `preconnect` 与本地优雅衬线回退）；添加微妙 SVG 纸张肌理。
  2. **T2.2 · 状态中心与 App Shell**：实现 `src/state/store.ts`（管理 activeLens / cursorYear / timelineScope / selectionHistory / filters / tourState）和 3 行 CSS Grid `AppShell.tsx`（56px 顶栏 + 四镜头切换器 + 1fr 主舞台 + 64px 底栏）。
  3. **T2.3 · 统一右侧《编辑档案抽屉》**：实现 `DossierDrawer.tsx`，为 `Person`、`Work`、`Event`、`Concept`、`Place`、`Claim`、`Relation` 七类对象设计统一而富有典籍层次的详情排版，支持点击关联标签入栈跳转与 `← 返回` 历史回溯。
  4. **T2.4 · `MiniSearch` 跨语种 ⌘K 搜索**：实现 `src/lib/search-engine.ts`（CJK Bigram + 德/英/中文别名映射 + 实体权重排序）与 `CommandSearch.tsx`（空态探索引导 + 实时分类聚合 + 全键盘导航）。
  5. **T2.5 · 底部四时期时空游标**：实现 `EraTimeline.tsx`，默认 `1818–1883` 四时期彩色轨道 + 关键年份微刻度 + 浮动「年份 · 所在地」徽章 + 播放/暂停 + 倍速 + 一键切换 `1770–2000 全景`。
- **验收标准**：
  - 真实浏览器渲染核查：字体不再退化为系统点阵宋体，1440×900 与 390×844 下零元素遮挡；
  - 搜 `Entfremdung` / `异化` / `1848` / `李嘉图` 均秒出精准聚合结果并可在抽屉中点击多跳漫游；
  - `typecheck`、`lint`、`vitest` 全绿。

---

### M3 · 镜头 1：思想星图（Marx Heterogeneous Constellation · 估时 1–2 个工作单元）
- **目标**：打造全站最抓眼球的「马克思思想星图」主视觉——结构稳定、信息层次分明、可随时间生长。
- **具体任务**：
  1. **T3.1 · 语义四象限 + 外环布局算法**：编写纯函数 `src/lenses/constellation/layout.ts`（马克思居核、思想渊源/同行论敌/核心著作/概念大事四象限确定性分布 + 防碰撞轻弛豫 + 可展开百年回响外环），保证跨刷新空间记忆稳定。
  2. **T3.2 · D3 矢量渲染与交互引擎**：实现 `ConstellationView.tsx` + `renderer.ts`：铜版色系编码、马克思双环朱砂印章、多类型语义连线（师承/合作/论战/著述/提出概念）、`d3-zoom` 丝滑缩放、`d3-delaunay` 精准拾取、1-hop 邻域聚光灯。
  3. **T3.3 · 局部筛选浮条与时空生长联动**：支持按实体类型、关系类型、是否显示「百年回响外环」实时筛选；拖动底部时间游标时，星图按真实年代逐步点亮。
- **验收标准**：
  - 初始画面构图惊艳平衡、零标签大面积重叠；
  - 点击任意类型节点均精准唤出《档案抽屉》并高亮双环；
  - 真浏览器截图审查（使用 `browser` 子代理实测）。

---

### M4 · 镜头 2：生平年表与动态历史流亡地图（Chronicle & Exile Atlas · 估时 2 个工作单元）
- **目标**：打造全站最具叙事张力的「生平 × 地理」双联体验，彻底根治 `B-7` Bug，上线「生平导览」模式。
- **具体任务**：
  1. **T4.1 · 历史地图渲染内核升维**：升级 `historical-borders.ts`（TopoJSON 解码）、封装 `versor-drag.ts`（四元数球面拖拽 + 平滑 `flyTo` 动画）、重构地图画布支持 **人物 + 事件 + 地点 + 13 站编号流亡轨迹 + 人物关系大圆弧** 分层开关。
  2. **T4.2 · 彻底治愈 `B-7` 并打通全实体交互**：每个地图节点采用高对比度外圈白环 + 鲜明焦点色环，点击即打开右侧《档案抽屉》并同步滚动左侧生平年表。
  3. **T4.3 · 左侧《生平纪事编年》与双向同步**：按四大时期渲染 32 件考证大事，点击或滚动聚焦事件卡片 → 地图平滑飞至事发城市 + 同步切换当年欧洲历史国界（如 1871 德意志帝国成立过渡）。
  4. **T4.4 · 「▶ 生平导览（Guided Life Tour）」模式**：沿 12 个核心人生站自动编排「飞行 + 年份国界切换 + 底部叙事浮条」沉浸式导览，随时可暂停接管。
- **验收标准**：
  - `B-7` 真浏览器点击人物/事件/地点节点 100% 响应并弹出对应档案；
  - 拖动 1848→1871 欧洲国界 350ms 丝滑过渡、105 中文国名清晰无乱码；
  - 「生平导览」完整跑通 12 站无卡顿。

---

### M5 · 镜头 3（论战谱系升级）与镜头 4（概念词典与百年回响）（估时 1–2 个工作单元）
- **目标**：将 M4/M5 的 45° 弧线主张图升维为学术级原典论战视图，并上线深度「概念词典与百年后来者谱系」。
- **具体任务**：
  1. **T5.1 · 镜头 3 论战谱系升级**：复用已摆直共线的 `claim-layout.ts` 45° 算法，接入 M1 清洗后的 100+ 权威原典主张与关联弧线，改用 `d3-delaunay` 精准拾取弧线/节点，并将详情卡接入统一的《档案抽屉》（含焦点紧凑对比模式）。
  2. **T5.2 · 镜头 4 概念词典与百年回响**：实现杂志精排风格的 14 核心概念目录矩阵与深度词条阅读器——展示德文术语考辨、马克思内部演变时间线（1844→1858→1867→1881）、以及全部 46+ 条带引文的后来者旁注（卢卡奇/葛兰西/卢森堡/列宁/本雅明/马尔库塞/阿尔都塞/哈贝马斯/詹姆逊/哈维/巴利巴尔）。
  3. **T5.3 · 跨镜头无缝跳转**：在任意抽屉中点击「在星图中查看」「在地图上查看」「在论战图中查看」「查看所属概念」均可一键切镜并自动居中聚焦！
- **验收标准**：
  - 45° 直线共线性与弧线精准选中 100% 达标；
  - 14 概念 × 46+ 旁注排版如高端学术期刊般清晰易读，所有跳转链接与外部权威引文有效。

---

### M6 · 质量加固、响应式精修、E2E 与生产发布（Hardening & Ship · 估时 1 个工作单元）
- **目标**：达到可公开展示、学者愿意分享的发布水准。
- **具体任务**：
  1. **T6.1 · 移动端与平板响应式打磨**：在 1440×900、1024×768、390×844 三档视口真机审查，确保无横向溢出、抽屉丝滑上滑、触控目标 ≥ 44px。
  2. **T6.2 · 无障碍（a11y）与性能体检**：运行 Chrome DevTools / `a11y-debugging` 与 `debug-optimize-lcp` 检查，核验对比度、键盘 Tab/Esc/⌘K 全闭环、首屏 JS gzip ≤ 95KB、Geo TopoJSON ≤ 650KB。
  3. **T6.3 · 全套自动化验证**：Vitest 100% 全绿 + Playwright 真 Chromium E2E 覆盖四大镜头与核心闭环。
  4. **T6.4 · 归档与发布**：更新 `docs/PRD.md`、`README.md`、`docs/CITATIONS.md`、撰写 `docs/2026-12-XX-v2-atlas-takeaway.md`，经 PM 实测拍板后合入 `main` 并部署 GitHub Pages。

---

## 四、Skills 与工具调用策略（避免重复造轮子）

在各里程碑中将按需显式调用最合适的专业技能与子代理，确保每一阶段都以最高工程与审美水准推进：

| 阶段 | 拟调用的工具 / Skill / Subagent | 具体用途 |
|---|---|---|
| **M1 数据考证** | `search_web` + `research` subagent | 二次核查冷门日期、MEGA² 卷号、SEP 后来者论断、MIA 稳定链接 |
| **M2–M5 开发与视觉审查** | `browser` subagent（真 Chromium 截图与点击实测） | 拒绝只看 jsdom，每个可视化里程碑都做真机视觉与交互验收 |
| **M5–M6 专项审查** | `a11y-debugging` / `debug-optimize-lcp` / `run_workflow`（多视角并行审计） | 并行跑「学术事实核查 + UI/UX 视觉审查 + 性能/包体审查 + 代码安全审查」 |
| **可选外部插件（非必需）** | Marketplace `Tavily`（若后续需自动化深度抓取网页全文） | 当前内置 `search_web` 已可高质量完成核查，按需再启用 |

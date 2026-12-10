# Marx 项目全权接手深度体检报告（Takeover Audit）

> **日期**：2026-12-10
> **基线分支**：`m-b2-complete`（commit `006f536`，归档态）→ 新建工作分支 `v2/marx-atlas`
> **审计视角**：资深马克思学者 × 资深产品经理 × 资深 UI/UX 设计师 × 资深开发工程师
> **用途**：记录接手初期的全部一线证据与诊断推理过程，作为后续所有重构决策的事实依据，供后续窗口与协作 AI 追溯。

---

## 0. 执行摘要（一句话诊断）

`m-b2-complete` 的工程测试纪律和部分可视化单点（CShapes 历史国界切片 + 105 中文国名、45° 观点弧线几何、494 项通过的单元测试、22 项 Playwright E2E）非常扎实；**但在「数据权威性」、「生平与知识库完整度」、「UI 排版架构」和「单文件代码债」四个底盘维度存在结构性缺陷**——如果不先做一次以第一性原理为导向的**数据重构 + 架构升维**，继续在现有 1,754 行 `main.ts` 和残缺数据上打补丁，边际收益将急剧衰减。

---

## 1. 学术与数据质量审计（最核心问题 · 「零脏数据」体检）

通过脚本直接扫描 [`src/data/nodes_skeleton.json`](../src/data/nodes_skeleton.json)（50 节点 / 41 关系）与 [`src/data/claims.json`](../src/data/claims.json)（92 主张 / 31 关系），并运行 `npm test` 验证，发现以下 **6 类严重污染与缺口**：

### 1.1 Wikidata SPARQL 噪音污染（人物列表失真）

现有 34 个人物节点源自早期 Wikidata `P737`（受影响于）自动抓取，缺乏马克思学者级别的策展筛选：

| 问题类别 | 实证样例（直接来自 `nodes_skeleton.json`） | 学术危害 |
|---|---|---|
| **0 传记 / 0 引用 / `[0,0]` 坐标空壳节点** | `wd-q136116320` Alfred Herman、`wd-q110655615` Harry Waton、`wd-q69028` 弗里德里希·威爾克（波恩大学古典学教授，仅旁听一门课，`name_orig` 甚至误填中文） | 直接导致遗留单元测试 `tests/unit/stage-b-validated.test.ts` 失败，地理图被迫丢弃 3 个节点 |
| **边缘/无关噪声人物占据核心配额** | `wd-q9375804` Witold Rola-Piekarski、`wd-q3351937` 羅睺羅·桑克特雅揚、`wd-q731904` Valentin Asmus、`wd-q2939300` Carlos Astrada、`wd-q185085` 乌纳穆诺、`wd-q704931` 埃德蒙·威尔逊、`wd-q207359` 乔治·巴代伊 | 挤占人物视觉空间，削弱以马克思思想形成史为核心的学术叙事焦点 |
| **关键思想渊源与生平人物严重缺席** | **完全缺失**：亚当·斯密（Adam Smith）、大卫·李嘉图（David Ricardo）、圣西门 / 傅立叶 / 欧文（法国空想社会主义三巨头）、布鲁诺·鲍威尔（Bruno Bauer）、摩西·赫斯（Moses Hess）、阿诺德·卢格（Arnold Ruge）、燕妮·冯·威斯特华伦（Jenny von Westphalen）、海因里希·马克思（Heinrich Marx）、路德维希·冯·威斯特华伦、爱德华·甘斯（Eduard Gans）、伊壁鸠鲁 / 亚里士多德、罗莎·卢森堡、卢卡奇、阿尔都塞、哈贝马斯、大卫·哈维 | 马克思学说公认的「三大理论来源」（德国古典哲学、英国古典政治经济学、法国空想社会主义）直接缺了两翼；个人生平最重要的伴侣与早期导师完全空白 |

### 1.2 二手通俗读物污染与实质性学术错误

检查 `claims.json` 中马克思本人的 31 条主张（`wd-q9061`）：

1. **大量引用通俗普及画册而非原典**：`claim-marx-001/002/005/006/008/010/018` 等 8+ 条主张源自导入的 `denizcemonduygu.com/philo` 记录，出处竟为 Bryan Magee (1998) *The Story of Philosophy* (DK Publishing)——一本大众哲学入门画册，且年份被粗暴硬编码为占位符 `1850`。
2. **存在必须纠正的马克思主义学理错误**：
   - **`claim-marx-010`**：`"工业资本主义社会是辩证法历史的最后阶段"`（year: `1850`，ref: Magee 1998）→ **严重错误**。马克思在《〈政治经济学批判〉序言》（1859）中明确指出，资产阶级生产关系是社会生产过程的最后一个**对抗形式**，由此结束的是人类社会的**史前时期（Vorgeschichte）**，其后是共产主义社会，绝非「历史的最后阶段」。
   - **`claim-marx-015`**：`"资本家以低于劳动价值的工资剥削工人，攫取剩余价值为利润"`（year: `1867`）→ **经典庸俗化误读**。马克思在《资本论》第一卷第二篇/第六篇及《工资、价格和利润》（1865）中最关键的理论突破，正是严格区分了**劳动（Arbeit）**与**劳动力（Arbeitskraft）**：资本家按**等价交换原则**购买的是**劳动力**并支付劳动力的价值，而劳动力在使用过程中能创造出大于自身再生产价值的价值（剩余价值），而不是「压低工资低于劳动价值」。
   - **`claim-marx-014`**：`"商品交换中，交换价值完全独立于使用价值"` → **表述失准**。《资本论》第一章指出交换价值在量的比例上抽离使用价值，但「没有一个物可以是价值而不是使用物品」——使用价值是交换价值的物质承担者（*stoffliche Träger*）。
   - **`claim-cpt-mode-of-production`**：`"五种社会形态依次更替"` → **后世教条混入原典**。「五种社会形态单线更替」是斯大林 1938 年《论辩证唯物主义和历史唯物主义》的体制化提炼；马克思在 1859 年《序言》列举的是「亚细亚的、古代的、封建的和现代资产阶级的生产方式」，且晚年《给维·伊·查苏利奇的复信》草稿（1881）与《人类学笔记》（1879–82）明确反对将西欧路径教条化为全人类唯一单线铁律。
   - **大量概念升级主张 `reference` 字段为空**：`claim-cpt-*` 及 `claim-q75784-*` 等条目缺失完整原典引文。

### 1.3 实体类型严重断层（「生平与经历」近乎空白）

对比项目定位（「关于马克思个人生平和经历的类知识库的星图网站」与 `docs/PRD.md` 定义的 5 类异质节点）：

| 实体类型 | PRD 规划目标 | 当前真实数量 | 缺口评估 |
|---|---|---|---|
| `person`（人物） | ~50（高质量策展） | 34（含 3 空壳 + ~10 边缘噪声） | 缺核心渊源与生平伴侣，需清洗重编 |
| `work`（著作） | ~20 | **仅 4 部**（宣言 / 资本论 / 1844 手稿 / 德意志意识形态） | 缺《博士论文》《关于费尔巴哈的提纲》《哲学的贫困》《雾月十八日》《大纲》《1859 序言》《法兰西内战》《哥达纲领批判》《人类学笔记》等 18+ 部关键文献 |
| `event`（生平与历史事件） | ~30 | **0（完全空白）** | 用户最核心诉求「个人生平与经历」没有结构化事件数据支撑 |
| `place`（流亡与活动地点） | ~6–15 | **0（完全空白）**（仅 `marx-itinerary.ts` 硬编码 7 段坐标，还合并了波恩/柏林，缺失巴特克罗伊茨纳赫、曼彻斯特、海牙、阿尔及尔、海格特） | 无法承载「地点档案」与精确流亡史叙事 |
| `concept`（核心概念） | 12–15 + 每概念 3–5 条后来者旁注（36–60 条） | 12 概念，但 **`successor_notes` 全部为 `[]`（0 条）** | 直接导致 `tests/unit/stage-c-successor-notes.test.ts` 2 个用例长期失败 |
| `claim`（主张与论战） | 原典精选 | 92（含 Magee 污染与空引用） | 需原典重写并关联真实 `work_id` / `concept_id` |

### 1.4 简繁中文混杂与死链风险

- **简繁混用**：`nodes_skeleton.json` 直接承接 Wikidata 繁体标签，出现 `麥克斯·施蒂納`、`皮埃爾-約瑟夫·普魯東`、`拉蒂斯勞斯·波特凱維茨`、`安東尼·潘涅庫克`、`卡爾·柯爾施`、`喬治·巴代伊`、`德意志意識形態` 与简体 `卡尔·马克思`、`弗里德里希·恩格斯` 混排；`search-curate.ts` 不得不手工写注释绕过。
- **引文死链隐患**：`docs/m3-validation/concept-checklist.md` 第 27 行已记录早期 `marxists.org/chinese/...` 路径存在 ad-hoc 猜测与死链风险，v2 必须统一校验并采用权威稳定 URL（MIA / SEP / MEGAdigital / 中文马克思主义文库全集卷次）。

---

## 2. 产品与信息架构审计（PM 视角）

### 2.1 三大产品身份割裂

1. **「生平星图」与「45° 哲学句子列表」的割裂**：
   - M4 将默认主图彻底改为仿 `denizcemonduygu.com/philo/browse` 的 45° 斜线观点列表。Önduygu 的视觉形式适合横跨 2,500 年、100+ 位哲学家的宏观观点谱系，但用于**单中心人物（卡尔·马克思）生平与思想知识库**时，首屏用户看到的是一条极细的斜线与密密麻麻的短句，**完全看不见马克思的一生经历了什么、写过什么书、去过哪些城市、与谁并肩或论战**。
2. **「多实体知识库」与「单实体弹窗」的割裂**：
   - 网站只有「主张详情卡（`claim-popover`）」和「关系弧详情卡（`arc-popover`）」，**没有人物档案页、没有著作档案页、没有事件档案页、没有概念与后来者谱系页、没有地点档案页**。知识库的节点之间无法像维基或学术辞典那样互相跳转探索（形成死胡同）。
3. **「双主视图互换」的心智负担与功能残缺**：
   - 切到地理图后，副窗被隐藏（`DR-stage5`），左侧筛选栏和缩放控件全部隐藏，底部时间轴跨度却是 `1770–2030`（马克思 1818–1883 仅占整条时间轴的 **25%**！拖起来极不精细），且地图上点击人物圆点**没有任何档案反馈**。

---

## 3. UI/UX 与视觉系统审计（资深 UI/UX 视角）

### 3.1 严重隐藏 Bug 发现：字体声明与加载彻底脱节！

- 检查 [`src/styles.css`](../src/styles.css#L2)：仅从 Google Fonts 导入了 `Playfair Display`、`Source Serif 4`、`Noto Serif SC`、`JetBrains Mono` —— **根本没有导入 `EB Garamond`**！
- 然而几乎全部 M4/M5/B1/B2 组件（`index.html`、`main.ts`、`claim-popover.ts`、`arc-popover.ts`、`timeline.ts`、`sidebar.ts`、`geographic-panel.ts`、`styles.css`）全部硬编码 `font-family: 'EB Garamond', Georgia, serif`，且**漏掉了 `'Noto Serif SC'`**！
- **实际渲染后果**：Windows 用户看到的英文退回系统 `Georgia`，中文直接退回锯齿点阵 `SimSun（宋体）`！同时 Google Fonts 直连在中国大陆造成 ~2.3s FCP 拖累（见 `docs/m4-closure-reviews/SUMMARY.md`）。

### 3.2 视觉调性分裂与内联样式泛滥

- `styles.css` 顶部的 CSS 变量是 Style A（`--paper: #f4ede0`、`--scholar-red: #8b2635`、5 色节点变量），但 M4 之后的组件全部绕过 CSS 变量，用几百行 `el.style.cssText = ...` 硬编码 `#fcfaf6` 和 `#5b3a8c`，形成两套互不连通的皮肤。
- 左侧边栏和弹窗直接使用原始 Unicode/Emoji（`👤`、`📍`、`↝`、`⇋`、`⋯`），跨操作系统渲染极不统一，破坏学术出版物的高级感。

### 3.3 布局架构脆弱（9 层 `position: fixed` 补丁堆叠）

当前页面通过 `header`、`header-controls`、`body::before`、`breadcrumb-fixed`、`sidebar-fixed`、`zoom-control`、`legend-panel`、`geographic-panel`、`claim-popover`、`arc-popover`、`timeline-fixed` 共 **10+ 个独立 `position: fixed` 浮层**手工拼坐标（`top: 54px`、`left: 48px`、`bottom: 60px` / `274px`、`z-index: 8/9/10/11/100/1000`）。这就是为何 PM R1 连续出现 6 个遮挡 Bug、且移动端完全无法适配（`design-review` 评级 D）的根因。

---

## 4. 工程架构与遗留 Bug 审计（资深开发工程师视角）

### 4.1 神秘遗留 Bug `B-7`（地理图点击人物圆点无反应）双根因彻底破案

经逐行审查 [`src/components/geographic-canvas.ts`](../src/components/geographic-canvas.ts#L292-L836)，定位到两层叠加根因：
1. **历史根因（Stage 2 时期）**：早期 hover 触发全量 `render()`，执行 `g.selectAll('*').remove()` 销毁并重建 `<circle>` DOM——在真实浏览器中，`mousedown` 和 `mouseup` 落在不同 DOM 实例上导致原生 `click` 根本不派发（而 jsdom 单测直接 `dispatchEvent('click')` 绕过了浏览器事件模型，因此测不出来）。
2. **现存根因（Stage 4 之后至今）**：即便改用 keyed join 后 `click` 能够触发，但：
   - **视觉上几乎不可见**：`nodeStrokeFns`（第 753 行）给已选中的圆点设 `stroke = '#5b3a8c'`，而圆点 `fill` 本身就是 `#5b3a8c`（**紫圈画在紫底上，肉眼完全看不出选中环**）！hover 时关系线已是紫色 `opacity: 0.7`、标签已显示生卒年，点击仅把线透明度从 `0.7` 提到 `0.85`、字体加粗到 `700`。
   - **交互上零反馈**：点击圆点**不弹出人物档案卡、不联动主视图、不聚焦该人物生平**——用户体感上等同于「点了没反应」。
   - **附加隐患**：`dragBehavior` 依赖 `projection.invert` 累加 `panCenter`，缺少纬度 clamp，极易在南北极或球面边缘产生异常偏移（用 Mike Bostock 的 `versor` 四元数球面拖拽可彻底根治）。

### 4.2 代码可维护性与性能债务

| 维度 | 现状实测 | 工程风险 |
|---|---|---|
| **God File 单体入口** | `src/main.ts` 高达 **1,754 行**，混杂数据加载、SVG 渲染、弧线采样算法、Focus 状态机、Search 状态机、Geo 画布接线、DOM 挂载 | 任何新功能都牵一发而动全身，难以扩展多视图 |
| **庞大静态地图资产** | `public/geo/cshapes-europe.geojson` 高达 **4.4 MB**（未做 TopoJSON 压缩与 1815–1925 年代裁剪） | 首次打开地理图网络传输过重，移动端内存压力大 |
| **脆弱的手写几何拾取** | `main.ts` 中 140 行 `pickNearestArc` 每帧遍历全部弧线 `getPointAtLength` 采样 64 次 | 节点与关系规模扩大 3 倍后会有明显 hover 掉帧；改用 `d3-delaunay` 空间索引可降至 O(log N) |
| **缺失数据校验门禁** | `npm test` 仍有 **3 个遗留失败**（`stage-b-validated` 1 项 + `stage-c-successor-notes` 2 项），且无 Zod Schema / 引文白名单校验 | 脏数据一旦误入无法自动阻断 |
| **缺失真正跨语种检索** | `search-index.ts` 为 105 行 `.includes()` 循环，不支持中英德互查、不支持拼音/模糊容错、不索引著作/事件/地点/概念 | 知识库核心高频场景「搜索」能力受限 |

---

## 5. 必须继承与保留的优秀资产（不推倒重来、站在前人肩膀上）

审计不是全盘否定——前序工作留下了多块极高价值的基石，v2 将完整继承并升维：

1. **CShapes-Europe 历史国界数据源 + 105 个年代自适应中文国名映射表**（[`src/lib/border-names-zh.ts`](../src/lib/border-names-zh.ts)、[`docs/CITATIONS.md`](../docs/CITATIONS.md)）——1871 普鲁士→德意志帝国、1923 奥斯曼帝国→土耳其等史实细节极佳，v2 将其压缩为轻量 TopoJSON 并继续发扬！
2. **Style A 学术编辑审美定调**（[`docs/2026-05-07-style-mockup-takeaway.md`](2026-05-07-style-mockup-takeaway.md) + `public/styles/a-editorial.html`）——经真实用户验证的「像查字典、适合阅读、有学习氛围、零 AI Slop」纸面编辑方向。
3. **45° 观点弧线可视化算法**（[`src/components/claim-layout.ts`](../src/components/claim-layout.ts)）——已经摆直共线的 45° 链条 + 180° 半圆弧，升级为 v2 四大镜头之一的「论战与主张谱系」。
4. **严谨的测试与文档文化**——Vitest + Playwright 真浏览器 E2E + Spec-First + DR 决策追溯 + Progress Anchor 续接机制。

---

*下一步参见：*
- *权威马克思资料考证档案：[`docs/2026-12-10-authoritative-marx-dossier.md`](2026-12-10-authoritative-marx-dossier.md)*
- *v2 第一性原理产品与设计规格书：[`specs/2026-12-10-marx-atlas-v2-design.md`](../specs/2026-12-10-marx-atlas-v2-design.md)*
- *工程工作流与实施计划：[`plans/2026-12-10-marx-atlas-v2-workflow-plan.md`](../plans/2026-12-10-marx-atlas-v2-workflow-plan.md)*

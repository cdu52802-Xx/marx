# Marx Atlas v2 · 阶段完结 Takeaway（Compound Engineering · 2026-12-10）

> 遵循 `AGENTS.md`「Compound Engineering」约束：记录本次从旧版（`m-b2-complete`）全权接手并升级为 **Marx Atlas v2（一库四镜）** 的核心数据成果、架构决策与真实排雷教训，方便后续窗口与协作 AI 直接复用、避免重复踩坑。

---

## 1. 核心量化成果前后对比

| 维度 | 旧版 (`m-b2-complete`) | v2 (`v2-marx-atlas`) | 改善幅度 |
|---|---|---|---|
| **数据规模与完整度** | 59 人物（含 Wikidata 噪声）+ 18 概念（0 旁注）+ 79 主张（含 Magee 普及书）；**0 事件 / 0 地点 / 0 著作独立表** | **4 时期 · 15 地点 · 13 站轨迹 · 45 策展人物 · 23 原典著作 · 32 生平大事 · 14 核心概念 · 45 后来者旁注 · 93 主张 · 160 关系** | 补齐 4 大空白实体层，后来者旁注 `0 → 45` |
| **反脏数据门禁** | 无统一运行时/构建时校验；存在 3 处实质学理错误与简繁混杂 | **Zod v4 七重门禁**（Schema / 来源域名白名单 / 禁用普及书正则 / 外键完整性 / 坐标非零 / 年代逻辑 / 简繁正字法） | `npm run data:validate` **0 errors** |
| **历史欧洲国界资产** | `cshapes-europe.geojson` (**4,467.2 KB**) | `cshapes-europe-1815-1925.topo.json` (**312.7 KB**) | 体积压缩 **-93.0%** |
| **生产包体积** | 单体 `src/main.ts` 1,754 行 | Preact + 纯 TS D3 模块化：`index.js` **237.50 KB (80.49 KB gzip)**，`index.css` **19.55 KB (4.52 KB gzip)** | 构建耗时 **831 ms** |
| **代码质量与单测** | 存在未加载的 `EB Garamond`、10+ Fixed 浮层遮挡、`B-7` 地图点击失效 | `eslint --max-warnings=0` **0/0**；v2 + 投影/地理核心单测 **8 文件 106/106 通过**；3 轮真实 Chromium 视觉 QA **0 console / 0 pageerror** | 全面清零阻断性缺陷 |

---

## 2. 本次最具复用价值的 4 条工程排雷经验

### 经验 1：永远核对已安装包自带的 `.d.ts` / 源码，不要手写声明文件覆盖官方类型
- **事故**：接手时我们为 `versor@1.0.1` 手写了 `src/types/versor.d.ts`（按旧博客记忆假设 `versor.interpolate` 接收四元数并返回四元数）。但 `versor@1.0.1` 官方实际已自带 `dist/index.d.ts`，且其 `versor.interpolate` 实际导出的是 `Versor.interpolateAngles`——**直接接收和返回欧拉角 `[λ, φ, γ]`**！
- **后果**：把四元数传进 `versor.interpolate` 导致运行期无报错却悄悄产出 `[NaN, NaN]`，进而让 `geoSatellite().rotate` 回落到赤道 `[0, 0]`、`geoDistance([NaN, NaN], ...)` 把所有地图节点隐藏。
- **根治**：删除自建 `src/types/versor.d.ts` 让 TypeScript 使用包内官方声明；修复 `src/lib/versor-drag.ts` 并补写 `tests/unit/v2-versor-drag.test.ts` 锁定有限数值回归。

### 经验 2：在响应式百分比 SVG（`width="100%" height="100%"`）上挂载 `d3-zoom` 必须显式传 `.extent([[0, 0], [w, h]])`
- **事故**：从镜头 2 切换到镜头 3 时，Chrome 抛出 `NotSupportedError: Failed to read the 'value' property from 'SVGLength': Could not resolve relative length`。
- **根因**：`d3-zoom` 在初始化 `svg.call(zb.transform, ...)` 时默认读取 `svg.width.baseVal.value`，当 SVG 宽高为百分比 `"100%"` 且节点刚挂载时，浏览器无法直接解析相对 `SVGLength`。
- **根治**：在 `ConstellationView.tsx` 与 `DebatesView.tsx` 中用 `getBoundingClientRect()` 拿到像素宽高，显式配置 `.extent([[0, 0], [w, h]])`，彻底消灭跨镜头切换崩溃。

### 经验 3：`B-7` 地图点选失效需要「三层防线」同时到位
1. `d3-drag` 的 `.filter()` 遇到 `[data-geo-clickable="true"]` 节点直接返回 `false`，绝不吞噬原生 `click`；
2. 所有选中/悬停光环 `circle.focus-halo` 必须设 `pointer-events: none`，防止大半径光环截获邻近密集城市/人物点击；
3. 选中态采用「朱砂红高对比外环 + 白色描边」替代旧版「紫底画紫圈」，并同步打开不透明 `#fcfaf4` 的右侧《编辑档案抽屉》。

### 经验 4：单元测试全绿 ≠ 真实浏览器视觉合格
- 单元测试 100% 通过后，连续 **3 轮真实 Chromium 渲染与交互走查** 共抓出 **7 个真实用户级问题**（`versor` 欧拉角 `NaN` 落赤道、`SVGLength` 切镜头崩溃、星图双弧拥挤与外环裁切、论战弧方向与图例反转、概念筛选胶囊文本截断、导览字幕条与缩放条重叠 7px、档案抽屉半透明透底）。
- 结论：任何可视化前端交付前，必须至少保留「真机渲染 + 跨镜头切换 + 控制台 0 报错」的实机视觉门禁。

---

## 3. 后续可迭代方向（Backlog，非当前阻塞项）

1. **本机安装 Playwright Chromium 后执行自动化 E2E**：运行 `npm run e2e:install && npx playwright test e2e/v2-marx-atlas.spec.ts` 纳入 CI。
2. **镜头 3 图例一键折叠**：为右下角 `§ 45° 论战弧线图例` 增加紧凑折叠按钮，方便在大屏默认视图下完整阅读马克思 1852–1883 最末几条论断。
3. **离线自托管字体子集**：将 `Playfair Display`、`EB Garamond`、`JetBrains Mono` 与中文常用标题子集自托管到 `public/fonts/`，彻底消除大陆网络环境下对 Google Fonts 的依赖。
4. **语料持续扩充**：依靠 `scripts/validate-data.ts` 的 7 重门禁，未来可直接向 `data/canonical/` 增补更多马克思书信、第二国际与当代马克思主义学者旁注，而无需修改任何前端渲染代码。

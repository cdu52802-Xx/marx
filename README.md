# Marx Atlas · 马克思思想史典籍与时空星图（v3）

> 面向哲学、政治经济学与社会科学研究者及进阶读者的交互式马克思（1818–1883）思想史可视化知识库。
> 视觉定调：**19 世纪欧洲历史批判典籍编辑风 × The Pudding 叙事信息图**。

- 在线主站：https://cdu52802-xx.github.io/marx/
- 历史阶段存档：https://cdu52802-xx.github.io/marx/m3-archive/
- 早期风格调研：https://cdu52802-xx.github.io/marx/styles/

## 四大深度专题（v3）

1. **分层语义星图 × 策展精读门户**：首屏聚焦马克思星核 + 5 大时代引力星团 + 15 颗核心星标，点击星团平滑潜入该时代全量网络，支持切换「全图星盘」；底部内置 3 条跨镜头策展精读路线。
2. **19 世纪西欧精绘流亡图与生平编年**：基于 `d3.geoConicConformal` 兰伯特等角圆锥投影精绘西欧—中欧核心流亡区（伦敦–曼彻斯特–巴黎–布鲁塞尔–海牙–莱茵兰–柏林），配国家地理风「1882 阿尔及尔疗养」北非独立插图框、32 件考证生平编年、13 站自动「生平导览」与严格锁定 `1818–1883` 的四时代 CShapes 欧洲历史国界。
3. **五大思想交锋剧场 + 可选 45° 谱系海报**：默认呈现马克思思想史五大决定性交锋（黑格尔与青年黑格尔派 / 蒲鲁东与空想社会主义 / 斯密与李嘉图 / 拉萨尔与巴枯宁 / 20–21 世纪百年回响）的 18 组双栏中德原典对垒卡；一键可切换至经典 45° 共线弧线海报（带折叠图例）。
4. **典籍、书信与概念精读库**：三联杂志级精读馆藏——**23 部原典著作**（写作背景、MEGA² 版本史、结构导读、中德直引与学界争议）、**10 封里程碑书信**、**14 个核心概念与 45 张后来者旁注卡**，并在阅读/剧场页自动隐藏底部时间轴；支持从任意人物抽屉一键「展开全幅精读 ↗」与 `Ctrl/⌘K` 跨语种全文检索。

## 权威数据与质量门禁

十二张规范表位于 `data/canonical/`，经 `scripts/validate-data.ts`（Zod v4 八重门禁）与 `scripts/verify-citations.ts`（实网 HTTP 验链，174 条唯一外部链接 **0 条 404 死链**）校验后编译至 `public/data/marx-atlas.json`：

- **45** 策展人物 · **23** 精读著作 · **10** 核心书信 · **32** 生平大事 · **15** 历史城址
- **14** 核心概念 · **45** 后来者旁注 · **93** 原典主张 · **5** 大交锋（18 组双栏对垒）· **146** 条双语原典直引

## 本地开发与校验命令

```bash
npm install                   # 安装依赖
npm run dev                   # 启动本地开发服务 (http://localhost:5173/marx/)
npm run data:validate         # 运行 Zod v4 八重权威学术与反脏数据门禁
npm run data:verify-links     # 对全库外部引文执行真实 HTTP 验链并输出报告
npm run data:build            # 编译 data/canonical/ → public/data/marx-atlas.json
npm run typecheck             # TypeScript 全仓严格类型检查 (tsc --noEmit)
npm run lint                  # ESLint 零告警检查 (--max-warnings=0)
npm test                      # Vitest 单元测试
npm run build                 # 编译数据并执行 Vite 生产构建到 dist/
npm run preview               # 本地预览生产构建 (http://localhost:4173/marx/)
```

## 目录约定与双机协作

| 路径 | 用途 |
|---|---|
| `data/canonical/` | 12 张权威规范源数据（单一事实来源） |
| `src/` | Preact + TypeScript + D3 模块化前端源码（`shell/`、`lenses/`、`lib/`、`state/`、`design/`） |
| `scripts/` | 八重数据门禁、静态编译、实网 HTTP 验链与 CShapes 压缩脚本 |
| `tests/` & `e2e/` | Vitest 单元测试与 Playwright E2E 校验规格 |
| `docs/`、`specs/`、`plans/` | PRD、设计规格书、施工计划、验链证据与阶段复盘 |

- 双机协作铁律：开工先 `git pull`，收工必 `git push`；中文 commit message 统一走 `git commit -F <文件>`；本地 AI 配置与密钥绝不入库。
- 第三方地理与学术数据署名详见 [`docs/CITATIONS.md`](docs/CITATIONS.md)。

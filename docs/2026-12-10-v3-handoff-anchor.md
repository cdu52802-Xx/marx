# Marx Atlas v3.5 · 阶段完结与线上交付锚点（Handoff Anchor · 2026-12-10）

> **最新状态**：✅ **Marx Atlas v3 推翻重构 + v3.5 博物馆双调视觉重塑 + 45° 谱系海报精雕已全部完结并正式上线**！公网永久 HTTPS 站点 **https://marx.kxdxxyhome.com** 已通过香港轻量云 Caddy 双站实测验收（SNZL 零影响），代码经 PM 确认原子提交并同步合并至 `main` 推送远端。

---

## 1. 线上与仓库位置

- **香港轻量云公网主站（推荐，国内直连快）**：https://marx.kxdxxyhome.com（Caddy 2.6.2 自动 HTTPS + HTTP/3 + zstd/gzip，静态根目录 `/var/www/marx`，与 `https://snzl.kxdxxyhome.com` 独立域名完全隔离）。
- **GitHub Pages 镜像主站**：https://cdu52802-xx.github.io/marx/（合入 `main` 后由 `.github/workflows/deploy-pages.yml` 自动构建发布）。
- **Git 分支**：`v2-marx-atlas` 已原子提交、推送并合并至 `main`（`m-b2-complete` 归档分支保持原貌无损）。
- **复盘与考据报告**：
  - [`docs/2026-12-10-v3-takeaway.md`](2026-12-10-v3-takeaway.md)
  - [`docs/2026-12-10-citation-http-verification.md`](2026-12-10-citation-http-verification.md)

---

## 2. 完整交付清单（100% 闭环）

- [x] **Phase 1 · 全仓彻底清仓**：删除全部旧版 v1 源码、35 个旧单测、4 个旧 E2E、旧抓取脚本、4.47 MB 旧 GeoJSON 与 `public/m4-archive/`，卸载废弃依赖 `versor` / `d3-geo-projection`，完整保留 `public/m3-archive/` 与 `public/styles/` 公开入口。
- [x] **Phase 2 · 权威原典语料升级 + 实网 HTTP 验链**：升级 Zod v4 八重门禁，新增 10 封核心书信、5 大交锋（18 组双栏原典对垒）、3 条策展精读路线，补全 23 部著作精读与 146 条双语原典直引；实网探测 174 唯一 URL，修复全部 4 条 404 死链实现 **0 死链**。
- [x] **Phase 3–5 · 四大深度专题重构**：
  - 专题 1「深夜天象仪思想星图」：21 颗星标 + 马克思 Banana 3 定制铜版肖像徽章 + 72 道黄铜星盘刻度 + 3 条策展路线跨镜头联动；
  - 专题 2「普鲁士深海西欧流亡图」：`d3.geoConicConformal` 西欧精绘 + 北海镀金罗盘 + 象牙白 WCAG AAA 城市名牌 + 1882 阿尔及尔暗金插图框 + 严锁 1818–1883；
  - 专题 3「大英图书馆交锋剧场 + 45° 谱系海报」：左侧编号目录 + Banana 3 黑格尔铜版蚀刻头图与 4 幅同语汇铜版 SVG + 右上固定切换键（0px 漂移）；45° 海报融合 Deniz Cem Önduygu 精髓（单轴共线 `|dx - dy| = 0`、8 学科彩色珠链、等宽年份、中文引号悬挂、悬停聚光、单击折叠聚焦、无框交互微胶囊、黑曜石暗夜画布切换）；
  - 专题 4「三联精读图书馆」：23 部著作（古籍藏书票徽章） / 10 封书信（19 世纪双环朱砂邮戳） / 14 个核心概念（45 条后来者旁注）。
- [x] **Phase 6 · 全仓校验、真机视觉 QA 与公网部署**：`data:validate` (8/8) / `typecheck` (0) / `lint` (0/0) / `vitest` (29/29 PASS) / `vite build` (JS 268.3 kB / gzip 85.6 kB) 全绿；多轮真实 Chromium 1440×900 视觉与交互 QA 达成 0 console errors / 0 pageerrors / 0 failed requests；香港服务器公网 HTTPS 实测 200 OK。

---

## 3. 日常更新上线指南（香港轻量云）

修改代码并校验通过后，在本机打根路径包并解压覆盖服务器 `/var/www/marx` 即可（免重启 Caddy，1 秒生效）：

```bash
# 本机打包（--base=/ 适配独立子域名）
npx vite build --base=/ --outDir "D:\AI\Google Antigravity\outputs\marx-site-dist"
tar -czf "D:\AI\Google Antigravity\outputs\marx-site.tar.gz" -C "D:\AI\Google Antigravity\outputs\marx-site-dist" --exclude="*.map" .

# 上传至服务器 /home/ubuntu 后执行
rm -rf /var/www/marx/* && tar -xzf /home/ubuntu/marx-site.tar.gz -C /var/www/marx && sudo chmod -R a+rX /var/www/marx
```

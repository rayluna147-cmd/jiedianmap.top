# 节点地图 Node Map (`jiedianmap.top`)

> **从机场选择到客户端配置，一站看懂网络节点。**

节点地图是一个基于 **Astro + TypeScript + SSG** 构建的中文机场推荐、代理客户端、网络线路（中转/BGP/直连/IEPL/IPLC/CN2 GIA）、IP 类型（原生/家宽/住宅/数据中心 IP）与代理协议综合知识平台。工程面向 **Microsoft Bing / Edge 搜索**优先优化，兼顾 Google SEO 与 AI 搜索引用（GEO/AEO）。

## 核心特性

- **原创视觉系统**：Digital Cartography + Editorial Network Atlas（Primary Forest `#173D38` / Deep Ink `#172522` / Warm Paper `#F3F0E7` / Jade `#86AFA0` / Copper `#C98A58` / Graphite `#78847D`），支持 `prefers-reduced-motion`。
- **无限扩展的动态品牌数据库**：位于 `data/brands/`。当前初始化 6 个待导入档案槽位；新增第 7、8…N 个品牌只需在 `data/brands/` 追加 JSON 条目或放入新 `.json` 文件，构建时自动生成品牌详情页并同步至首页、排行榜、筛选器与对比工具，**无需修改任何组件代码**。
- **260+ SEO 关键词台账**：位于 `data/keywords/keywords.json`，覆盖 11 大主题集群，无虚构搜索量与虚假排名。
- **交互式工具**：全站搜索（Pagefind + 本地即时索引）、机场筛选器、每 GB 成本与流量计算器、多品牌套餐对比器、全平台客户端查询器、协议对比矩阵、交互式线路图谱。
- **Bing 优先 SEO 与 IndexNow**：唯一 Canonical、标准 XML Sitemap、HTML 网站地图、RSS、JSON-LD（Organization / WebSite / BreadcrumbList / Article / FAQPage）、IndexNow 验证文件与自动化提交脚本。

## 本地运行

```bash
# 安装依赖
npm install

# 启动本地开发服务器 (http://127.0.0.1:4321)
npm run dev

# 构建生产静态站点 + Pagefind 索引
npm run build

# 运行全站自动化检查（TypeScript / 数据校验 / 关键词 / SEO / 断链 / Sitemap）
npm run audit:all

# 预览生产构建产物
npm run preview
```

## 持续新增机场品牌指南

1. 打开 `data/brands/brands.json`（或在 `data/brands/` 下新建如 `brand-xxx.json`）。
2. 按 `src/schemas/types.ts` 中的 `BrandProfile` 结构填写官方真实数据，并将 `review_status` 更新为 `verified`。
3. 如在 `data/price-history/history.json` 记录价格变动，品牌详情页将自动展示历史价格表。
4. 运行 `npm run build && npm run audit:all` 验证无误后推送至 `main` 分支，Cloudflare Pages 自动部署。

## IndexNow 提交（正式域名上线后执行）

```bash
# 先试运行检查待提交 URL 列表
npx tsx scripts/indexnow/submit.ts --dry-run

# 正式提交（需先完成 jiedianmap.top 生产部署与验证文件可公开访问）
npm run indexnow:submit
```

详细部署与域名绑定步骤请参阅 [DEPLOYMENT.md](./DEPLOYMENT.md)。

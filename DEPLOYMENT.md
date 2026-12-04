# GitHub + Cloudflare Pages 部署与域名上线指南

本文档说明如何将 `jiedianmap.top` 仓库连接至 GitHub 与 Cloudflare Pages，并完成生产环境索引、Preview `noindex` 隔离与 Bing Webmaster Tools / IndexNow 接入。

## 1. GitHub 仓库推送

本地仓库已初始化完毕，请在 GitHub 创建空仓库（例如 `jiedianmap-top`）后执行：

```bash
git remote add origin https://github.com/<你的用户名>/jiedianmap-top.git
git branch -M main
git push -u origin main
```

推送后，`.github/workflows/ci.yml` 将自动在 GitHub Actions 中运行 TypeScript 检查、Astro 构建与全站 SEO/断链审计。

## 2. Cloudflare Pages 项目连接

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
2. 授权并选择 `jiedianmap-top` 仓库。
3. 填写构建配置：
   - **Framework preset**: `Astro`
   - **Production branch**: `main`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. 在 **Settings → Environment variables** 中分别配置环境：
   - **Production**：
     - `NODE_VERSION` = `22`
     - `PUBLIC_SITE_ENV` = `production`
     - `SITE_URL` = `https://jiedianmap.top`
   - **Preview**（启用 Preview deployments）：
     - `NODE_VERSION` = `22`
     - `PUBLIC_SITE_ENV` = `preview`
     - `SITE_URL` = `https://jiedianmap.top`
   > 说明：`PUBLIC_SITE_ENV=preview` 或非 `main` 分支部署时，`BaseLayout.astro` 会自动输出 `<meta name="robots" content="noindex, nofollow" />`，防止 Preview 域名产生重复收录。

## 3. 绑定正式域名 `jiedianmap.top`

1. 在 Cloudflare Pages 项目的 **Custom domains** 中点击 **Set up a custom domain**，输入 `jiedianmap.top`（如需 `www.jiedianmap.top` 请在 Cloudflare 设置 301 重定向至主域名 `https://jiedianmap.top/`）。
2. 等待 SSL/TLS 证书签发完成，验证 `https://jiedianmap.top/`、`https://jiedianmap.top/robots.txt`、`https://jiedianmap.top/sitemap-index.xml` 与 `https://jiedianmap.top/jdm2026a9f4c8e1b7d3056f2a8c4e91b.txt` 均返回 HTTP 200。

## 4. Bing Webmaster Tools 与 IndexNow 接入

1. 登录 [Bing Webmaster Tools](https://www.bing.com/webmasters) 添加站点 `https://jiedianmap.top/`。
2. 如使用 Meta 验证，将验证值配置到 Cloudflare Pages 环境变量 `PUBLIC_BING_VERIFICATION`。
3. 提交 Sitemap：`https://jiedianmap.top/sitemap-index.xml`。
4. 站点正式上线验收无误后，运行 `npm run indexnow:submit` 通知 IndexNow 抓取通道。

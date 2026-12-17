# 下班后记

独立个人博客（AI、运维、生活）。Astro 静态输出，不需要数据库。站名为工作名，可修改 Layout 和首页。

## 本地运行

- 推荐 Node.js 22。
- `npm ci`（如果还没有锁文件，用 `npm install`）
- `npm run dev` 预览；`npm test` 构建并检查路由及草稿隔离。

## GitHub Pages（当前发布方式）

在仓库的 Settings → Pages → Build and deployment 中，将 Source 设为 GitHub Actions。然后在 Actions 里运行 Deploy Astro to GitHub Pages。之后推送 main 会自动重新部署。
默认网站地址：https://toolmanlife.github.io/after-hours-notes/ 。若改为自定义域名，请同步修改工作流中的 SITE_URL 和 SITE_BASE。

GitHub Pages 只接收构建后的 dist。公开仓库的原始文件和提交历史仍可被访问，draft: true 不是保密措施；新草稿不要提交到这里。

## GitHub → Vercel（可选）

1. 创建独立的个人私有 GitHub 仓库（例如 `after-hours-notes`）。把项目根目录提交到 `main`。
2. 在 Vercel 导入该仓库。只给 Vercel GitHub App 授权这一个仓库。Framework Preset 选 Astro，Build Command 为 `npm run build`，Output Directory 为 `dist`。
3. 可先用 Vercel 默认域名；如使用自定义域名，设置环境变量 `SITE_URL=https://你的域名` 用于 canonical 和 RSS。
4. 验证首页、三个栏目、关于及 RSS，并确认草稿直链不存在。此后 `main` 自动更新生产站。非生产分支通常也会触发部署，请勿将私密资料放入分支或提交历史。

## 写作与发布

`src/content/blog/` 放 Markdown。新稿默认 `draft: true`，不会出现在栏目、公开文章路由或 RSS。私下审稿后，只将获准公开的文章设为 `draft: false`，提交至 `main`。不要在公共仓库中保存私稿；私密内容也不宜放入任何远程仓库。首篇示例目前待审。

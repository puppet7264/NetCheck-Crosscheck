# 部署与运行 / Deployment

本项目是纯静态网页，没有服务端组件、环境变量或 API Key。

## 本地运行

建议使用 Python 3 的静态服务器：

```bash
git clone https://github.com/puppet7264/NetCheck-Crosscheck.git
cd NetCheck-Crosscheck
python3 -m http.server 8000
```

然后打开 <http://localhost:8000>。也可以直接打开 `index.html`，但浏览器可能会限制 `file://` 下的脚本与 WebRTC 功能。

## 测试与构建

需要 Node.js 18+，无需安装额外依赖：

```bash
npm test
npm run build
```

构建完成后，把 `dist/` 目录的内容部署到任意静态托管服务即可。不要把 `node_modules/` 或测试日志部署为站点内容。

## GitHub Pages

仓库包含 `.github/workflows/pages.yml`：每次推送到 `main` 或手动触发时，先运行测试，再构建并部署 `dist/`。

首次启用时：

1. 打开仓库 **Settings → Pages**。
2. 在 **Build and deployment → Source** 选择 **GitHub Actions**。
3. 确认工作流有权限部署 Pages，然后推送到 `main`，或在 **Actions** 页面手动运行 `Deploy GitHub Pages`。
4. 等待部署完成后，从 Pages 设置或工作流页面打开站点地址。

如仓库的 Actions 默认权限阻止部署，请在仓库设置中允许工作流获得所需的 Pages 部署权限。不要向工作流添加任何用户 IP 或凭据。

## 安全提醒

上线后托管平台可能会按其政策处理标准访问日志；点开 IP 检查网站时，对应网站也可能看到访客的网络信息。详见 [PRIVACY.md](PRIVACY.md)。

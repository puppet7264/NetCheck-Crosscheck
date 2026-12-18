# NetCheck Crosscheck

**把网络出口的公开诊断线索放在一起看。** NetCheck Crosscheck 是一个轻量、响应式、本地优先的静态网页，用于手动对照 IPinfo、ping0.cc、Scamalytics 和浏览器 WebRTC 检查信息。

> **重要：**这不是“IP 纯净度”或网络安全测试。分类和 Fraud Score 都是第三方参考，不保证地址干净、住宅属性、账号安全、支付成功或服务可用。

[简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [隐私说明](PRIVACY.md) · [部署指南](DEPLOYMENT.md)

## 为什么做这个

服务商页面上的网络标签与单张截图都可能缺少上下文。这个项目把四个独立来源的结果放在同一页供人工记录和复核，而不是自动爬取、代理或给出口 IP 贴绝对标签。工具仅依据你手动录入的类型、分类、分数和 WebRTC 检查方式，显示解释性提示与完成进度。

## 功能

- **IPinfo：**手动记录 `asn.type`、`company.type`，可选填写组织名和出口 IP。出口 IP 只用于当前页面内的 WebRTC 候选比对。
- **ping0.cc：**记录站点给出的“原生 IP / 广播 IP / 不确定”标签。
- **Scamalytics：**记录 0–100 的 Fraud Score。只转述数值，不设安全分数线，也不把它解释成其他平台的风控结果。
- **WebRTC：**可在当前浏览器运行有限的 ICE 候选采样（不配置 STUN 服务器），或自行打开 BrowserLeaks 并手动记录观察结果。公网候选会掩码显示。
- **综合检查：**列出记录进度和需要复核的线索，不得出“干净 / 安全 / 一定泄漏”等结论。
- **移动端适配与无障碍基础：**响应式布局、键盘焦点样式、跳转到主要内容、语义化状态提示与减少动态效果偏好。
- **无运行时依赖：**原生 HTML、CSS、JavaScript；无需账号、API Key 或自建后端。

## 快速开始

需要 Python 3（用于本地静态服务器）：

```bash
git clone https://github.com/puppet7264/NetCheck-Crosscheck.git
cd NetCheck-Crosscheck
python3 -m http.server 8000
```

浏览器打开 <http://localhost:8000>。也可以直接打开 `index.html`，但部分浏览器会限制 `file://` 页面脚本或 WebRTC 行为。

运行测试和构建需要 Node.js 18 或更新版本，无需安装第三方依赖：

```bash
npm test
npm run build
```

测试使用 Node.js 内置测试运行器。静态发布文件生成在 `dist/`，可部署到任意静态网站托管服务。GitHub Pages 的设置步骤见 [DEPLOYMENT.md](DEPLOYMENT.md)。

## 使用方法

1. 阅读页面顶部的隐私提示，再选择是否打开外部检测站点。**这些站点可能看到你的出口 IP**，并依各自政策处理访问数据。
2. 在来源网站查看相关字段，然后回到 NetCheck 手动录入。工具不会自动抓取结果，也不会把你的 IP 发给这些站点。
3. 若要比较 WebRTC 公网候选，可先填写当前出口 IP，再点击“检查本机候选”；也可以打开 BrowserLeaks，由它独立检测并手动记录。
4. 按多个来源和当前网络环境综合复核。刷新或关闭页面会清空当前输入。

## 隐私与安全边界

- NetCheck 没有应用后端、遥测、分析脚本、Cookie、第三方字体或自动检测 API 请求。用户输入不会由应用代码上传，也不会写入 `localStorage`。
- 本机 WebRTC 采样通过空的 `iceServers` 配置创建本地 `RTCPeerConnection`，不连接 STUN 服务器；它只能看到当前浏览器收集到的候选，不能证明绝无泄漏。
- 点击外部链接后，外部站点可能获得访问所需的 IP 等网络信息。若将网站部署到托管服务，托管服务还可能依其政策处理标准访问日志。详见 [PRIVACY.md](PRIVACY.md)。
- 不绕过验证码、CORS 或服务访问限制；不抓取、代理或自动提交 IP；不收集账号密码、银行卡信息、账单地址或支付凭据。
- 公网候选与出口 IP 相同，可能只是 VPN 出口；不同地址也可能来自另一接口、路由或浏览器环境，不能直接认定为 ISP 泄漏。私有地址及 mDNS `.local` 名称不是公网 IP 泄漏。

## 判读限制

- IPinfo、ping0.cc、Scamalytics 和浏览器检测采用不同的数据库、标签定义、更新时间与检测环境，可能互相矛盾。
- `asn.type` 与 `company.type` 同为 `isp` 只是 ISP 类型线索，不证明住宅宽带、原生 IP 或“纯净”；出现 `hosting` 也只是托管网络线索。
- ping0 的“原生 / 广播”标签不单独证明物理位置错配，更不能预测银行卡、账单地址或支付验证结果。
- Scamalytics Fraud Score 是第三方商业模型的估算，不是 Stripe、银行、AI 平台或其他服务的官方内部评分。分数不证明安全、滥用或封禁概率，工具不设置任何安全阈值。
- 本项目不验证商家宣传，不提供匿名性、账号安全、支付通过率或网络稳定性保证。遇到不确定结果时，应查看来源定义和当前网络环境，必要时联系相关服务提供方。

## 项目结构

```text
index.html                  响应式单页应用
src/app.js                  页面交互与状态汇总
src/core.js                 类型解释、IP 与 ICE 候选判读
src/styles.css              主题、布局、移动端与无障碍样式
assets/netcheck.svg         项目图标
tests/core.test.cjs         Node 内置单元测试
scripts/build.cjs            静态构建脚本
.github/workflows/ci.yml     自动测试与构建
.github/workflows/pages.yml  可选 GitHub Pages 部署工作流
```

## 贡献与许可

欢迎提交 Issue 或 Pull Request。请勿在 Issue、截图或测试日志中公开真实出口 IP、账号信息或支付资料；贡献前可先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

本项目以 MIT License 发布，详见 [LICENSE](LICENSE)。检测服务由各自运营方提供，NetCheck 与其没有官方关联或背书关系。

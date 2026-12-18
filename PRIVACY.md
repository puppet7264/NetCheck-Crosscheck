# 隐私说明 / Privacy Notice

## 中文

NetCheck Crosscheck 是一个纯静态网页。项目代码不含自建应用后端、遥测、分析脚本、Cookie、第三方字体、自动检测 API 请求或将输入写入 `localStorage` 的逻辑。

- **输入内容：**ASN 类型、IP 分类、分数、备注和出口 IP 由用户手动输入，仅用于当前页面内存中的解释与比对。刷新或关闭页面会清空。应用代码不会上传这些值。请不要输入账号密码、银行卡信息、账单地址或支付凭据。
- **外部检测站点：**点击 IPinfo、ping0.cc、Scamalytics 或 BrowserLeaks 链接后，用户会访问相应第三方站点。对方可能看到访客 IP 和其服务正常运行所需的网络信息，并按各自隐私政策处理。NetCheck 不控制这些站点。
- **网站托管：**如果通过 GitHub Pages 或其他服务在线访问，托管提供商会收到浏览器请求，并可能依其政策记录标准访问日志。使用本地 HTTP 服务器可避免将页面托管给第三方，但不会阻止你打开的外部检测站点看到你的 IP。
- **WebRTC 本机采样：**本项目用空 `iceServers` 配置创建本地 `RTCPeerConnection`，不设置 STUN 服务器、不联系远端测试服务。浏览器在本机采样的候选仅用于当前页面计算；结果显示时会掩码公网 IP。采样能力受浏览器实现影响，不能证明“绝无泄漏”。
- **限制：**本应用不绕过 CAPTCHA、CORS 或服务访问限制，不抓取或代理检测站点，不自动向外部提交 IP。

本说明描述的是项目代码的预期行为，不替代托管服务或第三方网站的隐私政策。部署或修改代码后，请重新检查实际网络请求和数据流。

## English

NetCheck Crosscheck is a static web page. The project code contains no application backend, telemetry, analytics scripts, cookies, third-party fonts, automatic diagnostic API requests, or logic that writes inputs to `localStorage`.

- **Inputs:** ASN types, IP labels, scores, notes, and the egress IP are entered manually and used only for in-page explanations and comparisons in browser memory. They are cleared when the page is refreshed or closed. App code does not upload these values. Do not enter account passwords, card data, billing addresses, or payment credentials.
- **External diagnostic sites:** When you click links to IPinfo, ping0.cc, Scamalytics, or BrowserLeaks, you visit the respective third-party site. It may see your IP and other network information required to operate its service, and handle it under its own privacy policy. NetCheck does not control these sites.
- **Hosting:** When served online through GitHub Pages or another provider, the hosting provider receives browser requests and may process standard access logs under its own policy. Running the app locally avoids third-party hosting for the page, but does not prevent external diagnostic sites you open from seeing your IP.
- **Local WebRTC sample:** The project creates a local `RTCPeerConnection` with an empty `iceServers` configuration. It does not set a STUN server or contact a remote test service. Candidates sampled by the browser are used only for in-page evaluation; public IPs are masked in displayed results. Browser implementation affects the sample, so it cannot prove that no leak exists.
- **Boundaries:** The app does not bypass CAPTCHAs, CORS, or service access restrictions, scrape or proxy diagnostic sites, or automatically submit IPs.

This notice describes the intended behavior of this project's code. It does not replace the privacy policies of hosting providers or third-party websites. Re-check actual network requests and data flows after deployment or code changes.

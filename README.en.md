# NetCheck Crosscheck

**Put public network-egress signals in context.** NetCheck Crosscheck is a lightweight, responsive, local-first static page for manually comparing information from IPinfo, ping0.cc, Scamalytics, and browser WebRTC checks.

> **Important:** This is not an IP “cleanliness” or security test. Classifications and Fraud Scores are third-party references. They do not guarantee a clean or residential IP, account safety, payment approval, or service availability.

[简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [Privacy](PRIVACY.md) · [Deployment](DEPLOYMENT.md)

## Why this project

Network labels and provider screenshots can be incomplete or lack context. This project places results from four independent sources on one page for manual recording and review. It does not crawl, proxy, or assign an absolute label to an egress IP. It uses only the types, labels, score, and WebRTC observation you enter to show explanatory notes and completion progress.

## Features

- **IPinfo:** Manually record `asn.type` and `company.type`, with optional organization name and egress IP. The egress IP is used only for in-page comparison with WebRTC candidates.
- **ping0.cc:** Record the site's “native IP / broadcast IP / unsure” label.
- **Scamalytics:** Record a 0–100 Fraud Score. The app echoes the value only, sets no safety threshold, and does not present it as another service's risk decision.
- **WebRTC:** Run a limited ICE-candidate sample in the current browser without configuring a STUN server, or open BrowserLeaks yourself and record what you observe. Public candidate addresses are masked in result text.
- **Combined overview:** Shows progress and signals that may merit review, without claiming an IP is “clean,” “safe,” or definitely leaking.
- **Responsive and accessibility basics:** Mobile-friendly layout, visible keyboard focus, skip link, semantic status messages, and reduced-motion support.
- **No runtime dependencies:** Plain HTML, CSS, and JavaScript; no account, API key, or custom backend required.

## Quick start

Requires Python 3 for a local static server:

```bash
git clone https://github.com/puppet7264/NetCheck-Crosscheck.git
cd NetCheck-Crosscheck
python3 -m http.server 8000
```

Open <http://localhost:8000>. You may also open `index.html` directly, but some browsers restrict scripts or WebRTC behavior on `file://` pages.

Testing and building require Node.js 18 or later; no third-party packages need to be installed:

```bash
npm test
npm run build
```

Tests use Node's built-in test runner. The static deployable output is generated in `dist/` and can be hosted by any static hosting provider. See [DEPLOYMENT.md](DEPLOYMENT.md) for GitHub Pages setup.

## How to use

1. Read the privacy notice at the top of the page, then decide whether to open an external diagnostic site. **Those sites may see your egress IP** and handle access data under their own policies.
2. Inspect the relevant fields on the source site, then enter them in NetCheck manually. The app does not automatically fetch results or send your IP to those sites.
3. To compare WebRTC public candidates, optionally enter the current egress IP and choose “Check local candidates.” Or open BrowserLeaks, let that site perform its own test, and record the result manually.
4. Review all sources together in the context of your current network. Inputs are cleared when the page is refreshed or closed.

## Privacy and security boundaries

- NetCheck has no application backend, telemetry, analytics scripts, cookies, third-party fonts, or automatic diagnostic API requests. App code does not upload user inputs or write them to `localStorage`.
- The local WebRTC sample creates a local `RTCPeerConnection` with an empty `iceServers` configuration and does not connect to a STUN server. It can only see candidates gathered by the current browser and cannot prove that no leak exists.
- When you open an external link, that site may receive your IP and other network information needed for access. If hosted online, the hosting provider may also process standard access logs under its own policy. See [PRIVACY.md](PRIVACY.md).
- The app does not bypass CAPTCHAs, CORS, or service access restrictions; it does not scrape, proxy, or automatically submit IPs. It does not collect account passwords, payment-card information, billing addresses, or payment credentials.
- A public candidate matching the recorded egress IP may simply be the VPN exit. A different address may come from another interface, route, or browser environment and does not by itself prove an ISP leak. Private addresses and mDNS `.local` names are not public-IP leaks.

## Interpretation limits

- IPinfo, ping0.cc, Scamalytics, and browser checks use different databases, label definitions, update cycles, and test environments. Their results may disagree.
- `asn.type` and `company.type` both being `isp` is only an ISP-type signal, not proof of residential broadband, a native IP, or a “clean” address. `hosting` is also a network classification clue, not proof of actual use.
- ping0's “native / broadcast” label alone does not prove a physical-location mismatch or predict card, billing-address, or payment verification outcomes.
- Scamalytics Fraud Score is an estimate from a third-party commercial model, not the official internal score of Stripe, a bank, an AI platform, or another service. It does not prove safety, abuse, or a ban probability; this app sets no safety threshold.
- This project does not verify provider marketing claims and does not guarantee anonymity, account safety, payment approval, or network stability. If results are unclear, review source definitions and your current network environment, or contact the relevant service provider.

## Project structure

```text
index.html                  responsive single-page app
src/app.js                  UI interactions and status overview
src/core.js                 type explanations, IP and ICE candidate logic
src/styles.css              theme, layout, mobile and accessibility styles
assets/netcheck.svg         project icon
tests/core.test.cjs          Node built-in unit tests
scripts/build.cjs            static build script
.github/workflows/ci.yml     automated test and build
.github/workflows/pages.yml  optional GitHub Pages deployment
```

## Contributing and license

Issues and pull requests are welcome. Do not publish real egress IPs, account information, or payment data in issues, screenshots, or test logs. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before contributing.

Released under the MIT License; see [LICENSE](LICENSE). Diagnostic services are operated by their respective providers. NetCheck is not affiliated with or endorsed by them.

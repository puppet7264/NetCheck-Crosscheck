(function () {
  'use strict';
  const C = window.NetcheckCore;
  const $ = (id) => document.getElementById(id);
  const fields = {
    asn: $('asnType'), company: $('companyType'), org: $('orgName'), egress: $('egressIp'),
    ping: $('ping0Class'), pingNote: $('ping0Note'), score: $('fraudScore'), browserLeaks: $('browserleaksStatus')
  };
  const results = {
    ipinfo: $('ipinfoResult'), ping0: $('ping0Result'), score: $('scamResult'), webrtc: $('webrtcResult')
  };
  let localProbe = null;

  function renderResult(element, result) {
    element.textContent = result.summary;
    element.dataset.tone = result.tone || 'neutral';
  }
  function setCardState(name, complete, needsReview) {
    const card = document.querySelector(`[data-check="${name}"]`);
    card.classList.toggle('is-done', Boolean(complete));
    const state = card.querySelector('.check-state');
    state.textContent = complete ? (needsReview ? '需复核' : '已记录') : '未记录';
  }
  function rtcLabel(result, manualResult) {
    if (localProbe) return ({
      'matches-egress': '与出口 IP 相同',
      'different-public-candidate': '发现不同公网候选',
      'public-candidate': '发现公网候选',
      'private-or-mdns-only': '仅私有 / mDNS',
      'inconclusive': '未能判定'
    })[localProbe.verdict] || '已采样';
    if (manualResult.complete) return manualResult.tone === 'review' ? '页面结果需复核' : '已人工记录';
    return '未检测';
  }
  function recalculate() {
    const ip = C.assessIpinfo(fields.asn.value, fields.company.value);
    const ping = C.assessPing0(fields.ping.value);
    const score = C.assessFraudScore(fields.score.value);
    const manualRtc = C.assessBrowserLeaks(fields.browserLeaks.value);
    const rtc = localProbe || manualRtc;

    renderResult(results.ipinfo, ip);
    renderResult(results.ping0, ping);
    renderResult(results.score, score);
    renderResult(results.webrtc, rtc);

    const rtcComplete = Boolean((localProbe && localProbe.complete) || manualRtc.complete);
    const states = [
      ['ipinfo', ip.complete, ip.tone === 'review'],
      ['ping0', ping.complete, ping.tone === 'review'],
      ['scam', score.complete, score.tone === 'review' || score.tone === 'alert'],
      ['webrtc', rtcComplete, rtc.tone === 'review']
    ];
    states.forEach(([name, complete, review]) => setCardState(name, complete, review));
    const count = states.filter(([, complete]) => complete).length;
    const progress = document.querySelector('.progress-track');
    progress.setAttribute('aria-valuenow', String(count));
    $('progressFill').style.width = `${count * 25}%`;
    $('progressText').textContent = `已记录 ${count} / 4 项`;

    const items = [
      ['IPinfo', ip.complete, ip.tone === 'review' ? '有线索待复核' : ip.complete ? '已录入' : '未查看'],
      ['ping0.cc', ping.complete, ping.tone === 'review' ? '广播标记待核实' : ping.complete ? '已录入' : '未查看'],
      ['Scamalytics', score.complete, score.complete ? `${fields.score.value} / 100` : '未录入'],
      ['WebRTC', rtcComplete, rtcLabel(localProbe, manualRtc)]
    ];
    $('summaryItems').replaceChildren(...items.map(([name, complete, label]) => {
      const item = document.createElement('div');
      item.className = `summary-item${complete ? ' done' : ''}${label.includes('待复核') || label.includes('待核实') || label.includes('不同公网') ? ' needs-review' : ''}`;
      const dot = document.createElement('span');
      dot.className = 'summary-status-dot';
      dot.setAttribute('aria-hidden', 'true');
      const title = document.createElement('strong');
      title.textContent = name;
      const value = document.createElement('span');
      value.textContent = label;
      item.append(dot, title, value);
      return item;
    }));

    const needsReview = states.some(([, complete, review]) => complete && review);
    const badge = $('overallBadge');
    badge.className = 'status-pill';
    if (needsReview) {
      badge.classList.add('status-review');
      badge.textContent = '有线索待复核';
      $('overallText').textContent = '有输入显示需要进一步核实的线索。它们不是 IP 属性、泄漏原因或风险结果的确定结论。';
    } else if (count === 4) {
      badge.classList.add('status-ready');
      badge.textContent = '记录已齐';
      $('overallText').textContent = '四项均已记录。请结合来源定义、检测环境与时间自行交叉判断；完成检查不代表获得安全或纯净认证。';
    } else {
      badge.classList.add('status-neutral');
      badge.textContent = '待补充';
      $('overallText').textContent = '逐项查看并手动记录。这里只提示需要复核的线索，不会输出“安全 / 不安全”结论。';
    }
  }

  [fields.asn, fields.company, fields.org, fields.egress, fields.ping, fields.pingNote, fields.score]
    .forEach((element) => element.addEventListener('input', recalculate));
  [fields.asn, fields.company, fields.ping].forEach((element) => element.addEventListener('change', recalculate));
  fields.browserLeaks.addEventListener('change', () => { localProbe = null; recalculate(); });

  $('resetBtn').addEventListener('click', () => {
    document.querySelectorAll('input, select').forEach((element) => { element.value = ''; });
    localProbe = null;
    recalculate();
    $('asnType').focus({ preventScroll: true });
  });

  $('probeBtn').addEventListener('click', async () => {
    const button = $('probeBtn');
    if (!window.RTCPeerConnection) {
      localProbe = {
        complete: false, tone: 'neutral', verdict: 'inconclusive',
        summary: '当前浏览器不支持 WebRTC 候选采样。可打开 BrowserLeaks 页面人工检查；访问时该网站会看到你的网络信息。'
      };
      recalculate();
      return;
    }

    button.disabled = true;
    button.textContent = '正在采样…';
    results.webrtc.textContent = '正在收集本机候选（最多 6 秒）。此检查不连接 STUN 服务器。';
    const candidates = [];
    let peer = null;
    try {
      peer = new RTCPeerConnection({ iceServers: [] });
      peer.createDataChannel('netcheck-local-sample');
      const gathered = new Promise((resolve) => {
        const timeout = window.setTimeout(resolve, 6000);
        peer.onicecandidate = (event) => {
          if (event.candidate) {
            const address = C.extractCandidateAddress(event.candidate);
            if (address) candidates.push(address);
          } else {
            window.clearTimeout(timeout);
            resolve();
          }
        };
        peer.onicegatheringstatechange = () => {
          if (peer.iceGatheringState === 'complete') {
            window.clearTimeout(timeout);
            resolve();
          }
        };
      });
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      await gathered;
      localProbe = C.assessCandidates(candidates, fields.egress.value);
      if (localProbe.complete) {
        localProbe.summary = `${localProbe.message}（采样到 ${candidates.length} 个候选；公网地址已在结果中掩码。）`;
      } else {
        localProbe.summary = localProbe.message;
      }
    } catch (error) {
      localProbe = {
        complete: false, tone: 'neutral', verdict: 'inconclusive',
        summary: '本机候选采样失败或被浏览器策略限制。可打开 BrowserLeaks 页面人工检查；访问时该网站会看到你的网络信息。'
      };
    } finally {
      if (peer) peer.close();
      button.disabled = false;
      button.innerHTML = '<span aria-hidden="true">⌁</span>重新采样';
      recalculate();
    }
  });

  fields.egress.addEventListener('input', () => {
    if (localProbe) {
      localProbe = {
        complete: false, tone: 'neutral', verdict: 'inconclusive',
        summary: '出口 IP 已更新。为避免用旧结果比较，请重新运行本机候选采样。'
      };
    }
    recalculate();
  });

  recalculate();
})();

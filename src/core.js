(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  if(root) root.NetcheckCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const knownValues=new Set(['isp','business','hosting','education','other','unknown']);
  function normalizeType(value){const v=String(value||'').trim().toLowerCase();return knownValues.has(v)?v:'';}
  function assessIpinfo(asnRaw,companyRaw){
    const asn=normalizeType(asnRaw), company=normalizeType(companyRaw);
    if(!asn&&!company)return {complete:false,tone:'neutral',summary:'尚未录入。两个字段都显示 isp 通常是 ISP 类网络信号；出现 hosting 是托管网络信号，但数据库分类并非绝对结论。'};
    if(asn==='hosting'||company==='hosting')return {complete:true,tone:'review',summary:'至少一个字段标为 hosting：这是托管网络线索，建议结合其他来源复核；不能仅凭它断定服务商实际路由或用途。'};
    if(asn==='isp'&&company==='isp')return {complete:true,tone:'ok',summary:'两个字段均为 isp：与 ISP 类网络相符，但不等于保证为住宅宽带、原生 IP 或“纯净”。'};
    if(asn==='business'||company==='business')return {complete:true,tone:'review',summary:'出现 business 或类型不一致：可能是正规商宽、企业网络或分类差异，结合 ASN 名称与其他来源复核。'};
    return {complete:true,tone:'neutral',summary:'已录入部分类型，但结果不足以归类。分类可能因数据库与运营方登记方式不同而变化。'};
  }
  function assessPing0(value){
    if(value==='native')return {complete:true,tone:'ok',summary:'页面标为“原生 IP”。这是该站点的分类结果，不独立证明地址归属或真实物理位置。'};
    if(value==='broadcast')return {complete:true,tone:'review',summary:'页面标为“广播 IP”。这是值得交叉核实的信号，但不能单独证明位置错配、账单失败或具体路由。'};
    if(value==='other')return {complete:true,tone:'neutral',summary:'页面未给出明确原生 / 广播结论，记录为不确定更稳妥。'};
    return {complete:false,tone:'neutral',summary:'尚未录入。单一网站的“原生 / 广播”标记不能独立证明 IP 的物理位置或网络属性。'};
  }
  function assessFraudScore(raw){
    if(raw===''||raw===null||raw===undefined)return {complete:false,tone:'neutral',summary:'尚未录入。Fraud Score 是第三方商业模型估算；本工具不设安全阈值，也不推测滥用或支付结果。'};
    const score=Number(raw);
    if(!Number.isInteger(score)||score<0||score>100)return {complete:false,tone:'alert',summary:'请输入 0 到 100 之间的整数。'};
    return {complete:true,tone:'neutral',summary:`记录分数：${score}/100。该数值仅转述第三方估算，不是官方风控结论，也不能单独证明安全或滥用。`};
  }
  function parseIp(value){
    let s=String(value||'').trim().toLowerCase();
    if(s.startsWith('[')&&s.endsWith(']'))s=s.slice(1,-1);
    s=s.split('%')[0];
    if(/^\d{1,3}(\.\d{1,3}){3}$/.test(s)){
      const p=s.split('.').map(Number); if(p.some(n=>n>255))return null;
      return {kind:'ipv4',value:p.join('.'),octets:p};
    }
    if(!s.includes(':')||!/^[0-9a-f:.]+$/.test(s))return null;
    // Convert IPv4-embedded IPv6 tails into two hexadecimal groups.
    if(s.includes('.')){
      const lastColon=s.lastIndexOf(':');
      if(lastColon<0)return null;
      const tail=s.slice(lastColon+1);
      if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(tail))return null;
      const p=tail.split('.').map(Number); if(p.some(n=>n>255))return null;
      const hi=((p[0]<<8)|p[1]).toString(16),lo=((p[2]<<8)|p[3]).toString(16);
      s=s.slice(0,lastColon+1)+hi+':'+lo;
    }
    if((s.match(/::/g)||[]).length>1)return null;
    const compressed=s.includes('::');
    const halves=s.split('::');
    const left=halves[0]?halves[0].split(':'):[];
    const right=compressed&&halves[1]?halves[1].split(':'):[];
    const all=[...left,...right];
    if(all.some(x=>!x||x.length>4||!/^[0-9a-f]+$/.test(x)))return null;
    if((compressed&&all.length>=8)||(!compressed&&all.length!==8))return null;
    const zeros=compressed?Array(8-all.length).fill('0'):[];
    const hextets=[...left,...zeros,...right].map(x=>parseInt(x||'0',16));
    if(hextets.length!==8)return null;
    // Treat IPv4-mapped IPv6 as the embedded IPv4 address for comparison.
    if(hextets.slice(0,5).every(x=>x===0)&&hextets[5]===0xffff){
      const octets=[hextets[6]>>8,hextets[6]&255,hextets[7]>>8,hextets[7]&255];
      return {kind:'ipv4',value:octets.join('.'),octets,mapped:true};
    }
    return {kind:'ipv6',value:hextets.map(x=>x.toString(16)).join(':'),hextets};
  }
  function isPublicIp(raw){
    const ip=parseIp(raw); if(!ip)return false;
    if(ip.kind==='ipv4'){
      const [a,b,c]=ip.octets;
      if(a===0||a===10||a===127||a>=224)return false;
      if(a===100&&b>=64&&b<=127)return false;
      if(a===169&&b===254)return false;
      if(a===172&&b>=16&&b<=31)return false;
      if(a===192&&b===168)return false;
      if(a===192&&b===0&&c===0)return false;
      if(a===192&&b===0&&c===2)return false;
      if(a===192&&b===88&&c===99)return false;
      if(a===198&&(b===18||b===19))return false;
      if(a===198&&b===51&&c===100)return false;
      if(a===203&&b===0&&c===113)return false;
      return true;
    }
    const h=ip.hextets;
    // Only global-unicast space (2000::/3) is treated as public; omit well-known special-use ranges.
    if((h[0]&0xe000)!==0x2000)return false;
    if(h[0]===0x2001&&(h[1]<=0x01ff||h[1]===0x0db8||(h[1]&0xfff0)===0x0010||(h[1]&0xfff0)===0x0020))return false;
    // 6to4 / Teredo transition prefixes are not ordinary global-unicast endpoints.
    if(h[0]===0x2002||h[0]===0x2001&&h[1]===0)return false;
    return true;
  }
  function maskIp(raw){
    const ip=parseIp(raw); if(!ip)return '未知地址';
    if(ip.kind==='ipv4')return `${ip.octets[0]}.${ip.octets[1]}.${ip.octets[2]}.×`;
    return ip.value.split(':').slice(0,3).join(':')+':…';
  }
  function extractCandidateAddress(candidate){
    if(!candidate)return '';
    const s=typeof candidate==='string'?candidate:(candidate.candidate||'');
    const fields=s.trim().split(/\s+/);
    // ICE candidate grammar: foundation component transport priority address port typ ...
    if(fields.length>=6&&fields[0].startsWith('candidate:'))return fields[4];
    return typeof candidate==='object'&&candidate.address?candidate.address:'';
  }
  function assessCandidates(rawAddresses,egress){
    const addresses=[...new Set((rawAddresses||[]).map(a=>String(a||'').trim()).filter(Boolean))];
    const mdns=addresses.filter(a=>/\.local$/i.test(a));
    const parsed=addresses.map(a=>({raw:a,ip:parseIp(a)})).filter(x=>x.ip);
    const publics=parsed.filter(x=>isPublicIp(x.raw));
    const privateCount=parsed.length-publics.length;
    const egressIp=parseIp(egress||'');
    let verdict='inconclusive',tone='neutral',message='没有观察到可判读的 IP 候选；这不代表已证明无 WebRTC 泄漏。建议在 BrowserLeaks 页面按地址归属复核。';
    if(publics.length){
      const matched=egressIp?publics.filter(x=>x.ip.value===egressIp.value):[];
      const different=egressIp?publics.filter(x=>x.ip.value!==egressIp.value):[];
      if(egressIp&&different.length){verdict='different-public-candidate';tone='review';message=`发现 ${different.length} 个与所录出口 IP 不同的公网候选（如 ${maskIp(different[0].raw)}）。这可能是另一网络接口或路由，需人工确认，不能直接认定为本地宽带泄漏。`;}
      else if(egressIp&&matched.length){verdict='matches-egress';tone='ok';message=`公网候选与所录出口 IP 相同（${maskIp(matched[0].raw)}），可能只是 VPN 出口地址；当前采样未发现不同的公网候选，但不等于完整证明无泄漏。`;}
      else {verdict='public-candidate';tone='review';message=`观察到公网候选（如 ${maskIp(publics[0].raw)}）。未提供可比对的出口 IP，无法判断它是 VPN 出口还是本地接口地址；请在 BrowserLeaks 页面人工核实。`;}
    }else if(mdns.length||privateCount){verdict='private-or-mdns-only';tone='ok';message=`当前采样只观察到 ${mdns.length?'mDNS 名称':''}${mdns.length&&privateCount?'及':''}${privateCount?'私有 / 非公网 IP 候选':''}，没有观察到公网候选。它们本身不是公网 IP 泄漏，但本次采样范围有限。`;}
    return {verdict,tone,message,publicCount:publics.length,mdnsCount:mdns.length,privateCount,complete:addresses.length>0,masked:publics.map(x=>maskIp(x.raw))};
  }
  function assessBrowserLeaks(value){
    if(value==='different-public')return {complete:true,tone:'review',summary:'你记录了不同的公网 IP：值得核对它是否来自本地网络接口。单凭页面截图仍不应把它直接归因为 ISP 泄漏。'};
    if(value==='no-public-local')return {complete:true,tone:'ok',summary:'你记录为未见与预期出口不同的本地公网 IP。该结果只代表当前浏览器与该次检测页面，不能保证其他环境也相同。'};
    if(value==='unclear')return {complete:true,tone:'neutral',summary:'你记录为结果不明确；不要据此判断为安全或泄漏。可对照候选地址、VPN 出口及不同浏览器再复核。'};
    return {complete:false,tone:'neutral',summary:'尚未检测。'};
  }
  return {normalizeType,assessIpinfo,assessPing0,assessFraudScore,parseIp,isPublicIp,maskIp,extractCandidateAddress,assessCandidates,assessBrowserLeaks};
});

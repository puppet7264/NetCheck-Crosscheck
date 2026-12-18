const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');

test('IPinfo assessment treats operator types as clues, not residence proof', () => {
  assert.match(C.assessIpinfo('isp', 'isp').summary, /不等于保证为住宅/);
  assert.equal(C.assessIpinfo('hosting', 'isp').tone, 'review');
  assert.equal(C.assessIpinfo('', '').complete, false);
  assert.equal(C.assessIpinfo('business', 'isp').tone, 'review');
});

test('ping0 labels are not evidence of physical location or payment outcomes', () => {
  assert.equal(C.assessPing0('broadcast').tone, 'review');
  assert.match(C.assessPing0('native').summary, /不独立证明/);
  assert.match(C.assessPing0('broadcast').summary, /不能单独证明/);
});

test('Fraud Score accepts only integers from 0 to 100 without safety bands', () => {
  assert.equal(C.assessFraudScore('101').complete, false);
  assert.equal(C.assessFraudScore('-1').complete, false);
  assert.equal(C.assessFraudScore('50.5').complete, false);
  assert.equal(C.assessFraudScore('50').complete, true);
  assert.equal(C.assessFraudScore('50').tone, 'neutral');
  assert.match(C.assessFraudScore('50').summary, /不是官方风控结论/);
  assert.match(C.assessFraudScore('50').summary, /不能单独证明安全或滥用/);
});

test('IPv4 parsing rejects malformed input and normalizes valid input', () => {
  assert.equal(C.parseIp('256.1.2.3'), null);
  assert.equal(C.parseIp('not-an-ip'), null);
  assert.equal(C.parseIp(' 8.8.8.8 ').value, '8.8.8.8');
  assert.equal(C.parseIp('[2001:4860:4860::8888]').kind, 'ipv6');
});

test('private, reserved and public IPv4 ranges are distinguished', () => {
  for (const ip of ['192.168.1.1', '10.0.0.1', '127.0.0.1', '169.254.4.8', '100.64.1.2', '203.0.113.4']) {
    assert.equal(C.isPublicIp(ip), false, `${ip} must not be public`);
  }
  assert.equal(C.isPublicIp('8.8.8.8'), true);
});

test('IPv6 global, private, documentation and transition ranges are distinguished', () => {
  assert.equal(C.isPublicIp('2001:4860:4860::8888'), true);
  assert.equal(C.isPublicIp('fd12:3456::1'), false);
  assert.equal(C.isPublicIp('2001:db8::1'), false);
  assert.equal(C.isPublicIp('2002:c000:0201::'), false);
  assert.equal(C.isPublicIp('2001:20::1'), false);
  assert.equal(C.assessCandidates(['2001:4860:4860:0:0:0:0:8888'], '2001:4860:4860::8888').verdict, 'matches-egress');
});

test('ICE candidate parser extracts the address field, including mDNS', () => {
  assert.equal(C.extractCandidateAddress('candidate:1 1 udp 2122260223 192.168.1.20 54400 typ host'), '192.168.1.20');
  assert.equal(C.extractCandidateAddress({ address: 'host-123.local' }), 'host-123.local');
  assert.equal(C.extractCandidateAddress('not a candidate'), '');
});

test('private and mDNS candidates are not classified as public leaks', () => {
  const hidden = C.assessCandidates(['camera.local', '192.168.1.2'], '');
  assert.equal(hidden.verdict, 'private-or-mdns-only');
  assert.equal(hidden.publicCount, 0);
  assert.match(hidden.message, /没有观察到公网候选/);
});

test('candidate comparison masks addresses and avoids asserting leak cause', () => {
  const same = C.assessCandidates(['8.8.8.8'], '8.8.8.8');
  assert.equal(same.verdict, 'matches-egress');
  assert.match(same.message, /可能只是 VPN 出口/);
  assert.doesNotMatch(same.message, /8\.8\.8\.8/);

  const different = C.assessCandidates(['1.1.1.1'], '8.8.8.8');
  assert.equal(different.verdict, 'different-public-candidate');
  assert.match(different.message, /不能直接认定/);
  assert.doesNotMatch(different.message, /1\.1\.1\.1/);
});

test('no candidates does not assert that there is no leak', () => {
  const result = C.assessCandidates([], '8.8.8.8');
  assert.equal(result.complete, false);
  assert.match(result.message, /不代表已证明无 WebRTC 泄漏/);
});

test('manual BrowserLeaks observations remain qualified', () => {
  assert.equal(C.assessBrowserLeaks('different-public').tone, 'review');
  assert.match(C.assessBrowserLeaks('different-public').summary, /直接归因为 ISP 泄漏/);
  assert.equal(C.assessBrowserLeaks('no-public-local').complete, true);
  assert.equal(C.assessBrowserLeaks('').complete, false);
});

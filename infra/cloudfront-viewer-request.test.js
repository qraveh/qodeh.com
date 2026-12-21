// Node test of cloudfront-viewer-request.js (run: node infra/cloudfront-viewer-request.test.js).
// The function's `import cf from 'cloudfront'` is replaced by a stub that records logCustomData.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
let logged = null;
const cf = { logCustomData: s => { logged = s; } };
const src = fs.readFileSync(path.join(__dirname, 'cloudfront-viewer-request.js'), 'utf8')
  .replace("import cf from 'cloudfront';", '');
const ctx = { cf };
vm.runInNewContext(src, ctx);
const handler = ctx.handler;
const H = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));

let r = handler({ request: { uri: '/publications/', querystring: {}, headers: H({ host: 'qodeh.com',
  'signature-agent': '"https://chatgpt.com"', 'signature-input': 'sig1=x', 'accept-language': 'he-IL,he;q=0.9,en;q=0.8',
  'sec-fetch-site': 'none', 'sec-fetch-mode': 'navigate', 'sec-fetch-dest': 'document', 'sec-fetch-user': '?1',
  'sec-ch-ua-platform': '"Linux"', 'sec-ch-ua-mobile': '?0' }) } });
assert.strictEqual(r.uri, '/publications/index.html');
assert.strictEqual(logged, 'sa="https://chatgpt.com";sig=1;al=he-IL,he~q=0.9,en~q=0.8;sf=none,navigate,document,?1;ch="Linux",?0;n=10');
assert.ok(encodeURIComponent(logged).length < 800);
r = handler({ request: { uri: '/about', querystring: {}, headers: H({ host: 'qodeh.com' }) } });
assert.strictEqual(r.statusCode, 301); assert.strictEqual(r.headers.location.value, '/about/'); assert.strictEqual(logged, 'n=1');
r = handler({ request: { uri: '/x', querystring: { a: { value: '1' } }, headers: H({ host: 'www.qodeh.com', 'accept-language': 'x'.repeat(500) }) } });
assert.strictEqual(r.headers.location.value, 'https://qodeh.com/x?a=1'); assert.ok(logged.length < 100);
cf.logCustomData = () => { throw new Error('boom'); };   // logging never breaks serving
r = handler({ request: { uri: '/', querystring: {}, headers: H({ host: 'qodeh.com' }) } });
assert.strictEqual(r.uri, '/index.html');
console.log('cloudfront-viewer-request: all tests passed');

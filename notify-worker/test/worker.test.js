const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const parseArgs = require('minimist');
const { buildConfig, buildMessage, send } = require('../src/worker');

test('message text', () => {
  assert.strictEqual(
    buildMessage({ id: 7, user: 'asha', status: 'shipped' }),
    'Order #7 for asha is now shipped.'
  );
});

test('config merge order', () => {
  const cfg = buildConfig({ retries: 5, channel: 'sms' }, { channel: 'slack', _: [] });
  assert.deepStrictEqual(cfg, { retries: 5, timeoutMs: 3000, channel: 'slack' });
});

test('cli args parse', () => {
  const a = parseArgs(['--url', 'http://x', '--id', '3', '--status', 'paid']);
  assert.strictEqual(a.url, 'http://x');
  assert.strictEqual(a.id, 3);
});

test('send posts to webhook', async () => {
  let received;
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', c => (body += c));
    req.on('end', () => { received = JSON.parse(body); res.end('ok'); });
  });
  await new Promise(r => server.listen(0, r));
  try {
    const url = `http://127.0.0.1:${server.address().port}/hook`;
    const result = await send(url, { id: 1, user: 'ravi', status: 'paid' }, { retries: 0, timeoutMs: 2000, channel: 'email' });
    assert.strictEqual(result.ok, true);
    assert.strictEqual(received.text, 'Order #1 for ravi is now paid.');
  } finally {
    server.close();
  }
});

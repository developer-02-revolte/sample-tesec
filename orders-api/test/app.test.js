const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');

function start() {
  return new Promise(resolve => {
    const server = createApp().listen(0, () => resolve(server));
  });
}

async function call(server, method, path, { body, token } = {}) {
  const url = `http://127.0.0.1:${server.address().port}${path}`;
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(url, { method, headers, body: body && JSON.stringify(body) });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = null; }
  return { status: res.status, text, json };
}

test('login, list, sort, receipt', async () => {
  const server = await start();
  try {
    const login = await call(server, 'POST', '/login', { body: { user: 'asha' } });
    assert.strictEqual(login.status, 200);
    const token = login.json.token;

    const list = await call(server, 'GET', '/orders', { token });
    assert.deepStrictEqual(list.json.map(o => o.id), [1, 2]);

    const sorted = await call(server, 'GET', '/orders?sort=price&dir=desc', { token });
    assert.deepStrictEqual(sorted.json.map(o => o.id), [1, 2]);

    const receipt = await call(server, 'GET', '/orders/receipt', { token });
    assert.match(receipt.text, /Total: Rs 4097/);

    const bad = await call(server, 'GET', '/orders', { token: 'nope' });
    assert.strictEqual(bad.status, 401);
  } finally {
    server.close();
  }
});

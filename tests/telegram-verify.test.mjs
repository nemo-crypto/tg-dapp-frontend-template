import test from 'node:test';
import assert from 'node:assert/strict';
import { sign } from '@tma.js/init-data-node';
import { POST } from '../src/app/api/telegram/verify/route.ts';

const token = '123:test-token';

function request(initData) {
  return new Request('http://localhost/api/telegram/verify', {
    method: 'POST',
    body: JSON.stringify({ initData }),
  });
}

test('verifies a signed Telegram identity and rejects altered or expired launches', async () => {
  const original = process.env.TELEGRAM_BOT_TOKEN;
  process.env.TELEGRAM_BOT_TOKEN = token;
  try {
    const data = { user: { id: 42, first_name: 'Demo' }, start_param: 'ref_12' };
    const signed = sign(data, token, new Date());
    const response = await POST(request(signed));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { userId: 42, startParam: 'ref_12' });
    assert.equal(response.headers.get('cache-control'), 'no-store');

    const altered = new URLSearchParams(signed);
    altered.set('start_param', 'ref_99');
    assert.equal((await POST(request(altered.toString()))).status, 401);
    assert.equal((await POST(request(sign(data, token, new Date(Date.now() - 360_000))))).status, 401);
    assert.equal((await POST(request(sign(data, token, new Date(Date.now() + 60_000))))).status, 401);
    assert.equal((await POST(request(''))).status, 400);
  } finally {
    if (original === undefined) delete process.env.TELEGRAM_BOT_TOKEN;
    else process.env.TELEGRAM_BOT_TOKEN = original;
  }
});

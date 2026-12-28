import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { askNvidia } from './nvidia.js';

test('NVIDIA chat: sends the key and question, and explains failures without showing the key', async (t) => {
  let seen;
  let status = 200;
  const server = http.createServer(async (req, res) => {
    let body = '';
    for await (const c of req) body += c;
    seen = { url: req.url, auth: req.headers.authorization, body: JSON.parse(body) };
    res.writeHead(status).end('data: [DONE]\n\n');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const ask = (over) => askNvidia({ key: ' nvapi-test_1 ', model: 'm', messages: [{ role: 'user', content: 'hi' }], temperature: 0.3, maxTokens: 1000, url: `http://127.0.0.1:${server.address().port}/v1`, ...over });

  assert.ok((await ask()).ok);
  assert.equal(seen.url, '/v1/chat/completions');
  assert.equal(seen.auth, 'Bearer nvapi-test_1');
  assert.deepEqual([seen.body.model, seen.body.stream, seen.body.max_tokens], ['m', true, 9192]);

  for (const [code, words] of [[401, /did not accept/], [404, /does not offer the model "m"/], [429, /Wait a minute/], [500, /HTTP 500/]]) {
    status = code;
    await assert.rejects(ask(), words);
  }
  seen = null;
  await assert.rejects(ask({ key: '' }), /Add your NVIDIA API key/);
  await assert.rejects(ask({ key: 'nvapi-se\ncret' }), (e) => /does not look like/.test(e.message) && !e.message.includes('cret'));
  assert.equal(seen, null, 'a missing or broken key is never sent');
  await assert.rejects(ask({ url: 'http://127.0.0.1:1/v1' }), /Could not reach NVIDIA/);
});

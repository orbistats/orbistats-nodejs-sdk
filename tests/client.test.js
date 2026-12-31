import test from 'node:test';
import assert from 'node:assert/strict';
import { OrbistatsClient, OrbistatsHttpError, OrbistatsConfigurationError } from '../src/index.js';

const jsonResponse = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json' }
});

test('sends GET request and parses JSON without changing fields', async () => {
  let captured;
  const client = new OrbistatsClient({
    baseUrl: 'https://api.example.test/',
    fetchImpl: async (url, options) => { captured = { url, options }; return jsonResponse({ synthetic: true, score: 2 }); }
  });
  const result = await client.request({ path: '/contract-supplied-path', query: { page: 2 } });
  assert.deepEqual(result.data, { synthetic: true, score: 2 });
  assert.equal(captured.url.pathname, '/contract-supplied-path');
  assert.equal(captured.url.searchParams.get('page'), '2');
  assert.equal(captured.options.method, 'GET');
});

test('adds explicitly configured auth header only', async () => {
  let headers;
  const client = new OrbistatsClient({
    baseUrl: 'https://api.example.test',
    auth: { headerName: 'X-Customer-Key', value: 'test-secret' },
    fetchImpl: async (_url, options) => { headers = options.headers; return jsonResponse({ ok: true }); }
  });
  await client.request({ path: '/x' });
  assert.equal(headers.get('x-customer-key'), 'test-secret');
});

test('rejects cross-origin paths', async () => {
  const client = new OrbistatsClient({ baseUrl: 'https://api.example.test', fetchImpl: async () => jsonResponse({}) });
  await assert.rejects(client.request({ path: 'https://evil.example/x' }), OrbistatsConfigurationError);
});

test('throws structured HTTP error', async () => {
  const client = new OrbistatsClient({
    baseUrl: 'https://api.example.test',
    fetchImpl: async () => jsonResponse({ error: 'synthetic failure' }, 400)
  });
  await assert.rejects(client.request({ path: '/x' }), error =>
    error instanceof OrbistatsHttpError && error.status === 400 && error.body.error === 'synthetic failure');
});

test('retries configured transient HTTP failures for GET', async () => {
  let calls = 0;
  const client = new OrbistatsClient({
    baseUrl: 'https://api.example.test',
    retry: { maxAttempts: 2, baseDelayMs: 0, maxDelayMs: 0, jitter: 0 },
    fetchImpl: async () => (++calls === 1 ? jsonResponse({ error: 'temporary' }, 503) : jsonResponse({ ok: true }))
  });
  const result = await client.request({ path: '/x' });
  assert.equal(calls, 2);
  assert.equal(result.data.ok, true);
});

test('does not retry POST unless explicitly enabled', async () => {
  let calls = 0;
  const client = new OrbistatsClient({
    baseUrl: 'https://api.example.test',
    retry: { maxAttempts: 3, baseDelayMs: 0, maxDelayMs: 0, jitter: 0 },
    fetchImpl: async () => { calls += 1; return jsonResponse({ error: true }, 503); }
  });
  await assert.rejects(client.request({ method: 'POST', path: '/x', body: {} }));
  assert.equal(calls, 1);
});

test('returns text response when content type is not JSON', async () => {
  const client = new OrbistatsClient({
    baseUrl: 'https://api.example.test',
    fetchImpl: async () => new Response('plain response', { status: 200, headers: { 'content-type': 'text/plain' } })
  });
  assert.equal((await client.request({ path: '/x' })).data, 'plain response');
});

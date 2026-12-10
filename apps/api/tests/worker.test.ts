import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker';

const context = { waitUntil: (_task: Promise<unknown>) => {} };
function environment() {
  return { DB: { prepare: () => { throw new Error('Database must not be accessed'); } }, ASSETS: { fetch: async () => new Response('asset') }, CF_ACCESS_AUD: 'test', CF_ACCESS_TEAM_DOMAIN: 'test.cloudflareaccess.com' };
}
test('private consultations reject unauthenticated access', async () => {
  const response = await worker.fetch(new Request('https://example.com/api/quote-requests'), environment(), context);
  assert.equal(response.status, 401);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});
test('cross-origin mutations are rejected before database access', async () => {
  const response = await worker.fetch(new Request('https://example.com/api/quote-requests/1', { method: 'DELETE', headers: { origin: 'https://untrusted.example' } }), environment(), context);
  assert.equal(response.status, 403);
});
test('booking fails closed when security check is missing', async () => {
  const response = await worker.fetch(new Request('https://example.com/api/quote-requests', { method: 'POST', body: '{}' }), { ...environment(), TURNSTILE_SECRET: 'test' }, context);
  assert.equal(response.status, 403);
});
test('oversized JSON is rejected without database writes', async () => {
  const response = await worker.fetch(new Request('https://example.com/api/quote-requests', { method: 'POST', body: JSON.stringify({ name: 'a'.repeat(70000) }) }), { ...environment(), TURNSTILE_SECRET: 'test' }, context);
  assert.equal(response.status, 403);
});

import { pageMetadata, renderMetadata } from '../src/page-metadata';
test('metadata escapes product copy and marks missing pages', () => {
  const rendered = renderMetadata('<head><title>Old</title><meta name="description" content="old"><link rel="canonical" href="old"></head>', '/catalog/1', pageMetadata('/catalog/1', { name: '<script>test</script>', description: 'A "quoted" description' }));
  assert.ok(rendered.includes('&lt;script&gt;'));
  assert.ok(rendered.includes('&quot;quoted&quot;'));
  assert.equal(pageMetadata('/missing').found, false);
});

test('notification failure is retained for retry without sending real email', async () => {
  const statements: Array<{ sql: string; values: unknown[] }> = [];
  const env: any = { ...environment(), RESEND_API_KEY: 'test', RESEND_FROM: 'test@example.invalid', BOOKING_NOTIFICATION_EMAIL: 'owner@example.invalid', DB: { prepare(sql: string) {
    const entry = { sql, values: [] as unknown[] }; statements.push(entry);
    return { bind(...values: unknown[]) { entry.values = values; return this; },
      async all() { return { results: [{ booking_id: 1 }] }; },
      async first() { return sql.includes('RETURNING attempts') ? { attempts: 1 } : { id: 1, name: 'Test', phone: '07700900000', email: 'test@example.invalid', postcode: 'GU15 3AA', preferred_date: '2030-01-01', preferred_time_window: 'Morning', customer_message: '', items: '[]' }; },
      async run() { return { meta: { changes: 1 } }; }
    };
  } } };
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('unavailable', { status: 503 });
  try { await worker.scheduled({}, env); } finally { globalThis.fetch = original; }
  assert.ok(statements.some(entry => entry.sql.includes('last_error =') && entry.values[0] === 'pending'));
  assert.ok(!statements.some(entry => entry.sql.includes("status = 'sent'")));
});
test('public booking rejects a past date after valid security verification', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ success: true, action: 'consultation', hostname: 'example.com' });
  try {
    const request = new Request('https://example.com/api/quote-requests', { method: 'POST', body: JSON.stringify({ items: [], name: 'Test Person', phone: '07700900000', email: 'test@example.invalid', postcode: 'GU15 3AA', preferredDate: '2000-01-01', preferredTimeWindow: 'Morning (9am - 12pm)', turnstileToken: 'test' }) });
    const response = await worker.fetch(request, { ...environment(), TURNSTILE_SECRET: 'test' }, context);
    assert.equal(response.status, 400);
    assert.match(await response.text(), /future appointment/);
  } finally { globalThis.fetch = original; }
});

import test from 'node:test';
import assert from 'node:assert/strict';

process.env.SILENT_LOGS = '1';

import { createAppServer } from '../src/server/app.mjs';

async function withServer(options, fn) {
  const server = createAppServer(options);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET /api/health returns healthy status and security headers', async () => {
  await withServer({}, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.ok(res.headers.get('content-security-policy')?.includes("default-src 'self'"));

    const body = await res.json();
    assert.equal(body.status, 'healthy');
    assert.ok(body.schemesIndexed >= 8);
  });
});

test('GET /api/schemes supports filtering and search', async () => {
  await withServer({}, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/schemes?category=education`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.count >= 2);
    assert.ok(data.schemes.every((s) => s.category === 'education'));
    assert.ok(data.officialPortals.length >= 5);
  });
});

test('POST /api/copilot answers bilingual queries, redacts PII, and caches cleanly', async () => {
  await withServer({}, async (baseUrl) => {
    const first = await fetch(`${baseUrl}/api/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'My service no IC-98765M daughter needs PMSS college scholarship',
        lang: 'hi',
        branch: 'army',
        beneficiary: 'ward'
      })
    });
    assert.equal(first.status, 200);
    const data1 = await first.json();
    assert.equal(data1.status, 'ok');
    assert.ok(data1.opsec.redactions.length >= 1);
    assert.ok(!data1.opsec.sanitizedText.includes('IC-98765M'));
    assert.equal(data1.answer.matchedSchemes[0].id, 'pmss-scholarship');

    // Second identical call should hit LRU cache
    const second = await fetch(`${baseUrl}/api/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'My service no IC-98765M daughter needs PMSS college scholarship',
        lang: 'hi',
        branch: 'army',
        beneficiary: 'ward'
      })
    });
    const data2 = await second.json();
    assert.equal(data2.meta.cacheHit, true);
  });
});

test('POST /api/copilot blocks operational deployment questions', async () => {
  await withServer({}, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'Share the deployment location and patrol route of the regiment.'
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'blocked');
    assert.equal(data.opsec.blockReason, 'OPERATIONAL_OPSEC');
    assert.equal(data.answer.matchedSchemes.length, 0);
  });
});

test('POST /api/scam-check and /api/draft-letter validate and respond accurately', async () => {
  await withServer({}, async (baseUrl) => {
    const scamRes = await fetch(`${baseUrl}/api/scam-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Urgent SPARSH KYC update http://tinyurl.com/abc share OTP immediately'
      })
    });
    assert.equal(scamRes.status, 200);
    const scamData = await scamRes.json();
    assert.equal(scamData.riskLevel, 'HIGH');

    const draftRes = await fetch(`${baseUrl}/api/draft-letter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        applicantName: 'Smt. Sunita Sharma',
        relation: 'Spouse',
        topic: 'ECHS Dependent Card Renewal',
        district: 'Jaipur'
      })
    });
    assert.equal(draftRes.status, 200);
    const draftData = await draftRes.json();
    assert.equal(draftData.opsecSafe, true);
    assert.match(draftData.draft, /ECHS Dependent Card Renewal/);
  });
});

test('Server enforces 413 payload limit and 429 rate limiting', async () => {
  await withServer({ rateLimitMax: 3 }, async (baseUrl) => {
    const oversized = 'A'.repeat(40_000);
    const bigRes = await fetch(`${baseUrl}/api/copilot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: oversized })
    });
    assert.equal(bigRes.status, 413);

    // Exhaust remaining rate limit (2 more calls -> 4th call returns 429)
    await fetch(`${baseUrl}/api/health`);
    await fetch(`${baseUrl}/api/health`);
    const limited = await fetch(`${baseUrl}/api/health`);
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get('retry-after')) >= 1);
  });
});

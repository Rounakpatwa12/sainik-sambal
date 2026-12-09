import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

import { PUBLIC_DIR } from '../src/config/constants.mjs';
import { answerWelfareQuery } from '../src/ai/welfareCopilot.mjs';

test('Frontend enforces XSS-safe DOM rendering (zero innerHTML / eval / inline scripts)', async () => {
  const html = await fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const appJs = await fs.readFile(path.join(PUBLIC_DIR, 'app.js'), 'utf8');

  assert.ok(
    !/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?\S[\s\S]*?<\/script>/i.test(html),
    'No inline executable scripts allowed'
  );
  assert.ok(!/\bonclick\s*=|\bonload\s*=/i.test(html), 'No inline event handlers allowed');
  assert.ok(!/\.innerHTML\s*=/.test(appJs), 'Zero innerHTML assignments allowed in app.js');
  assert.ok(!/\beval\s*\(/.test(appJs), 'Zero eval() allowed in app.js');
});

test('Frontend HTML includes essential WCAG 2.1 accessibility landmarks and ARIA roles', async () => {
  const html = await fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8');

  assert.match(html, /<html lang="en">/);
  assert.match(html, /class="skip-link" href="#main-content"/);
  assert.match(html, /role="banner"/);
  assert.match(html, /role="tablist"/);
  assert.match(html, /role="tabpanel"/);
  assert.match(html, /role="contentinfo"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /id="btn-contrast"/);
  assert.match(html, /id="btn-font"/);
});

test('Efficiency: Local Grounded Copilot resolves queries well under 25ms median', async () => {
  const latencies = [];
  for (let i = 0; i < 20; i += 1) {
    const res = await answerWelfareQuery({
      query: `ECHS medical referral and SPARSH pension help query ${i}`,
      lang: 'en'
    });
    latencies.push(res.meta.latencyMs);
  }
  latencies.sort((a, b) => a - b);
  const median = latencies[Math.floor(latencies.length / 2)];
  assert.ok(median < 25, `Expected median latency < 25ms, got ${median}ms`);
});

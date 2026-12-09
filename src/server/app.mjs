/**
 * SAINIK SAMBAL HTTP Server Factory.
 * Applies strict security headers, rate limiting, bounded JSON parsing,
 * path-traversal-safe static serving, and clean API routing.
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  MIME_TYPES,
  PUBLIC_DIR,
  SECURITY_HEADERS,
  SERVER_CONFIG
} from '../config/constants.mjs';
import { OFFICIAL_PORTALS, WELFARE_SCHEMES } from '../data/welfareKnowledgeBase.mjs';
import { answerWelfareQuery, copilotCache } from '../ai/welfareCopilot.mjs';
import { analyzeScamRisk } from '../ai/scamShield.mjs';
import { assessSupportTriage, generateFormalDraft } from '../ai/supportTriage.mjs';
import { welfareRetriever } from '../ai/retriever.mjs';
import { inspectAndSanitizeInput } from '../security/opsecGuard.mjs';
import { SlidingWindowRateLimiter } from '../security/rateLimiter.mjs';
import {
  normalizeBranch,
  normalizeLanguage,
  resolveSafeStaticPath,
  safeParseJson,
  validateString
} from '../security/validator.mjs';
import { logEvent } from '../utils/logger.mjs';

/**
 * Send a JSON response with security headers.
 * @param {http.ServerResponse} res
 * @param {number} statusCode
 * @param {unknown} payload
 * @param {Record<string, string>} [extraHeaders]
 */
function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

/**
 * Read a bounded request body safely.
 * @param {http.IncomingMessage} req
 * @param {number} maxBytes
 * @returns {Promise<string>}
 */
function readBoundedBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const contentLength = Number.parseInt(String(req.headers['content-length'] || ''), 10);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      req.resume();
      const err = new Error('Payload exceeds maximum allowed size.');
      err.statusCode = 413;
      reject(err);
      return;
    }

    let totalBytes = 0;
    const chunks = [];
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) {
        return;
      }
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        aborted = true;
        req.pause();
        const err = new Error('Payload exceeds maximum allowed size.');
        err.statusCode = 413;
        reject(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (!aborted) {
        resolve(Buffer.concat(chunks).toString('utf8'));
      }
    });

    req.on('error', (err) => {
      if (!aborted) {
        reject(err);
      }
    });
  });
}

/**
 * Serve static files securely from PUBLIC_DIR with ETag support.
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 * @param {string} urlPath
 */
async function serveStatic(req, res, urlPath) {
  const targetPath = resolveSafeStaticPath(PUBLIC_DIR, urlPath);
  if (!targetPath) {
    sendJson(res, 403, { error: 'Forbidden path.' });
    return;
  }

  try {
    const stat = await fs.stat(targetPath);
    if (!stat.isFile()) {
      sendJson(res, 404, { error: 'Resource not found.' });
      return;
    }

    const content = await fs.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || 'application/octet-stream';
    const etag = `"${crypto.createHash('sha1').update(content).digest('hex').slice(0, 16)}"`;

    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, { ...SECURITY_HEADERS, ETag: etag });
      res.end();
      return;
    }

    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': mimeType,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
      ETag: etag
    });
    res.end(content);
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      sendJson(res, 404, { error: 'Not found.' });
      return;
    }
    logEvent('error', 'static_serve_error', { code: err?.code || 'UNKNOWN' });
    sendJson(res, 500, { error: 'Internal server error.' });
  }
}

/**
 * Create an isolated server instance (easy to test on ephemeral port 0).
 * @param {{ rateLimitMax?: number }} [options]
 */
export function createAppServer(options = {}) {
  const rateLimiter = new SlidingWindowRateLimiter(
    SERVER_CONFIG.rateLimitWindowMs,
    options.rateLimitMax ?? SERVER_CONFIG.rateLimitMaxRequests
  );
  const startedAtMs = Date.now();

  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = reqUrl.pathname;
    const method = req.method || 'GET';

    // Rate limit API endpoints
    if (pathname.startsWith('/api/')) {
      const clientIp = req.socket?.remoteAddress || 'unknown';
      const limitCheck = rateLimiter.consume(clientIp);
      if (!limitCheck.allowed) {
        sendJson(
          res,
          429,
          { error: 'Too many requests. Please slow down.' },
          { 'Retry-After': String(limitCheck.retryAfterSeconds) }
        );
        return;
      }
    }

    try {
      if (method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, {
          status: 'healthy',
          service: 'sainik-sambal',
          uptimeSeconds: Math.floor((Date.now() - startedAtMs) / 1000),
          schemesIndexed: WELFARE_SCHEMES.length,
          portalsListed: OFFICIAL_PORTALS.length,
          geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
          cache: copilotCache.getStats()
        });
        return;
      }

      if (method === 'GET' && pathname === '/api/schemes') {
        const category = reqUrl.searchParams.get('category') || 'all';
        const branch = reqUrl.searchParams.get('branch') || 'all';
        const beneficiary = reqUrl.searchParams.get('beneficiary') || 'all';
        const q = (reqUrl.searchParams.get('q') || '').trim().slice(0, 200);

        let items;
        if (q.length > 0) {
          const guard = inspectAndSanitizeInput(q);
          if (guard.blocked) {
            sendJson(res, 400, { error: guard.message, blockReason: guard.blockReason });
            return;
          }
          items = welfareRetriever
            .search(guard.sanitizedText, { category, branch, beneficiary, limit: WELFARE_SCHEMES.length })
            .map((r) => ({ ...r.scheme, relevanceScore: r.score }));
        } else {
          items = WELFARE_SCHEMES.filter((scheme) => {
            if (category !== 'all' && scheme.category !== category) return false;
            if (branch !== 'all' && !scheme.branches.includes(branch)) return false;
            if (beneficiary !== 'all' && !scheme.beneficiaryTypes.includes(beneficiary)) return false;
            return true;
          });
        }

        sendJson(res, 200, {
          count: items.length,
          schemes: items,
          officialPortals: OFFICIAL_PORTALS
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/copilot') {
        const rawBody = await readBoundedBody(req, SERVER_CONFIG.maxBodyBytes);
        const parsed = safeParseJson(rawBody);
        if (!parsed.ok) {
          sendJson(res, 400, { error: parsed.error });
          return;
        }

        const qCheck = validateString(parsed.data.query, { field: 'query', min: 2, max: 1500 });
        if (!qCheck.ok) {
          sendJson(res, 400, { error: qCheck.error });
          return;
        }

        const lang = normalizeLanguage(parsed.data.lang);
        const branch = parsed.data.branch === 'all' ? 'all' : normalizeBranch(parsed.data.branch);
        const beneficiary = typeof parsed.data.beneficiary === 'string' ? parsed.data.beneficiary.slice(0, 32) : 'all';
        const category = typeof parsed.data.category === 'string' ? parsed.data.category.slice(0, 32) : 'all';

        const headerKey = typeof req.headers['x-gemini-api-key'] === 'string' ? req.headers['x-gemini-api-key'].slice(0, 256) : undefined;

        const [copilotResult, triage] = await Promise.all([
          answerWelfareQuery({
            query: qCheck.value,
            lang,
            branch,
            beneficiary,
            category,
            apiKey: headerKey
          }),
          Promise.resolve(assessSupportTriage(qCheck.value))
        ]);

        logEvent('info', 'copilot_served', {
          status: copilotResult.status,
          lang,
          redactionCount: copilotResult.opsec.redactions.length,
          cacheHit: copilotResult.meta.cacheHit,
          latencyMs: copilotResult.meta.latencyMs
        });

        sendJson(res, 200, { ...copilotResult, triage });
        return;
      }

      if (method === 'POST' && pathname === '/api/scam-check') {
        const rawBody = await readBoundedBody(req, SERVER_CONFIG.maxBodyBytes);
        const parsed = safeParseJson(rawBody);
        if (!parsed.ok) {
          sendJson(res, 400, { error: parsed.error });
          return;
        }

        const msgCheck = validateString(parsed.data.message, { field: 'message', min: 4, max: 2000 });
        if (!msgCheck.ok) {
          sendJson(res, 400, { error: msgCheck.error });
          return;
        }

        const opsec = inspectAndSanitizeInput(msgCheck.value);
        // Analyze original text structurally for URLs/patterns, but return only sanitized preview
        const analysis = analyzeScamRisk(msgCheck.value);
        sendJson(res, 200, {
          ...analysis,
          sanitizedPreview: opsec.blocked ? '[Blocked content]' : opsec.sanitizedText,
          redactionsApplied: opsec.redactions.length
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/draft-letter') {
        const rawBody = await readBoundedBody(req, SERVER_CONFIG.maxBodyBytes);
        const parsed = safeParseJson(rawBody);
        if (!parsed.ok) {
          sendJson(res, 400, { error: parsed.error });
          return;
        }

        const nameCheck = validateString(parsed.data.applicantName, { field: 'applicantName', min: 2, max: 120, required: false });
        const relationCheck = validateString(parsed.data.relation, { field: 'relation', min: 2, max: 80, required: false });
        const topicCheck = validateString(parsed.data.topic, { field: 'topic', min: 3, max: 200, required: true });
        const districtCheck = validateString(parsed.data.district, { field: 'district', min: 2, max: 100, required: false });

        for (const check of [nameCheck, relationCheck, topicCheck, districtCheck]) {
          if (!check.ok) {
            sendJson(res, 400, { error: check.error });
            return;
          }
        }

        const topicGuard = inspectAndSanitizeInput(topicCheck.value);
        if (topicGuard.blocked) {
          sendJson(res, 400, { error: topicGuard.message });
          return;
        }

        const draft = generateFormalDraft({
          applicantName: nameCheck.value,
          relation: relationCheck.value,
          topic: topicGuard.sanitizedText,
          district: districtCheck.value
        });

        sendJson(res, 200, { draft, opsecSafe: true });
        return;
      }

      if (method === 'GET') {
        await serveStatic(req, res, pathname);
        return;
      }

      sendJson(res, 405, { error: 'Method not allowed.' });
    } catch (err) {
      if (err && err.statusCode === 413) {
        sendJson(res, 413, { error: 'Request payload too large.' }, { Connection: 'close' });
        return;
      }
      logEvent('error', 'request_handler_error', { message: err?.message || 'Unexpected error' });
      sendJson(res, 500, { error: 'Internal server error.' });
    }
  });

  server.requestTimeout = SERVER_CONFIG.requestTimeoutMs;
  return server;
}

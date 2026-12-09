/**
 * Centralized application configuration and security/efficiency bounds.
 * All defaults are safe for zero-config local execution and can be overridden via env vars.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '../..');
export const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

export const SERVER_CONFIG = Object.freeze({
  host: process.env.HOST || (process.env.PORT || process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1'),
  port: Number.parseInt(process.env.PORT || '3000', 10),
  maxBodyBytes: 32 * 1024, // 32 KB strict cap prevents payload flooding & ReDoS
  requestTimeoutMs: 10_000,
  rateLimitWindowMs: 60_000,
  rateLimitMaxRequests: Number.parseInt(process.env.RATE_LIMIT_MAX || '120', 10),
  cacheMaxEntries: 256,
  cacheTtlMs: 5 * 60 * 1000, // 5 minutes
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  geminiTimeoutMs: 8_000
});

export const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'"
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin'
});

export const SUPPORTED_LANGUAGES = Object.freeze(['en', 'hi']);

export const SERVICE_BRANCHES = Object.freeze([
  'army',
  'navy',
  'airforce',
  'paramilitary',
  'veteran',
  'veer_nari'
]);

export const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
});

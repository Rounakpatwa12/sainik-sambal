/**
 * Strict input validation, path containment, and prototype-pollution-safe JSON parsing.
 */

import path from 'node:path';
import { SERVICE_BRANCHES, SUPPORTED_LANGUAGES } from '../config/constants.mjs';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Safely parse JSON while stripping prototype pollution keys.
 * @param {string} rawBody
 * @returns {{ ok: true, data: Record<string, unknown> } | { ok: false, error: string }}
 */
export function safeParseJson(rawBody) {
  try {
    const parsed = JSON.parse(rawBody, (key, value) => {
      if (DANGEROUS_KEYS.has(key)) {
        return undefined;
      }
      return value;
    });
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Request payload must be a JSON object.' };
    }
    return { ok: true, data: parsed };
  } catch {
    return { ok: false, error: 'Malformed JSON body.' };
  }
}

/**
 * Validate a bounded string field.
 * @param {unknown} value
 * @param {{ field: string, min?: number, max?: number, required?: boolean }} opts
 * @returns {{ ok: true, value: string } | { ok: false, error: string }}
 */
export function validateString(value, { field, min = 1, max = 2000, required = true }) {
  if (value === undefined || value === null || value === '') {
    if (!required) {
      return { ok: true, value: '' };
    }
    return { ok: false, error: `${field} is required.` };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: `${field} must be a string.` };
  }
  const trimmed = value.trim();
  if (required && trimmed.length < min) {
    return { ok: false, error: `${field} must be at least ${min} characters.` };
  }
  if (trimmed.length > max) {
    return { ok: false, error: `${field} must not exceed ${max} characters.` };
  }
  return { ok: true, value: trimmed };
}

/**
 * Validate enum values with safe fallback when optional.
 * @param {unknown} value
 * @param {readonly string[]} allowed
 * @param {string} fallback
 * @returns {string}
 */
export function normalizeEnum(value, allowed, fallback) {
  if (typeof value === 'string' && allowed.includes(value)) {
    return value;
  }
  return fallback;
}

export function normalizeLanguage(lang) {
  return normalizeEnum(lang, SUPPORTED_LANGUAGES, 'en');
}

export function normalizeBranch(branch) {
  return normalizeEnum(branch, SERVICE_BRANCHES, 'army');
}

/**
 * Resolve a URL pathname safely within a root directory (prevents path traversal).
 * @param {string} rootDir
 * @param {string} urlPath
 * @returns {string | null}
 */
export function resolveSafeStaticPath(rootDir, urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) {
    return null;
  }
  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const resolvedRoot = path.resolve(rootDir);
  const candidate = path.resolve(resolvedRoot, relative);
  if (candidate !== resolvedRoot && !candidate.startsWith(resolvedRoot + path.sep)) {
    return null;
  }
  return candidate;
}

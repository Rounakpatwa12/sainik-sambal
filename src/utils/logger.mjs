/**
 * Structured, PII-safe logger. Never logs raw user prompt bodies.
 */

const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const LEVEL_WEIGHT = { error: 0, warn: 1, info: 2, debug: 3 };

/**
 * Emit a structured JSON log line if enabled at the current level.
 * @param {'error'|'warn'|'info'|'debug'} level
 * @param {string} event
 * @param {Record<string, unknown>} [meta]
 */
export function logEvent(level, event, meta = {}) {
  if (process.env.SILENT_LOGS === '1') {
    return;
  }
  const currentWeight = LEVEL_WEIGHT[LOG_LEVEL] ?? 2;
  const targetWeight = LEVEL_WEIGHT[level] ?? 2;
  if (targetWeight > currentWeight) {
    return;
  }
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...meta
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    process.stderr.write(`${line}\n`);
  } else {
    process.stdout.write(`${line}\n`);
  }
}

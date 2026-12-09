/**
 * Memory-bounded sliding-window rate limiter per client IP.
 */
export class SlidingWindowRateLimiter {
  /**
   * @param {number} windowMs
   * @param {number} maxRequests
   * @param {number} maxTrackedClients
   */
  constructor(windowMs = 60_000, maxRequests = 120, maxTrackedClients = 2048) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.maxTrackedClients = maxTrackedClients;
    /** @type {Map<string, number[]>} */
    this.buckets = new Map();
  }

  /**
   * Check and record a request from a client key.
   * @param {string} clientKey
   * @returns {{ allowed: boolean, remaining: number, retryAfterSeconds: number }}
   */
  consume(clientKey) {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const existing = this.buckets.get(clientKey) || [];
    const recent = existing.filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      this.buckets.set(clientKey, recent);
      const oldest = recent[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds
      };
    }

    recent.push(now);
    if (!this.buckets.has(clientKey) && this.buckets.size >= this.maxTrackedClients) {
      const oldestClient = this.buckets.keys().next().value;
      if (oldestClient !== undefined) {
        this.buckets.delete(oldestClient);
      }
    }
    this.buckets.set(clientKey, recent);
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - recent.length),
      retryAfterSeconds: 0
    };
  }
}

interface AttemptBucket {
  failedTimestamps: number[];
  lockedUntil?: number;
}

/**
 * In-memory sliding-window lockout for failed order verification lookups.
 * Prevents brute-force enumeration of order numbers per Website & CRM Connection Plan.
 */
export class OrderLookupRateLimiter {
  private buckets = new Map<string, AttemptBucket>();

  private prune(bucket: AttemptBucket, now: number, windowMs: number): void {
    bucket.failedTimestamps = bucket.failedTimestamps.filter((ts) => now - ts < windowMs);
    if (bucket.lockedUntil && now >= bucket.lockedUntil) {
      bucket.lockedUntil = undefined;
    }
  }

  checkBlocked(key: string, windowMinutes: number): { blocked: boolean; retryAfterSeconds: number } {
    const now = Date.now();
    const windowMs = windowMinutes * 60 * 1000;
    const bucket = this.buckets.get(key);
    if (!bucket) return { blocked: false, retryAfterSeconds: 0 };

    this.prune(bucket, now, windowMs);

    if (bucket.lockedUntil && now < bucket.lockedUntil) {
      return {
        blocked: true,
        retryAfterSeconds: Math.max(1, Math.ceil((bucket.lockedUntil - now) / 1000)),
      };
    }

    return { blocked: false, retryAfterSeconds: 0 };
  }

  recordFailure(
    key: string,
    maxAttempts: number,
    windowMinutes: number,
  ): { locked: boolean; remainingAttempts: number; retryAfterSeconds: number } {
    const now = Date.now();
    const windowMs = windowMinutes * 60 * 1000;
    const bucket = this.buckets.get(key) || { failedTimestamps: [] };
    this.prune(bucket, now, windowMs);

    bucket.failedTimestamps.push(now);

    if (bucket.failedTimestamps.length >= maxAttempts) {
      bucket.lockedUntil = now + windowMs;
      this.buckets.set(key, bucket);
      return {
        locked: true,
        remainingAttempts: 0,
        retryAfterSeconds: Math.ceil(windowMs / 1000),
      };
    }

    this.buckets.set(key, bucket);
    return {
      locked: false,
      remainingAttempts: Math.max(0, maxAttempts - bucket.failedTimestamps.length),
      retryAfterSeconds: 0,
    };
  }

  clearSuccess(key: string): void {
    this.buckets.delete(key);
  }
}

export const orderRateLimiter = new OrderLookupRateLimiter();

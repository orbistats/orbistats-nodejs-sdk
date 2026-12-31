export const DEFAULT_RETRY = Object.freeze({
  maxAttempts: 1,
  baseDelayMs: 200,
  maxDelayMs: 2_000,
  jitter: 0.2,
  retryableStatuses: [429, 500, 502, 503, 504]
});

export function retryDelay(attempt, config, random = Math.random) {
  const exponential = Math.min(config.maxDelayMs, config.baseDelayMs * (2 ** (attempt - 1)));
  const spread = exponential * config.jitter;
  return Math.max(0, Math.round(exponential - spread + random() * spread * 2));
}

export async function withRetry(operation, {
  config = DEFAULT_RETRY,
  shouldRetry = () => true,
  sleep = ms => new Promise(resolve => setTimeout(resolve, ms)),
  random = Math.random
} = {}) {
  let lastError;
  for (let attempt = 1; attempt <= config.maxAttempts; attempt += 1) {
    try {
      const result = await operation(attempt);
      if (attempt < config.maxAttempts && shouldRetry(null, result, attempt)) {
        await sleep(retryDelay(attempt, config, random));
        continue;
      }
      return result;
    } catch (error) {
      lastError = error;
      if (attempt >= config.maxAttempts || !shouldRetry(error, null, attempt)) throw error;
      await sleep(retryDelay(attempt, config, random));
    }
  }
  throw lastError;
}

import {
  OrbistatsConfigurationError, OrbistatsHttpError, OrbistatsNetworkError,
  OrbistatsResponseError, OrbistatsTimeoutError
} from './errors.js';
import { DEFAULT_RETRY, withRetry } from './retry.js';

const METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD']);

function normalizeBaseUrl(value) {
  if (!value) throw new OrbistatsConfigurationError('baseUrl is required.');
  let url;
  try { url = new URL(value); } catch (cause) {
    throw new OrbistatsConfigurationError('baseUrl must be a valid absolute URL.', { cause });
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new OrbistatsConfigurationError('baseUrl must use HTTP or HTTPS.');
  }
  return url;
}

function parseRetryConfig(input = {}) {
  const config = { ...DEFAULT_RETRY, ...input };
  if (!Number.isInteger(config.maxAttempts) || config.maxAttempts < 1 || config.maxAttempts > 10) {
    throw new OrbistatsConfigurationError('retry.maxAttempts must be an integer from 1 to 10.');
  }
  for (const key of ['baseDelayMs', 'maxDelayMs']) {
    if (!Number.isFinite(config[key]) || config[key] < 0) {
      throw new OrbistatsConfigurationError(`retry.${key} must be a non-negative number.`);
    }
  }
  if (!Number.isFinite(config.jitter) || config.jitter < 0 || config.jitter > 1) {
    throw new OrbistatsConfigurationError('retry.jitter must be between 0 and 1.');
  }
  return config;
}

async function readBody(response) {
  if (response.status === 204 || response.status === 205 || response.status === 304) return null;
  const text = await response.text();
  if (!text) return null;
  const contentType = response.headers?.get?.('content-type') ?? '';
  if (contentType.toLowerCase().includes('json')) {
    try { return JSON.parse(text); } catch (cause) {
      throw new OrbistatsResponseError('Response declared JSON but could not be parsed.', {
        status: response.status, contentType, body: text.slice(0, 2048), cause
      });
    }
  }
  return text;
}

export class OrbistatsClient {
  constructor({
    baseUrl, auth, headers = {}, timeoutMs = 10_000, fetchImpl = globalThis.fetch,
    retry = {}, onRequest, onResponse, onError
  } = {}) {
    this.baseUrl = normalizeBaseUrl(baseUrl);
    if (typeof fetchImpl !== 'function') throw new OrbistatsConfigurationError('A Fetch-compatible implementation is required.');
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new OrbistatsConfigurationError('timeoutMs must be positive.');
    if (auth && (!auth.headerName || typeof auth.value !== 'string' || !auth.value)) {
      throw new OrbistatsConfigurationError('auth requires a headerName and non-empty string value.');
    }
    this.auth = auth;
    this.headers = { ...headers };
    this.timeoutMs = timeoutMs;
    this.fetchImpl = fetchImpl;
    this.retry = parseRetryConfig(retry);
    this.onRequest = onRequest;
    this.onResponse = onResponse;
    this.onError = onError;
  }

  async request({
    method = 'GET', path, query, headers = {}, body, signal,
    retryUnsafeMethods = false
  } = {}) {
    const verb = String(method).toUpperCase();
    if (!METHODS.has(verb)) throw new OrbistatsConfigurationError(`Unsupported HTTP method: ${verb}`);
    if (typeof path !== 'string' || !path.trim()) throw new OrbistatsConfigurationError('path is required.');
    const url = new URL(path, this.baseUrl);
    if (url.origin !== this.baseUrl.origin) throw new OrbistatsConfigurationError('Request path must remain on the configured baseUrl origin.');
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
      }
    }
    const requestHeaders = new Headers({ accept: 'application/json', ...this.headers, ...headers });
    if (this.auth) requestHeaders.set(this.auth.headerName, this.auth.value);
    let requestBody;
    if (body !== undefined) {
      requestBody = typeof body === 'string' || body instanceof Uint8Array ? body : JSON.stringify(body);
      if (!(body instanceof Uint8Array) && !requestHeaders.has('content-type')) {
        requestHeaders.set('content-type', 'application/json');
      }
    }

    const retryAllowed = verb === 'GET' || verb === 'HEAD' || retryUnsafeMethods;
    const retryConfig = retryAllowed ? this.retry : { ...this.retry, maxAttempts: 1 };

    return withRetry(async attempt => {
      const startedAt = Date.now();
      this.onRequest?.({ method: verb, url: url.toString(), attempt });
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(new Error('Request timeout')), this.timeoutMs);
      const abortFromCaller = () => controller.abort(signal.reason);
      if (signal?.aborted) abortFromCaller();
      else signal?.addEventListener('abort', abortFromCaller, { once: true });
      try {
        let response;
        try {
          response = await this.fetchImpl(url, {
            method: verb, headers: requestHeaders, body: requestBody,
            signal: controller.signal
          });
        } catch (cause) {
          if (controller.signal.aborted) {
            if (signal?.aborted) throw new OrbistatsNetworkError('Request was aborted by caller.', { cause });
            throw new OrbistatsTimeoutError(`Request exceeded ${this.timeoutMs}ms.`, { cause });
          }
          throw new OrbistatsNetworkError('Network request failed.', { cause });
        }
        const data = await readBody(response);
        const meta = {
          status: response.status, headers: response.headers,
          url: url.toString(), durationMs: Date.now() - startedAt, attempt
        };
        if (!response.ok) {
          throw new OrbistatsHttpError(`Orbistats request failed with HTTP ${response.status}.`, {
            status: response.status, headers: response.headers, body: data, url: url.toString()
          });
        }
        this.onResponse?.(meta);
        return { data, ...meta };
      } catch (error) {
        this.onError?.({ method: verb, url: url.toString(), attempt, error });
        throw error;
      } finally {
        clearTimeout(timeout);
        signal?.removeEventListener('abort', abortFromCaller);
      }
    }, {
      config: retryConfig,
      shouldRetry: (error, result) => {
        if (error instanceof OrbistatsHttpError) return this.retry.retryableStatuses.includes(error.status);
        if (error instanceof OrbistatsNetworkError || error instanceof OrbistatsTimeoutError) return true;
        return false;
      }
    });
  }
}

import type { InternalAxiosRequestConfig } from 'axios';

function createRequestId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function handleRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  config.headers.set('Accept', 'application/json');
  if (!config.headers.has('X-Request-Id')) {
    config.headers.set('X-Request-Id', createRequestId());
  }
  return config;
}

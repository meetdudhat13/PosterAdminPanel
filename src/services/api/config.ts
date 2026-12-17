const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;

function normalizeApiBaseUrl(value: string | undefined): string {
  const baseUrl = value?.trim().replace(/\/+$/, '') ?? '';
  if (!baseUrl) return '/api/v1';
  if (/\/api\/v1$/i.test(baseUrl)) return baseUrl;
  if (/\/api$/i.test(baseUrl)) return `${baseUrl}/v1`;
  return `${baseUrl}/api/v1`;
}

export const API_BASE_URL = normalizeApiBaseUrl(configuredBaseUrl);

import type { AxiosError, AxiosResponse } from 'axios';

interface ApiErrorResponse {
  message?: unknown;
  error?: unknown;
}

const STATUS_MESSAGES: Record<number, string> = {
  401: 'Authentication is required for this request.',
  403: 'You are not allowed to perform this request.',
  404: 'The requested resource was not found.',
  500: 'The server could not complete this request.',
};

export function handleResponse<T>(response: AxiosResponse<T>): AxiosResponse<T> {
  return response;
}

export function handleResponseError(error: AxiosError<ApiErrorResponse>): Promise<never> {
  if (error.code === 'ERR_CANCELED') return Promise.reject(error);

  const responseMessage = error.response?.data?.message ?? error.response?.data?.error;
  if (typeof responseMessage === 'string') {
    error.message = responseMessage;
  } else if (error.response) {
    error.message = STATUS_MESSAGES[error.response.status] ?? error.message;
  } else if (!error.response) {
    error.message = 'The server could not be reached. Check your connection and try again.';
  }

  return Promise.reject(error);
}

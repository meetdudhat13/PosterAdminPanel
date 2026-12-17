import axios from 'axios';
import { API_BASE_URL } from '../config';
import { handleRequest } from '../interceptors/request.interceptor';
import { handleResponse, handleResponseError } from '../interceptors/response.interceptor';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
});

apiClient.interceptors.request.use(handleRequest);
apiClient.interceptors.response.use(handleResponse, handleResponseError);

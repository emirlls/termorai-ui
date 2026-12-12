import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { tokenManager } from '@/shared/auth/tokenManager';
import { env } from '@/shared/config/env';
import { currentLanguage } from '@/shared/i18n';
import { toApiError } from './errors';

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

/**
 * HTTP client for the Termorai / ABP REST API.
 * - attaches the bearer token (refreshing it first when it is about to expire) and Accept-Language,
 * - retries once with a refreshed token on 401,
 * - selects the workspace (ABP tenant) of workspace requests through the `__tenant` header,
 * - turns every failure into an ApiError carrying ABP's localized message.
 */
export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30_000,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

http.interceptors.request.use(async (config) => {
  const token = await tokenManager.getValidAccessToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  config.headers.set('Accept-Language', currentLanguage());
  return config;
});

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    const config = error.config as RetriableRequestConfig | undefined;
    const sentToken = config?.headers
      .get('Authorization')
      ?.toString()
      .replace(/^Bearer /, '');

    if (config && !config._retried && tokenManager.hasRefreshToken()) {
      config._retried = true;
      try {
        const token = await tokenManager.refresh(sentToken);
        config.headers.set('Authorization', `Bearer ${token}`);
        return http.request(config);
      } catch {
        // fall through: the session is over
      }
    }

    if (sentToken) {
      tokenManager.expireSession();
    }
  }

  throw toApiError(error);
});

/**
 * ABP's tenant resolver reads the workspace from this header. It only selects the context: the API still checks an
 * active membership of that workspace before it serves anything.
 */
export const TENANT_HEADER = '__tenant';

export interface RequestOptions {
  /** Workspace (tenant) of the request; account and platform requests leave it out. */
  tenantId?: string | null;
  params?: object;
}

const toConfig = ({ tenantId, params }: RequestOptions = {}): AxiosRequestConfig => ({
  params,
  headers: tenantId ? { [TENANT_HEADER]: tenantId } : undefined,
});

/**
 * Configuration of a file download. It must accept any media type: asked for "application/json", ASP.NET Core picks the
 * JSON formatter and returns the file's name, type and size instead of its bytes, which saves as a broken file.
 */
export const downloadConfig = (options?: RequestOptions): AxiosRequestConfig => {
  const config = toConfig(options);
  return { ...config, responseType: 'blob', headers: { ...config.headers, Accept: '*/*' } };
};

/** Unwraps the response body. */
export const api = {
  get: async <T>(url: string, options?: RequestOptions) => (await http.get<T>(url, toConfig(options))).data,
  post: async <T>(url: string, body?: unknown, options?: RequestOptions) =>
    (await http.post<T>(url, body, toConfig(options))).data,
  put: async <T>(url: string, body?: unknown, options?: RequestOptions) =>
    (await http.put<T>(url, body, toConfig(options))).data,
  delete: async <T = void>(url: string, options?: RequestOptions) =>
    (await http.delete<T>(url, toConfig(options))).data,
  upload: async <T>(url: string, form: FormData, options?: RequestOptions) =>
    (await http.post<T>(url, form, { ...toConfig(options), timeout: 120_000 })).data,
  /** Files (contracts) come back as blobs so they can be saved without exposing the token in a URL. */
  download: async (url: string, options?: RequestOptions) =>
    (await http.get<Blob>(url, downloadConfig(options))).data,
};

/** Route prefix of the Termorai controllers (TermoraiRemoteServiceConsts.RoutePrefix). */
export const TERMORAI = '/api/termorai';

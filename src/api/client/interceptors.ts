import { isAxiosError, type InternalAxiosRequestConfig } from "axios";
import { clearToken, getToken } from "../session";
import { toApiError } from "./errors";

export const authRequestInterceptor = (
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig => {
  const token = getToken();
  if (token) config.headers.set("Authorization", "OAuth " + token);
  return config;
};

export const errorInterceptor = (error: unknown): Promise<never> =>
  Promise.reject(toApiError(error));

export const authErrorInterceptor = (error: unknown): Promise<never> => {
  if (isAxiosError(error) && error.response?.status === 401) clearToken();
  return errorInterceptor(error);
};

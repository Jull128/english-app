import axios from "axios";
import { YANDEX_DISK_API_URL } from "../../constants";
import {
  authErrorInterceptor,
  authRequestInterceptor,
  errorInterceptor,
} from "./interceptors";

/** API Яндекса: с токеном. */
export const api = axios.create({ baseURL: YANDEX_DISK_API_URL });

api.interceptors.request.use(authRequestInterceptor);
api.interceptors.response.use(undefined, authErrorInterceptor);

/** Временные ссылки на файлы: токен сюда не отправляем. */
export const fileApi = axios.create();

fileApi.interceptors.response.use(undefined, errorInterceptor);

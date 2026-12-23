/* Правовые константы.
   Тексты документов — в src/ui/legal.tsx.
   Ни React, ни JSX, ни обращений к сети здесь быть не должно. */

/* Версия документа. Меняйте при любой правке текста:
   страница показывает её как «Редакция …». */
export const LEGAL_VERSION = "1.0.0";

/* Дата последней редакции, ISO. Показывается рядом с версией. */
export const LEGAL_UPDATED = "2025-01-01";

/* Контакт для вопросов и отзыва согласия.
   Обязателен: без него страница не соответствует требованиям —
   человек должен иметь способ связаться с оператором. */
export const CONTACT_EMAIL = "your@email.com";

/* Оператор (кто отвечает за данные). Если проект личный и вы не хотите
   указывать ФИО и ИНН — оставьте пустым, тогда в документах печатается
   «владелец сервиса» и только почта. Для регистрации в РКН реквизиты
   понадобятся обязательно. */
export const OPERATOR_NAME = "";

/* Маршруты. Хеш, а не путь: GitHub Pages отдаёт 404 на /privacy,
   а #privacy работает без переписывания маршрутов на сервере. */
export const PRIVACY_HASH = "#privacy";
export const TERMS_HASH = "#terms";

export const LEGAL_ROUTES = ["privacy", "terms"] as const;
export type LegalRoute = (typeof LEGAL_ROUTES)[number];

export const LEGAL_META: Record<
  LegalRoute,
  { hash: string; title: string; short: string }
> = {
  privacy: {
    hash: PRIVACY_HASH,
    title: "Политика конфиденциальности",
    short: "политику",
  },
  terms: {
    hash: TERMS_HASH,
    title: "Пользовательское соглашение",
    short: "соглашение",
  },
};

/* "#privacy" → "privacy"; "#/terms/" → "terms"; всё остальное → null.
   Нужна и в App.tsx (роутинг), и в ui/legal.tsx (переключатель страниц). */
export function parseLegalRoute(hash: string): LegalRoute | null {
  const h = hash.replace(/^#\/?/, "").replace(/\/+$/, "");
  return (LEGAL_ROUTES as readonly string[]).includes(h)
    ? (h as LegalRoute)
    : null;
}

/* Ссылка для разметки: href={legalHref("privacy")}. */
export function legalHref(route: LegalRoute): string {
  return LEGAL_META[route].hash;
}

/* Абсолютный адрес — для карточки приложения OAuth на oauth.yandex.ru
   и для письма в поддержку. Учитывает подпапку GitHub Pages. */
export function legalAbsoluteUrl(route: LegalRoute): string {
  const base =
    typeof window === "undefined"
      ? ""
      : window.location.origin + window.location.pathname;
  return base + LEGAL_META[route].hash;
}

/* mailto для кнопки «Написать оператору» в документах. */
export function contactMailto(subject = "English Trainer"): string {
  return "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject);
}

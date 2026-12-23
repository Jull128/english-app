export const LEGAL_VERSION = "1.0.0";
export const CONTACT_EMAIL = "support@example.com";

export const PRIVACY_HASH = "#privacy";
export const TERMS_HASH = "#terms";

export const LEGAL_META = {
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
} as const;

export type LegalRoute = keyof typeof LEGAL_META;

export const legalHref = (route: LegalRoute): string => LEGAL_META[route].hash;

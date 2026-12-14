export const LOCALES = [
  { code: "en", label: "English", short: "EN", dir: "ltr" },
  { code: "ar", label: "العربية", short: "ع", dir: "rtl" },
  { code: "de", label: "Deutsch", short: "DE", dir: "ltr" },
  { code: "fr", label: "Français", short: "FR", dir: "ltr" },
  { code: "es", label: "Español", short: "ES", dir: "ltr" },
  { code: "it", label: "Italiano", short: "IT", dir: "ltr" },
  { code: "pt", label: "Português", short: "PT", dir: "ltr" },
  { code: "ru", label: "Русский", short: "RU", dir: "ltr" },
  { code: "tr", label: "Türkçe", short: "TR", dir: "ltr" },
  { code: "zh", label: "简体中文", short: "中文", dir: "ltr" },
  { code: "ja", label: "日本語", short: "日本語", dir: "ltr" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_CODES = LOCALES.map((l) => l.code) as Locale[];

export function isLocale(v: string | undefined | null): v is Locale {
  return !!v && (LOCALE_CODES as string[]).includes(v);
}

export function localeInfo(code: string) {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}

/** Pick a field from a per-language JSON object, falling back to English. */
export function pick<F extends string>(
  i18n: Partial<Record<string, Partial<Record<F, string>>>> | null | undefined,
  locale: string,
  field: F,
): string {
  return i18n?.[locale]?.[field] || i18n?.[DEFAULT_LOCALE]?.[field] || "";
}

export function pickList(lists: Partial<Record<string, string[]>> | null | undefined, locale: string): string[] {
  const l = lists?.[locale];
  return l && l.length ? l : lists?.[DEFAULT_LOCALE] ?? [];
}

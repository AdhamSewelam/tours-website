/**
 * Translations of the demo packages, experiences, extras, gallery captions, FAQ,
 * travel guides and policies into the languages other than English and Arabic.
 * Files: scripts/seed-data/content-i18n/<lang>.json (same shape as the English content).
 */
import de from "./seed-data/content-i18n/de.json";
import fr from "./seed-data/content-i18n/fr.json";
import es from "./seed-data/content-i18n/es.json";
import it from "./seed-data/content-i18n/it.json";
import pt from "./seed-data/content-i18n/pt.json";
import ru from "./seed-data/content-i18n/ru.json";
import tr from "./seed-data/content-i18n/tr.json";
import zh from "./seed-data/content-i18n/zh.json";
import ja from "./seed-data/content-i18n/ja.json";

type Day = { title: string; text: string };
export type ContentTranslation = {
  packages: Record<string, { i18n: Record<string, string>; inclusions?: string[]; excluded?: string[]; itinerary?: Day[] }>;
  experiences: Record<string, { i18n: Record<string, string>; highlights?: string[] }>;
  extras: Record<string, string | undefined>[];
  gallery: string[];
  faqs: { question: string; answer: string }[];
  posts: Record<string, Record<string, string>>;
  policies: Record<string, { title: string; body: string }>;
};

export const CONTENT_TRANSLATIONS = { de, fr, es, it, pt, ru, tr, zh, ja } as Record<string, ContentTranslation>;

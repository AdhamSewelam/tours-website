import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidateTag } from "next/cache";
import { verifySession, SESSION_COOKIE, type Session } from "./auth";
import { SITE_TAG } from "./data";
import { LOCALE_CODES } from "./i18n";

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  return verifySession(jar.get(SESSION_COOKIE)?.value);
}

/** Use at the top of every admin page and server action. */
export async function requireSession(role?: "admin"): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  if (role === "admin" && s.role !== "admin") redirect("/admin?denied=1");
  return s;
}

/** Clear the public site cache so dashboard edits appear immediately. */
export function refreshSite() {
  revalidateTag(SITE_TAG);
}

/** Read `i18n.<locale>.<field>` inputs from a form into { locale: { field: value } }. */
export function readI18n<F extends string>(fd: FormData, fields: readonly F[]) {
  const out: Record<string, Partial<Record<F, string>>> = {};
  for (const l of LOCALE_CODES) {
    const row: Partial<Record<F, string>> = {};
    for (const f of fields) {
      const v = String(fd.get(`i18n.${l}.${f}`) ?? "").trim();
      if (v) row[f] = v;
    }
    if (Object.keys(row).length) out[l] = row;
  }
  return out;
}

/** Read `list.<locale>` textareas (one item per line). */
export function readLists(fd: FormData, prefix = "list") {
  const out: Record<string, string[]> = {};
  for (const l of LOCALE_CODES) {
    const items = String(fd.get(`${prefix}.${l}`) ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length) out[l] = items;
  }
  return out;
}

export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const num = (fd: FormData, k: string, d = 0) => {
  const n = Number(fd.get(k));
  return Number.isFinite(n) ? n : d;
};
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "1";

/** Itinerary textareas `itin.<locale>`: one day per line, "Title | what happens". */
export function readItinerary(fd: FormData) {
  const out: Record<string, { title: string; text: string }[]> = {};
  for (const l of LOCALE_CODES) {
    const days = String(fd.get(`itin.${l}`) ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...rest] = line.split("|");
        return { title: title.trim(), text: rest.join("|").trim() };
      });
    if (days.length) out[l] = days;
  }
  return out;
}

export function readPhotos(fd: FormData, name = "photos") {
  return String(fd.get(name) ?? "")
    .split("\n")
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//.test(u));
}

export function itineraryToLists(it: Partial<Record<string, { title: string; text: string }[]>> | null | undefined) {
  const out: Record<string, string[]> = {};
  for (const [l, days] of Object.entries(it ?? {})) out[l] = (days ?? []).map((d) => (d.text ? `${d.title} | ${d.text}` : d.title));
  return out;
}

import { ADMIN_LANG_COOKIE, isAdminLang, translate, type AdminLang } from "./admin-i18n";

export async function getAdminLang(): Promise<AdminLang> {
  const v = (await cookies()).get(ADMIN_LANG_COOKIE)?.value;
  return isAdminLang(v) ? v : "en";
}

/** Dashboard translator for server components. */
export async function getAdminT() {
  const lang = await getAdminLang();
  return (text: string) => translate(lang, text);
}

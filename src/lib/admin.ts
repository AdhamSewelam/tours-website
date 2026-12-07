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

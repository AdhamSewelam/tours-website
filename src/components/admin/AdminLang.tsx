"use client";

import { createContext, useContext } from "react";
import { translate, type AdminLang } from "@/lib/admin-i18n";

const Ctx = createContext<AdminLang>("en");

export function AdminLangProvider({ lang, children }: { lang: AdminLang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

/** Dashboard translator for client components. */
export function useT() {
  const lang = useContext(Ctx);
  return (text: string) => translate(lang, text);
}

export function useAdminLang() {
  return useContext(Ctx);
}

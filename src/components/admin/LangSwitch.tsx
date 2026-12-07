"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { setAdminLang } from "@/app/(admin)/admin/actions";
import { useAdminLang } from "./AdminLang";

/** English / العربية toggle for the dashboard (remembered in a cookie). */
export function LangSwitch() {
  const lang = useAdminLang();
  const path = usePathname();
  const sp = useSearchParams();
  const back = path + (sp.toString() ? `?${sp.toString().replace(/(^|&)(saved|deleted)=1/g, "")}` : "");
  return (
    <form action={setAdminLang} className="lang-switch">
      <input type="hidden" name="back" value={back} />
      <button type="submit" name="lang" value="en" className={lang === "en" ? "on" : ""} lang="en">English</button>
      <button type="submit" name="lang" value="ar" className={lang === "ar" ? "on" : ""} lang="ar">العربية</button>
    </form>
  );
}

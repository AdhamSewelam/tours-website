import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { getSession, getAdminLang } from "@/lib/admin";
import { translate } from "@/lib/admin-i18n";
import { logout } from "./actions";
import { SideNav } from "@/components/admin/SideNav";
import { SideDrawer } from "@/components/admin/SideDrawer";
import { AdminLangProvider } from "@/components/admin/AdminLang";
import { LangSwitch } from "@/components/admin/LangSwitch";
import { Logo } from "@/components/Logo";
import { BookingAlarm } from "@/components/admin/BookingAlarm";
import { unseenBookings } from "@/lib/booking-alert";
import "./admin.css";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const lang = await getAdminLang();
  const t = (x: string) => translate(lang, x);
  const dir = lang === "ar" ? "rtl" : "ltr";

  if (!session) {
    return (
      <html lang={lang} dir={dir}>
        <head>
          {/* eslint-disable-next-line @next/next/no-page-custom-font */}
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500;600&display=swap" />
        </head>
        <body>
          <AdminLangProvider lang={lang}>
            <div className="login-lang"><LangSwitch /></div>
            {children}
          </AdminLangProvider>
        </body>
      </html>
    );
  }

  const [{ n: newBookings }] = await db.select({ n: count() }).from(s.bookings).where(eq(s.bookings.status, "new"));
  const unseen = await unseenBookings(session.uid);
  const [{ value: brand } = { value: "Tours" }] = await db.select({ value: s.settings.value }).from(s.settings).where(eq(s.settings.key, "brandName"));

  return (
    <html lang={lang} dir={dir}>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500;600&display=swap" />
      </head>
      <body>
        <AdminLangProvider lang={lang}>
          <div className="shell">
            <SideDrawer brand={<span className="mtop-logo"><Logo brandName={brand} showSub size={30} /></span>} newBookings={Number(newBookings)}>
              <div className="side-brand">
                <Logo brandName={brand} showSub size={40} />
                <small>{t("Dashboard")}</small>
              </div>
              <SideNav isAdmin={session.role === "admin"} newBookings={Number(newBookings)} />
              <div className="foot">
                <LangSwitch />
                <a href={lang === "ar" ? "/ar" : "/en"} target="_blank" rel="noopener">{t("View website ↗")}</a>
                <span>{session.name} · {t(session.role)}</span>
                <form action={logout}>
                  <button type="submit">{t("Log out")}</button>
                </form>
              </div>
            </SideDrawer>
            <main className="main"><BookingAlarm initialUnseen={unseen} />{children}</main>
          </div>
        </AdminLangProvider>
      </body>
    </html>
  );
}

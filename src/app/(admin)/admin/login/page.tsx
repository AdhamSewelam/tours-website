import { getAdminT } from "@/lib/admin";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { LoginForm } from "./LoginForm";
import { Logo } from "@/components/Logo";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const t = await getAdminT();
  const [row] = await db.select({ value: s.settings.value }).from(s.settings).where(eq(s.settings.key, "brandName")).catch(() => []);
  const brand = row?.value || "Oser Tours";
  const { next } = await searchParams;
  return (
    <div className="login">
      <div className="card">
        <div className="login-logo"><Logo brandName={brand} size={52} /></div>
        <h1>{t("Dashboard")}</h1>
        <p className="muted" style={{ marginBottom: "1.2rem" }}>{t("Sign in to manage the website.")}</p>
        <LoginForm next={next ?? ""} />
      </div>
    </div>
  );
}

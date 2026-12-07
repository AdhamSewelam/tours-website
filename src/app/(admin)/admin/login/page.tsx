import { getAdminT } from "@/lib/admin";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const t = await getAdminT();
  const { next } = await searchParams;
  return (
    <div className="login">
      <div className="card">
        <h1>{t("Dashboard")}</h1>
        <p className="muted" style={{ marginBottom: "1.2rem" }}>{t("Sign in to manage the website.")}</p>
        <LoginForm next={next ?? ""} />
      </div>
    </div>
  );
}

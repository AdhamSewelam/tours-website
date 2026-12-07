"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, null as { error?: string; email?: string } | null);
  return (
    <form action={action} className="grid">
      <input type="hidden" name="next" value={next} />
      <label className="f">
        Email
        <input type="email" name="email" required autoComplete="username" autoFocus defaultValue={state?.email ?? ""} key={state?.email ?? ""} />
      </label>
      <label className="f">
        Password
        <input type="password" name="password" required autoComplete="current-password" />
      </label>
      {state?.error && <div className="notice err">{state.error}</div>}
      <button className="btn" type="submit" disabled={pending} style={{ justifyContent: "center" }}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

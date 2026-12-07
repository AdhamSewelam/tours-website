import { asc } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession } from "@/lib/admin";
import { saveUser, deleteUser } from "../actions";
import { Notice, SubmitButton, ConfirmButton } from "@/components/admin/Forms";

export default async function Users({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await requireSession("admin");
  const sp = await searchParams;
  const rows = await db.select().from(s.users).orderBy(asc(s.users.id));
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top"><div><h1>Users</h1><p className="sub">Admins can do everything. Editors can edit content and bookings, but not settings or users.</p></div></div>
      {rows.map((u) => (
        <details key={u.id} className="card">
          <summary>
            {u.name} · {u.email} <span className="badge">{u.role}</span>{" "}
            {!u.active && <span className="badge b-off">disabled</span>}
            {u.id === me.uid && <span className="muted"> (you)</span>}
          </summary>
          <form action={saveUser} className="grid g4" style={{ marginTop: "1rem", alignItems: "end" }}>
            <input type="hidden" name="id" value={u.id} />
            <label className="f">Name<input name="name" defaultValue={u.name} /></label>
            <label className="f">Email<input type="email" name="email" defaultValue={u.email} required /></label>
            <label className="f">Role
              <select name="role" defaultValue={u.role} disabled={u.id === me.uid}><option value="editor">Editor</option><option value="admin">Admin</option></select>
            </label>
            <label className="f">New password<small>Leave empty to keep</small><input type="password" name="password" minLength={8} autoComplete="new-password" /></label>
            <label className="check"><input type="checkbox" name="active" defaultChecked={u.active} disabled={u.id === me.uid} /> Can log in</label>
            <div className="row-actions"><SubmitButton className="btn sm">Save</SubmitButton></div>
          </form>
          {u.id !== me.uid && (
            <form action={deleteUser} style={{ marginTop: ".6rem" }}>
              <input type="hidden" name="id" value={u.id} />
              <ConfirmButton message={`Delete ${u.email}?`}>Delete user</ConfirmButton>
            </form>
          )}
        </details>
      ))}
      <div className="card">
        <h2>Add user</h2>
        <form action={saveUser} className="grid g4" style={{ alignItems: "end" }}>
          <label className="f">Name<input name="name" /></label>
          <label className="f">Email<input type="email" name="email" required /></label>
          <label className="f">Role<select name="role" defaultValue="editor"><option value="editor">Editor</option><option value="admin">Admin</option></select></label>
          <label className="f">Password<small>At least 8 characters</small><input type="password" name="password" required minLength={8} autoComplete="new-password" /></label>
          <input type="hidden" name="active" value="on" />
          <SubmitButton>Add user</SubmitButton>
        </form>
      </div>
    </>
  );
}

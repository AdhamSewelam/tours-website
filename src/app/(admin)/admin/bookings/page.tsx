import Link from "next/link";
import { desc, eq, count } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession } from "@/lib/admin";
import { BOOKING_STATUSES } from "@/lib/admin-constants";
import { updateBooking, deleteBooking } from "../actions";
import { SubmitButton, ConfirmButton } from "@/components/admin/Forms";

const PAGE = 50;

export default async function Bookings({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const session = await requireSession();
  const sp = await searchParams;
  const status = (BOOKING_STATUSES as readonly string[]).includes(sp.status ?? "") ? (sp.status as (typeof BOOKING_STATUSES)[number]) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = status ? eq(s.bookings.status, status) : undefined;
  const [rows, [{ n: total }], [{ n: newCount }]] = await Promise.all([
    db.select().from(s.bookings).where(where).orderBy(desc(s.bookings.createdAt)).limit(PAGE).offset((page - 1) * PAGE),
    db.select({ n: count() }).from(s.bookings).where(where),
    db.select({ n: count() }).from(s.bookings).where(eq(s.bookings.status, "new")),
  ]);
  const pages = Math.max(1, Math.ceil(Number(total) / PAGE));
  const q = (extra: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    for (const [k, v] of Object.entries(extra)) if (v !== undefined) p.set(k, String(v));
    return `?${p.toString()}`;
  };

  return (
    <>
      <div className="top">
        <div>
          <h1>Bookings</h1>
          <p className="sub">{newCount} new · {total} shown with this filter</p>
        </div>
        <a className="btn ghost" href={`/admin/bookings/export${status ? `?status=${status}` : ""}`}>Download CSV (Excel)</a>
      </div>
      <div className="filters" style={{ marginBottom: "1rem" }}>
        <Link href="/admin/bookings" className={!status ? "on" : ""}>All</Link>
        {BOOKING_STATUSES.map((st) => (
          <Link key={st} href={`/admin/bookings?status=${st}`} className={status === st ? "on" : ""} style={{ textTransform: "capitalize" }}>{st}</Link>
        ))}
      </div>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        {rows.length === 0 ? (
          <p className="muted" style={{ padding: "1.2rem" }}>No bookings here yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Received</th><th>Guest</th><th>Request</th><th>Status &amp; notes</th></tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {b.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    <br /><span className="badge">{b.locale}</span>
                  </td>
                  <td>
                    <b>{b.name}</b>
                    <br />
                    <ContactLink value={b.contact} />
                  </td>
                  <td>
                    {b.item}
                    <br />
                    <span className="muted">{b.guests} guest{b.guests === 1 ? "" : "s"}{b.travelDate ? ` · ${b.travelDate}` : ""}</span>
                    {b.message && <p style={{ marginTop: ".3rem", maxWidth: 320, whiteSpace: "pre-wrap" }}>{b.message}</p>}
                  </td>
                  <td style={{ minWidth: 260 }}>
                    <form action={updateBooking} className="grid" style={{ gap: ".4rem" }}>
                      <input type="hidden" name="id" value={b.id} />
                      <select name="status" defaultValue={b.status}>
                        {BOOKING_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                      <textarea name="notes" defaultValue={b.notes ?? ""} placeholder="Internal notes" rows={2} style={{ minHeight: 40 }} />
                      <div className="row-actions">
                        <SubmitButton className="btn sm">Update</SubmitButton>
                      </div>
                    </form>
                    {session.role === "admin" && (
                      <form action={deleteBooking} style={{ marginTop: ".4rem" }}>
                        <input type="hidden" name="id" value={b.id} />
                        <ConfirmButton>Delete</ConfirmButton>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {pages > 1 && (
        <div className="filters">
          {page > 1 && <Link href={q({ page: page - 1 })}>← Newer</Link>}
          <span className="muted" style={{ padding: ".35rem" }}>Page {page} of {pages}</span>
          {page < pages && <Link href={q({ page: page + 1 })}>Older →</Link>}
        </div>
      )}
    </>
  );
}

function ContactLink({ value }: { value: string }) {
  if (value.includes("@")) return <a href={`mailto:${value}`}>{value}</a>;
  const digits = value.replace(/\D/g, "");
  if (digits.length >= 8)
    return (
      <>
        <a href={`tel:${value.replace(/\s/g, "")}`}>{value}</a>{" "}
        <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener" className="badge b-confirmed">WhatsApp</a>
      </>
    );
  return <span>{value}</span>;
}

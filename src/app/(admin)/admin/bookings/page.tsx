import Link from "next/link";
import { desc, eq, count } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { BOOKING_STATUSES } from "@/lib/admin-constants";
import { updateBooking, deleteBooking, setBookingPayment, markBookingPaid } from "../actions";
import { siteUrl } from "@/lib/data";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { Notice } from "@/components/admin/Forms";
import { markBookingsSeen } from "@/lib/booking-alert";
import { SubmitButton, ConfirmButton } from "@/components/admin/Forms";

const PAGE = 50;

export default async function Bookings({ searchParams }: { searchParams: Promise<{ status?: string; page?: string; saved?: string; error?: string }> }) {
  const t = await getAdminT();
  const session = await requireSession();
  await markBookingsSeen(session.uid);
  const sp = await searchParams;
  const settingRows = await db.select().from(s.settings);
  const cfg = Object.fromEntries(settingRows.map((r) => [r.key, r.value ?? ""])) as Record<string, string>;
  const depositPct = Number(cfg.depositPercent) || 20;
  const base = siteUrl();
  const [pkgs, exps] = await Promise.all([db.select().from(s.packages), db.select().from(s.experiences)]);
  const names: Record<string, string> = Object.fromEntries([
    ...pkgs.map((p) => [p.slug, (p.i18n as Record<string, { name?: string }>)?.en?.name ?? p.slug]),
    ...exps.map((e) => [e.slug, (e.i18n as Record<string, { title?: string }>)?.en?.title ?? e.slug]),
  ]);
  const itemName = (slug: string) => (slug === "enquiry" ? t("Question from the contact page") : names[slug] ?? slug);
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
      <Notice searchParams={sp} />
      <div className="top">
        <div>
          <h1>{t("Bookings")}</h1>
          <p className="sub">{newCount} {t("new ·")} {total} {t("shown with this filter")}</p>
        </div>
        <a className="btn ghost" href={`/admin/bookings/export${status ? `?status=${status}` : ""}`}>{t("Download CSV (Excel)")}</a>
      </div>
      <div className="filters" style={{ marginBottom: "1rem" }}>
        <Link href="/admin/bookings" className={!status ? "on" : ""}>{t("All")}</Link>
        {BOOKING_STATUSES.map((st) => (
          <Link key={st} href={`/admin/bookings?status=${st}`} className={status === st ? "on" : ""} >{t(st)}</Link>
        ))}
      </div>
      <div className="card" style={{ padding: 0, overflowX: "auto" }}>
        {rows.length === 0 ? (
          <p className="muted" style={{ padding: "1.2rem" }}>{t("No bookings here yet.")}</p>
        ) : (
          <table>
            <thead>
              <tr><th>{t("Received")}</th><th>{t("Guest")}</th><th>{t("Request")}</th><th>{t("Status & notes")}</th><th>{t("Payment")}</th></tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} id={`b${b.id}`}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {b.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    <br /><span className="badge">{b.locale}</span>
                  </td>
                  <td>
                    <b>{b.name}</b>
                    <GuestContact b={b} item={itemName(b.item)} from={cfg.email} t={t} />
                  </td>
                  <td>
                    {itemName(b.item)}
                    <br />
                    <span className="muted">{b.guests} {t(b.guests === 1 ? "guest" : "guests")}{b.travelDate ? ` · ${b.travelDate}` : ""}</span>
                    {b.message && <p style={{ marginTop: ".3rem", maxWidth: 320, whiteSpace: "pre-wrap" }}>{b.message}</p>}
                  </td>
                  <td style={{ minWidth: 260 }}>
                    <form action={updateBooking} className="grid" style={{ gap: ".4rem" }}>
                      <input type="hidden" name="id" value={b.id} />
                      <select name="status" defaultValue={b.status}>
                        {BOOKING_STATUSES.map((st) => <option key={st} value={st}>{t(st)}</option>)}
                      </select>
                      <textarea name="notes" defaultValue={b.notes ?? ""} placeholder={t("Internal notes")} rows={2} style={{ minHeight: 40 }} />
                      <div className="row-actions">
                        <SubmitButton className="btn sm">{t("Update")}</SubmitButton>
                      </div>
                    </form>
                    {session.role === "admin" && (
                      <form action={deleteBooking} style={{ marginTop: ".4rem" }}>
                        <input type="hidden" name="id" value={b.id} />
                        <ConfirmButton>{t("Delete")}</ConfirmButton>
                      </form>
                    )}
                  </td>
                  <td style={{ minWidth: 250 }}>
                    <PaymentCell b={b} base={base} depositPct={depositPct} currency={cfg.currency || "USD"} from={cfg.email} t={t} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {pages > 1 && (
        <div className="filters">
          {page > 1 && <Link href={q({ page: page - 1 })}>{t("← Newer")}</Link>}
          <span className="muted" style={{ padding: ".35rem" }}>{t("Page")} {page} {t("of")} {pages}</span>
          {page < pages && <Link href={q({ page: page + 1 })}>{t("Older →")}</Link>}
        </div>
      )}
    </>
  );
}

type T = (k: string) => string;

/** Gmail web compose link. Works without a desktop mail app; opens as the site's own Gmail account when it's signed in. */
function gmailUrl(to: string, subject: string, body: string, from?: string) {
  const p = new URLSearchParams({ view: "cm", fs: "1", to, su: subject, body });
  if (from && /@(gmail|googlemail)\.com$/i.test(from)) p.set("authuser", from);
  return `https://mail.google.com/mail/?${p.toString().replace(/\+/g, "%20")}`;
}
function PaymentCell({ b, base, depositPct, currency, from, t }: { b: typeof s.bookings.$inferSelect; base: string; depositPct: number; currency: string; from?: string; t: T }) {
  const link = b.payToken ? `${base}/${b.locale}/pay/${b.payToken}` : "";
  const digits = (b.phone ?? (b.contact.includes("@") ? "" : b.contact)).replace(/\D/g, "");
  const mail = b.email ?? (b.contact.includes("@") ? b.contact : "");
  const amount = b.amountDue ? `${b.currency} ${Number(b.amountDue).toFixed(2)}` : "";
  const msg = `Hello ${b.name}, here is the secure link to pay ${amount} for your booking (${b.item}):\n${link}`;
  if (b.paymentStatus === "paid")
    return (
      <div className="pay-box">
        <span className="badge b-confirmed">{t("Paid")} {b.currency} {Number(b.paidAmount ?? b.amountDue ?? 0).toFixed(2)}</span>
        <span className="muted" style={{ fontSize: ".78rem" }}>
          {b.paidAt}{b.payerEmail ? ` · ${b.payerEmail}` : ""}{b.paypalCaptureId ? ` · PayPal ${b.paypalCaptureId}` : ` · ${t("marked by hand")}`}
        </span>
        <form action={markBookingPaid}><input type="hidden" name="id" value={b.id} /><button className="btn sm ghost">{t("Mark as unpaid")}</button></form>
      </div>
    );
  return (
    <div className="grid" style={{ gap: ".4rem" }}>
      <form action={setBookingPayment} className="grid" style={{ gap: ".4rem" }}>
        <input type="hidden" name="id" value={b.id} />
        <div style={{ display: "flex", gap: ".4rem" }}>
          <input name="amount" type="number" step="0.01" min="0" defaultValue={b.amountDue ?? ""} placeholder={t("Amount")} style={{ minWidth: 0 }} dir="ltr" />
          <input name="currency" defaultValue={b.currency || currency} style={{ width: 70 }} dir="ltr" />
        </div>
        <small className="muted">{t("Tip: deposit")} {depositPct}% · {t("price × guests × %")}</small>
        <SubmitButton className="btn sm">{t(link ? "Update payment link" : "Create payment link")}</SubmitButton>
      </form>
      {link && b.amountDue && (
        <div className="pay-box">
          <input readOnly value={link} className="pay-link" />
          <div className="row-actions">
            <a className="btn sm ghost" href={link} target="_blank" rel="noopener">{t("Open")}</a>
            {digits.length >= 8 && <a className="btn sm" href={`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener">{t("Send on WhatsApp")}</a>}
            {mail && <a className="btn sm" href={gmailUrl(mail, "Payment link for your booking", msg, from)} target="_blank" rel="noopener">{t("Send by email")}</a>}
          </div>
        </div>
      )}
      <form action={markBookingPaid}><input type="hidden" name="id" value={b.id} /><button className="btn sm ghost">{t("Mark as paid (cash / transfer)")}</button></form>
    </div>
  );
}

/** Email + phone of a guest with one-click WhatsApp, call and email buttons. */
function GuestContact({ b, item, from, t }: { b: typeof s.bookings.$inferSelect; item: string; from?: string; t: T }) {
  if (!b.email && !b.phone) return <div className="guest-contact"><ContactLink value={b.contact} /></div>;
  const ar = b.locale === "ar";
  const hello = ar
    ? `مرحباً ${b.name}، معك Oser Tours بخصوص طلب حجزك (${item}).`
    : `Hello ${b.name}, this is Oser Tours about your booking request (${item}).`;
  const phone = b.phone ? parsePhoneNumberFromString(b.phone) : undefined;
  const digits = b.phone?.replace(/\D/g, "") ?? "";
  return (
    <div className="guest-contact">
      {b.phone && (
        <div className="gc-line">
          <span><a href={`tel:${b.phone}`} dir="ltr">{phone?.formatInternational() ?? b.phone}</a>{phone?.country && <span className="muted"> · {phone.country}</span>}</span>
          <div className="gc-actions">
            <a className="btn sm wa" href={`https://wa.me/${digits}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noopener">WhatsApp</a>
            <a className="btn sm ghost" href={`tel:${b.phone}`}>{t("Call")}</a>
          </div>
        </div>
      )}
      {b.email && (
        <div className="gc-line">
          <a href={`mailto:${b.email}`} dir="ltr">{b.email}</a>
          <div className="gc-actions">
            <a className="btn sm ghost" href={gmailUrl(b.email, `Your booking with Oser Tours: ${item}`, hello + "\n\n", from)} target="_blank" rel="noopener">{t("Send email")}</a>
          </div>
        </div>
      )}
    </div>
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

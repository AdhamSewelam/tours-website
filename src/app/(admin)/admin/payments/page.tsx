import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { savePayments } from "../actions";
import { Notice, SubmitButton } from "@/components/admin/Forms";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession("admin");
  const sp = await searchParams;
  const rows = await db.select().from(s.settings);
  const v = Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""])) as Record<string, string>;
  const fromEnv = !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
  const mode = process.env.PAYPAL_MODE || v.paypalMode || "off";
  const ready = fromEnv || (!!v.paypalClientId && !!v.paypalSecret);
  const status = mode === "off" || !ready ? "off" : mode;
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top"><div><h1>{t("Payments (PayPal)")}</h1><p className="sub">{t("Let guests pay a deposit or the full price online.")}</p></div></div>
      <form action={savePayments}>
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>
                {t("Status")}:{" "}
                <span className={`badge ${status === "live" ? "b-confirmed" : status === "sandbox" ? "b-contacted" : "b-cancelled"}`}>
                  {t(status === "live" ? "Live: real payments" : status === "sandbox" ? "Test mode (sandbox)" : "Off")}
                </span>
              </h2>
              {fromEnv && <p className="muted" style={{ margin: 0 }}>{t("The PayPal keys are set in the hosting environment variables, which override this page.")}</p>}
              <label className="f">{t("Mode")}
                <small>{t("Off: no online payment (guests see “contact us on WhatsApp”). Test: PayPal sandbox, fake money. Live: real payments.")}</small>
                <select name="paypalMode" defaultValue={v.paypalMode || "off"}>
                  <option value="off">{t("Off")}</option>
                  <option value="sandbox">{t("Test mode (sandbox)")}</option>
                  <option value="live">{t("Live: real payments")}</option>
                </select>
              </label>
              <label className="f">{t("Client ID")}<input name="paypalClientId" defaultValue={v.paypalClientId ?? ""} autoComplete="off" /></label>
              <label className="f">{t("Secret")}
                <small>{t(v.paypalSecret ? "A secret is saved. Leave empty to keep it." : "Not saved yet.")}</small>
                <input name="paypalSecret" type="password" autoComplete="new-password" placeholder={v.paypalSecret ? "••••••••••••" : ""} />
              </label>
              {v.paypalSecret && <label className="check"><input type="checkbox" name="clearSecret" /> {t("Remove the saved secret")}</label>}
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Deposit")}</h2>
              <label className="f">{t("Deposit (%)")}<small>{t("Used for “Pay deposit now” after a booking request, and as the suggested amount for payment links.")}</small><input type="number" name="depositPercent" min={1} max={100} defaultValue={v.depositPercent || "20"} /></label>
              <label className="check"><input type="checkbox" name="payOnBooking" defaultChecked={v.payOnBooking !== "0"} /> {t("Offer “Pay deposit now” right after a booking request (packages and experiences with a price)")}</label>
            </div>
            <SubmitButton>{t("Save payments")}</SubmitButton>
          </div>
          <div className="card grid">
            <h2 style={{ margin: 0 }}>{t("How to connect PayPal")}</h2>
            <ol className="steps">
              <li>{t("The client creates a PayPal Business account at paypal.com (free) and confirms the email and bank details.")}</li>
              <li>{t("Open developer.paypal.com, log in with that account, then Apps & Credentials.")}</li>
              <li>{t("Test first: on the Sandbox tab copy the Client ID and Secret of the default app, choose “Test mode” here and save. Pay a booking with a sandbox test buyer account.")}</li>
              <li>{t("Go live: on the Live tab create an app, copy its Client ID and Secret, choose “Live” here and save.")}</li>
            </ol>
            <p className="muted" style={{ margin: 0 }}>{t("Until then, keep the mode on Off or Test. Guests can still send booking requests, and you can take payment on WhatsApp.")}</p>
            <h2 style={{ margin: ".6rem 0 0" }}>{t("Taking a payment")}</h2>
            <p style={{ margin: 0 }}>{t("Bookings → enter the amount → “Create payment link” → send the link to the guest on WhatsApp. When they pay, the booking shows Paid and is confirmed automatically.")}</p>
          </div>
        </div>
      </form>
    </>
  );
}

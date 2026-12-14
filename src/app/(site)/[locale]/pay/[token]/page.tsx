import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadPage } from "@/lib/page";
import { formatPrice } from "@/lib/data";
import { bookingByToken, getPayPalConfig } from "@/lib/paypal";
import { PayPalPay } from "@/components/site/PayPalPay";
import { Icon } from "@/components/site/Icons";
import { pick } from "@/lib/i18n";

type P = { params: Promise<{ locale: string; token: string }> };

export const metadata: Metadata = { title: "Payment", robots: { index: false, follow: false } };

export default async function PayPage({ params }: P) {
  const { token } = await params;
  const { locale, site, t } = await loadPage(params);
  const b = await bookingByToken(token);
  if (!b) notFound();
  const cfg = await getPayPalConfig();
  const amount = b.amountDue ? formatPrice(b.amountDue, b.currency, locale) : null;
  const paid = b.paymentStatus === "paid";
  const pkg = site.packages.find((p) => p.slug === b.item);
  const exp = site.experiences.find((e) => e.slug === b.item);
  const itemName = pkg ? pick(pkg.i18n, locale, "name") : exp ? pick(exp.i18n, locale, "title") : b.item === "enquiry" ? t("opt.enquiry") : b.item;
  const wa = site.settings.whatsapp ? `https://wa.me/${site.settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Booking #${b.id}`)}` : "";

  return (
    <main className="pay-page">
      <div className="container">
        <div className="pay-card reveal in">
          <span className="eyebrow">{t("pay.title")}</span>
          <h1>{paid ? t("pay.paid") : itemName}</h1>
          {paid ? (
            <p className="lead">{t("pay.paidText")}</p>
          ) : (
            <>
              <p className="lead">{t("pay.lead")}</p>
              <dl className="pay-summary">
                <div><dt>{t("pay.booking")}</dt><dd>#{b.id} · {b.name}</dd></div>
                {b.travelDate && <div><dt>{t("m.date")}</dt><dd dir="ltr">{b.travelDate}</dd></div>}
                <div><dt>{t("m.guests")}</dt><dd>{b.guests}</dd></div>
                <div className="total"><dt>{t("pay.amount")}</dt><dd dir="ltr">{amount ?? "—"}</dd></div>
              </dl>
              {!amount ? (
                <p className="pay-note">{t("pay.none")}</p>
              ) : cfg.mode === "off" ? (
                <p className="pay-note">{t("pay.unavailable")}</p>
              ) : (
                <>
                  {cfg.mode === "sandbox" && <p className="pay-test">{t("pay.test")}</p>}
                  <PayPalPay
                    clientId={cfg.clientId}
                    currency={b.currency || cfg.currency}
                    token={token}
                    locale={locale}
                    labels={{ paid: t("pay.paid"), paidText: t("pay.paidText"), error: t("pay.error") }}
                  />
                  <p className="pay-secure"><Icon name="info" /> {t("pay.secure")}</p>
                </>
              )}
            </>
          )}
          {wa && (
            <a className="btn btn-ghost-dark" href={wa} target="_blank" rel="noopener noreferrer">
              <Icon name="wa" /> <span>WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </main>
  );
}

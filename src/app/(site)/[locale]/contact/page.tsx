import type { Metadata } from "next";
import { staticPageMeta } from "@/lib/seo";
import { loadPage } from "@/lib/page";
import { Icon } from "@/components/site/Icons";
import { PageHero } from "@/components/site/parts";
import { ContactForm } from "@/components/site/SiteClient";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site, locale, t } = await loadPage(params);
  return staticPageMeta(site, locale, "contact", { title: t("pg.contact.title"), description: t("contact.lead"), image: null });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, site, t } = await loadPage(params);
  const { settings } = site;
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : "";
  const samePhone = !!settings.phone && settings.phone.replace(/\D/g, "") === (settings.whatsapp || "").replace(/\D/g, "");
  const rows = [
    ...(samePhone || !settings.phone ? [] : [{ icon: "phone", key: "foot.phone", value: settings.phone, href: settings.phone ? `tel:${settings.phone.replace(/\s/g, "")}` : "" }]),
    { icon: "wa", key: "foot.wa", value: settings.whatsapp, href: wa },
    { icon: "mail", key: "foot.email", value: settings.email, href: settings.email ? `mailto:${settings.email}` : "" },
    ...(settings.address ? [{ icon: "pin", key: "foot.addr", value: settings.address, href: "" }] : []),
    ...(settings.instagram
      ? [{ icon: "ig", key: "foot.ig", value: "@" + settings.instagram.replace(/\/+$/, "").split("/").pop(), href: settings.instagram }]
      : []),
  ];
  const labels = Object.fromEntries(
    ["m.name", "m.emailAddr", "m.phone", "m.country", "m.message", "m.send", "toast.sent", "form.error.invalid", "form.error.rate", "form.error.server", "form.error.phone", "m.pkg", "opt.enquiry"].map((k) => [k, t(k)]),
  );
  const mapQuery = settings.mapQuery || settings.address;

  return (
    <main>
      <PageHero
        image={settings.heroImage}
        eyebrow={settings.brandName || t("brand")}
        title={t("pg.contact.title")}
        lead={t("contact.lead")}
        crumbs={[{ href: `/${locale}`, label: t("nav.home") }, { label: t("nav.contact") }]}
      />
      <section className="section">
        <div className="container contact-grid">
          <div className="card-box reveal">
            <h2>{t("contact.formTitle")}</h2>
            <ContactForm locale={locale} labels={labels} />
          </div>
          <div className="reveal d1">
            <div className="card-box">
              <h2>{t("contact.infoTitle")}</h2>
              <ul className="contact-list">
                {rows.map((r) => (
                  <li key={r.key}>
                    <span className="ic"><Icon name={r.icon} /></span>
                    <div>
                      <small>{t(r.key).split("—")[0].trim()}</small>
                      {r.value ? (r.href ? <a href={r.href} dir="ltr" {...(r.icon === "ig" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{r.value}</a> : <span>{r.value}</span>) : <span className="ph">{t(r.key)}</span>}
                    </div>
                  </li>
                ))}
              </ul>
              {wa && <a className="btn btn-primary" href={wa} target="_blank" rel="noopener noreferrer" style={{ width: "100%", marginTop: "1rem" }}><Icon name="wa" /> WhatsApp</a>}
            </div>
            {mapQuery && (
              <div className="card-box map-box">
                <h2>{t("contact.mapTitle")}</h2>
                <iframe
                  title={t("contact.mapTitle")}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

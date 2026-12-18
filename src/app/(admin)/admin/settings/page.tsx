import { db, schema as s } from "@/db";
import { requireSession, getAdminT } from "@/lib/admin";
import { saveSettings } from "../actions";
import { Notice, SubmitButton, ImageField } from "@/components/admin/Forms";

export default async function Settings({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const t = await getAdminT();
  await requireSession("admin");
  const sp = await searchParams;
  const rows = await db.select().from(s.settings);
  const v = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, string>;
  const input = (name: string, label: string, hint?: string, type = "text") => (
    <label className="f">{t(label)}{hint && <small>{t(hint)}</small>}<input type={type} name={name} defaultValue={v[name] ?? ""} /></label>
  );
  return (
    <>
      <Notice searchParams={sp} />
      <div className="top"><div><h1>{t("Settings")}</h1><p className="sub">{t("Brand, contact details, licences, booking platforms, availability and main photos.")}</p></div></div>
      <form action={saveSettings}>
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Brand")}</h2>
              {input("brandName", "Brand name", "First word is the big name in the logo, the rest goes under it. e.g. Oser Tours")}
              <label className="check"><input type="checkbox" name="logoShowSub" defaultChecked={v.logoShowSub !== "0"} /> {t("Show the second word (e.g. TOURS) under the name in the logo")}</label>
              {input("currency", "Currency for prices", "USD, EUR, EGP…")}
              <label className="check"><input type="checkbox" name="showPrototypeBanner" defaultChecked={v.showPrototypeBanner === "1"} /> {t("Show the “Prototype: prices are placeholders” banner")}</label>
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Contact")}</h2>
              <p className="muted" style={{ marginTop: "-.4rem" }}>{t("Empty fields show a “TBC” placeholder on the website.")}</p>
              {input("phone", "Phone", "With country code, e.g. +20 100 000 0000")}
              {input("whatsapp", "WhatsApp number", "With country code. Also used for the WhatsApp icon.")}
              {input("email", "Email", undefined, "email")}
              {input("address", "Address")}
              {input("mapQuery", "Map location", "What to show on the contact page map, e.g. the company name + city. Empty uses the address.")}
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Social media")}</h2>
              {input("instagram", "Instagram link", undefined, "url")}
              {input("facebook", "Facebook link", undefined, "url")}
              {input("tiktok", "TikTok link", undefined, "url")}
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Licences & trust")}</h2>
              <p className="muted" style={{ marginTop: "-.4rem" }}>{t("Booking platforms check these before accepting you. Filled fields show on the About page; the partner agency also shows in the footer. Leave empty to hide.")}</p>
              {input("guideLicense", "Tour guide licence", "e.g. Ministry of Tourism licence no. 12345")}
              {input("insurancePolicy", "Public liability insurance (PLI)", "e.g. Policy no. 123, valid until 12/2027")}
              {input("partnerAgency", "Licensed partner travel agency", "Name of the licensed company that operates the multi-day tours")}
              {input("partnerLicense", "Partner agency licence number")}
              {input("commercialRegister", "Commercial register number")}
              {input("taxId", "Tax ID number")}
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Booking platforms & reviews")}</h2>
              <p className="muted" style={{ marginTop: "-.4rem" }}>{t("Links to your pages on these sites. They show as “Find us on” in the footer and on the About page, and help Google connect them to you.")}</p>
              {input("tripadvisor", "Tripadvisor link", undefined, "url")}
              {input("viator", "Viator link", undefined, "url")}
              {input("getyourguide", "GetYourGuide link", undefined, "url")}
              {input("civitatis", "Civitatis link", undefined, "url")}
              {input("tourradar", "TourRadar link", undefined, "url")}
            </div>
          </div>
          <div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Main photos")}</h2>
              <ImageField name="heroImage" label="Top (hero) photo" value={v.heroImage} />
              {input("introVideo", "Intro video (2nd section of the home page)", "Link to an .mp4 file, e.g. /media/oser-intro.mp4. Empty hides the section.")}
              <ImageField name="introPoster" label="Intro video cover photo" value={v.introPoster} />
              <ImageField name="complimentaryImage" label="Free extras section photo" value={v.complimentaryImage} />
              <ImageField name="balloonImage" label="Hot air balloon section photo" value={v.balloonImage} />
              <ImageField name="aboutImage" label="About page photo" value={v.aboutImage} />
              {input("balloonPrice", "Balloon price from", "Per person, number only. Empty shows $XX.", "number")}
            </div>
            <div className="card grid">
              <h2 style={{ margin: 0 }}>{t("Availability")}</h2>
              <p className="muted" style={{ marginTop: "-.4rem" }}>{t("Stops double bookings. Guests can't book these dates, or a trip on a day that is already full.")}</p>
              <label className="f">{t("Closed dates")}<small>{t("One per line. A single day 2027-01-15, or a range 2027-01-10 to 2027-01-20.")}</small>
                <textarea name="closedDates" rows={5} dir="ltr" defaultValue={v.closedDates ?? ""} placeholder={"2027-01-15\n2027-04-01 to 2027-04-07"} />
              </label>
              {input("maxGuestsPerDay", "Max guests per trip per day", "Counts every booking for the same trip and date except cancelled ones. Empty = no limit.", "number")}
            </div>
            <SubmitButton>{t("Save settings")}</SubmitButton>
          </div>
        </div>
      </form>
    </>
  );
}

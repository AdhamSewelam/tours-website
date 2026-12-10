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
      <div className="top"><div><h1>{t("Settings")}</h1><p className="sub">{t("Brand, contact details, social links and main photos.")}</p></div></div>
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
            <SubmitButton>{t("Save settings")}</SubmitButton>
          </div>
        </div>
      </form>
    </>
  );
}

/**
 * Fills an empty database with the prototype content (all 6 languages)
 * and creates the first admin account from ADMIN_EMAIL / ADMIN_PASSWORD.
 * Safe to run twice: it skips tables that already have rows.
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import * as s from "../src/db/schema";
import T from "./seed-data/translations.json";

type Dict = Record<string, string>;
const tr = T as Record<string, Dict>;
const LOCALES = Object.keys(tr);

/** Build { en: { field: tr.en[key] }, ar: {...} } from a field→key map. */
function i18n(map: Record<string, string>, clean = (v: string) => v) {
  const out: Record<string, Record<string, string>> = {};
  for (const l of LOCALES) {
    out[l] = {};
    for (const [field, key] of Object.entries(map)) {
      const v = tr[l]?.[key];
      if (v) out[l][field] = clean(v);
    }
  }
  return out;
}
const stripPh = (v: string) => v.replace(/\s*<span class="ph">.*?<\/span>/, "").trim();
const phText = (key: string) => {
  const o: Record<string, Record<string, string>> = {};
  for (const l of LOCALES) {
    const m = tr[l]?.[key]?.match(/<span class="ph">(.*?)<\/span>/);
    if (m) o[l] = { note: m[1] };
  }
  return o;
};
const merge = (a: Record<string, Record<string, string>>, b: Record<string, Record<string, string>>) => {
  for (const l of Object.keys(b)) a[l] = { ...(a[l] || {}), ...b[l] };
  return a;
};
const list = (...keys: string[]) => {
  const o: Record<string, string[]> = {};
  for (const l of LOCALES) o[l] = keys.map((k) => tr[l]?.[k]).filter(Boolean) as string[];
  return o;
};
const img = (id: string, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const FAQS = [
  {
    en: { question: "How do I book a trip?", answer: "Choose a package or experience and press “Book now”, or send us a message on the contact page. We reply to confirm the details and availability." },
    ar: { question: "كيف أحجز رحلة؟", answer: "اختر باقة أو تجربة واضغط «احجز الآن»، أو أرسل لنا رسالة من صفحة التواصل. سنرد عليك لتأكيد التفاصيل والمواعيد المتاحة." },
    de: { question: "Wie buche ich eine Reise?", answer: "Wählen Sie ein Paket oder Erlebnis und klicken Sie auf „Jetzt buchen“, oder schreiben Sie uns über die Kontaktseite. Wir melden uns, um Details und Verfügbarkeit zu bestätigen." },
    fr: { question: "Comment réserver un voyage ?", answer: "Choisissez un forfait ou une expérience et cliquez sur « Réserver », ou envoyez-nous un message depuis la page contact. Nous vous répondons pour confirmer les détails et les disponibilités." },
    zh: { question: "如何预订行程？", answer: "选择套餐或体验并点击“立即预订”，或通过联系页面给我们留言。我们会回复您以确认细节和可用日期。" },
    it: { question: "Come prenoto un viaggio?", answer: "Scegli un pacchetto o un’esperienza e premi “Prenota ora”, oppure scrivici dalla pagina contatti. Ti risponderemo per confermare dettagli e disponibilità." },
  },
  {
    en: { question: "What is included for free?", answer: "Selected packages include a traditional felucca ride, and we provide bottled water on excursions and visits. Each package page lists exactly what is included." },
    ar: { question: "ما الذي يُقدَّم مجاناً؟", answer: "تشمل باقات مختارة جولة بالفلوكة التقليدية، ونقدّم مياهاً معبأة في الرحلات والزيارات. صفحة كل باقة توضح بالتحديد ما هو مشمول." },
    de: { question: "Was ist kostenlos inklusive?", answer: "Ausgewählte Pakete enthalten eine traditionelle Feluken-Fahrt, und bei Ausflügen und Besichtigungen gibt es Wasser. Auf jeder Paketseite steht genau, was inklusive ist." },
    fr: { question: "Qu’est-ce qui est offert ?", answer: "Certains forfaits incluent une balade en felouque, et nous offrons de l’eau en bouteille lors des excursions et visites. Chaque page de forfait précise ce qui est inclus." },
    zh: { question: "哪些项目免费？", answer: "指定套餐包含传统三角帆船游，短途游及参观期间免费提供瓶装水。每个套餐页面都列明了具体包含内容。" },
    it: { question: "Cosa è incluso gratuitamente?", answer: "Alcuni pacchetti includono una gita in feluca e offriamo acqua in bottiglia durante escursioni e visite. Ogni pagina del pacchetto indica cosa è incluso." },
  },
  {
    en: { question: "How much is the hot air balloon?", answer: "We offer the sunrise balloon flight at close to cost price. The current price is shown on the balloon page and confirmed when you book." },
    ar: { question: "كم سعر رحلة البالون؟", answer: "نقدّم رحلة البالون مع الشروق بسعر قريب من التكلفة. السعر الحالي موجود في صفحة البالون ويتم تأكيده عند الحجز." },
    de: { question: "Was kostet die Ballonfahrt?", answer: "Wir bieten die Ballonfahrt bei Sonnenaufgang fast zum Selbstkostenpreis an. Der aktuelle Preis steht auf der Ballon-Seite und wird bei der Buchung bestätigt." },
    fr: { question: "Combien coûte la montgolfière ?", answer: "Nous proposons le vol en montgolfière au lever du soleil presque à prix coûtant. Le prix actuel figure sur la page dédiée et est confirmé lors de la réservation." },
    zh: { question: "热气球多少钱？", answer: "我们以接近成本价提供日出热气球之旅。当前价格见热气球页面，并在预订时确认。" },
    it: { question: "Quanto costa la mongolfiera?", answer: "Offriamo il volo all’alba quasi a prezzo di costo. Il prezzo attuale è indicato nella pagina dedicata e confermato al momento della prenotazione." },
  },
];

const ITINERARY = {
  en: [1, 2, 3].map((d) => ({ title: `[Day ${d} title]`, text: "[Activities for this day, to be confirmed by the company]" })),
  ar: [1, 2, 3].map((d) => ({ title: `[عنوان اليوم ${d}]`, text: "[أنشطة هذا اليوم، قيد التأكيد من الشركة]" })),
};

const SAMPLE_POST = {
  en: {
    title: "Planning a sunrise hot air balloon flight",
    excerpt: "What to expect, what to wear and how to make the most of an early-morning flight over the Nile.",
    body: `Flying over temples and the Nile at sunrise is one of the most memorable things you can do in Egypt. Here is how to prepare.

## The early start
Balloon flights take off around sunrise, when the air is calm. Expect a very early pickup from your hotel, so plan a quiet evening before.

## What to wear
- Warm layers: mornings can be cold, then warm up quickly
- Comfortable closed shoes
- A hat once the sun is up

## Good to know
- Flights depend on the weather and can be moved to another morning for safety
- Bring your phone or camera with a strap
- Listen to the pilot’s landing instructions

[Sample article. Edit or replace it from the dashboard → Travel guides.]`,
  },
  ar: {
    title: "التخطيط لرحلة البالون مع شروق الشمس",
    excerpt: "ماذا تتوقع، وماذا ترتدي، وكيف تستمتع برحلة الصباح الباكر فوق النيل.",
  },
};

// Keys that now live on their own records (packages, experiences, …) instead of the texts table.
const ENTITY_KEY = /^(pk\.(basic|p2|p3)\.|pk\.inc|exp\.[fcbk]\.|comp\.[fd]\.[td]|gal\.\d|opt\.(basic|p2|p3|balloon))/;

async function count(db: { execute: (q: ReturnType<typeof sql.raw>) => Promise<unknown> }, table: string) {
  const [rows] = (await db.execute(sql.raw(`SELECT COUNT(*) AS n FROM \`${table}\``))) as unknown as [
    { n: number }[],
  ];
  return Number(rows[0].n);
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const conn = await mysql.createConnection({ uri: url, charset: "utf8mb4" });
  const db = drizzle(conn);

  // Texts: add any missing key/language (never overwrites edits made in the dashboard).
  {
    const rows = [];
    for (const l of LOCALES)
      for (const [key, value] of Object.entries(tr[l]))
        if (!ENTITY_KEY.test(key)) rows.push({ key, locale: l, value });
    const before = await count(db, "content");
    for (let i = 0; i < rows.length; i += 200)
      await db.insert(s.content).values(rows.slice(i, i + 200)).onDuplicateKeyUpdate({ set: { key: sql`\`key\`` } });
    const added = (await count(db, "content")) - before;
    console.log(`✓ content: ${added} new texts (${rows.length} total)`);
  }

  if ((await count(db, "settings")) === 0) {
    await db.insert(s.settings).values([
      { key: "brandName", value: "Your Logo" },
      { key: "showPrototypeBanner", value: "1" },
      { key: "heroImage", value: img("1539768942893-daf53e448371", 2000) },
      { key: "complimentaryImage", value: img("1684100096410-fd39cdff91a3", 1000) },
      { key: "balloonImage", value: img("1777672351237-48a2a105c150", 2000) },
      { key: "balloonPrice", value: "" },
      { key: "currency", value: "USD" },
      { key: "phone", value: "" },
      { key: "whatsapp", value: "" },
      { key: "email", value: "" },
      { key: "address", value: "" },
      { key: "instagram", value: "" },
      { key: "facebook", value: "" },
      { key: "tiktok", value: "" },
      { key: "footerCredit", value: "Design by SEWELAMX" },
    ]);
    console.log("✓ settings");
  }

  if ((await count(db, "packages")) === 0) {
    await db.insert(s.packages).values([
      {
        slug: "basic",
        imageUrl: img("1553913861-c0fddf2619ee", 1000),
        featured: true,
        tag: "new",
        inclusions: list("pk.inc1", "pk.inc2"),
        i18n: i18n({ name: "pk.basic.name", description: "pk.basic.desc", freeLine: "pk.basic.free" }),
        sort: 1,
      },
      {
        slug: "package-2",
        imageUrl: img("1629468855534-450d7c4c5f72", 1000),
        tag: "placeholder",
        inclusions: list("pk.inc1", "pk.inc2", "pk.inc3"),
        i18n: i18n({ name: "pk.p2.name", description: "pk.p2.desc" }),
        sort: 2,
      },
      {
        slug: "package-3",
        imageUrl: img("1541769740-098e80269166", 1000),
        tag: "placeholder",
        inclusions: list("pk.inc1", "pk.inc2", "pk.inc3"),
        i18n: i18n({ name: "pk.p3.name", description: "pk.p3.desc" }),
        sort: 3,
      },
    ]);
    console.log("✓ packages");
  }

  if ((await count(db, "experiences")) === 0) {
    await db.insert(s.experiences).values([
      { slug: "felucca", imageUrl: img("1702909171874-f003a93bc66c", 1000), badge: "complimentary", linkTarget: "#complimentary", i18n: i18n({ title: "exp.f.t", description: "exp.f.d" }), sort: 1 },
      { slug: "nile-cruise", imageUrl: img("1778402153163-fc9a5fd0131a", 1000), badge: "none", linkTarget: "#complimentary", i18n: i18n({ title: "exp.c.t", description: "exp.c.d" }), sort: 2 },
      { slug: "hot-air-balloon", imageUrl: img("1648139210607-7b30b1034830", 1000), badge: "optional", linkTarget: "#balloon", i18n: i18n({ title: "exp.b.t", description: "exp.b.d" }), sort: 3 },
      { slug: "culture", imageUrl: img("1762858279425-ed77c08d7a1c", 1000), badge: "tbc", linkTarget: "#gallery", i18n: i18n({ title: "exp.k.t", description: "exp.k.d" }), sort: 4 },
    ]);
    console.log("✓ experiences");
  }

  if ((await count(db, "extras")) === 0) {
    await db.insert(s.extras).values([
      { icon: "sail", badge: "complimentary", i18n: i18n({ title: "comp.f.t", description: "comp.f.d" }), sort: 1 },
      {
        icon: "water",
        badge: "free",
        i18n: merge(i18n({ title: "comp.d.t", description: "comp.d.d" }, stripPh), phText("comp.d.d")),
        sort: 2,
      },
    ]);
    console.log("✓ extras");
  }

  if ((await count(db, "gallery")) === 0) {
    const g: [string, "normal" | "large" | "tall" | "wide", string, number][] = [
      ["1568322445389-f64ac2515020", "large", "gal.1", 1200],
      ["1761351108766-8ddf19b835ac", "normal", "gal.2", 800],
      ["1761560673311-609d646f18a3", "tall", "gal.3", 800],
      ["1662567819563-0a5bf182f3a8", "normal", "gal.4", 800],
      ["1559738933-d69ac3ff674b", "normal", "gal.5", 800],
      ["1648139210540-7413f5a6523f", "normal", "gal.6", 800],
      ["1778402153163-fc9a5fd0131a", "wide", "gal.7", 1400],
    ];
    await db.insert(s.gallery).values(
      g.map(([id, size, key, w], i) => ({ imageUrl: img(id, w), size, i18n: i18n({ caption: key }), sort: i + 1 })),
    );
    console.log("✓ gallery");
  }

  if ((await count(db, "faqs")) === 0) {
    await db.insert(s.faqs).values(FAQS.map((f, i) => ({ i18n: f, sort: i + 1 })));
    console.log("✓ faqs");
  }

  if ((await count(db, "posts")) === 0) {
    await db.insert(s.posts).values({
      slug: "sunrise-balloon-flight-luxor",
      coverUrl: img("1648139210540-7413f5a6523f", 1600),
      status: "published",
      publishedAt: new Date(),
      i18n: SAMPLE_POST,
    });
    console.log("✓ sample travel guide");
  }

  // Detail-page placeholders for packages that don't have them yet
  await db.execute(sql`UPDATE packages SET itinerary = ${JSON.stringify(ITINERARY)} WHERE itinerary IS NULL`);
  await db.execute(sql`UPDATE packages SET excluded = ${JSON.stringify({ en: ["[Not included: to be confirmed]"], ar: ["[غير مشمول: قيد التأكيد]"] })} WHERE excluded IS NULL`);

  if ((await count(db, "users")) === 0) {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
      console.warn("! ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin user created (run `npm run admin:create` later)");
    } else {
      await db.insert(s.users).values({
        name: "Admin",
        email: email.toLowerCase(),
        passwordHash: await bcrypt.hash(password, 10),
        role: "admin",
      });
      console.log(`✓ admin user: ${email}`);
    }
  }

  await conn.end();
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

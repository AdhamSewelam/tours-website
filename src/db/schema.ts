import {
  mysqlTable,
  int,
  varchar,
  text,
  boolean,
  decimal,
  timestamp,
  date,
  datetime,
  mysqlEnum,
  uniqueIndex,
  index,
  customType,
} from "drizzle-orm/mysql-core";

/**
 * JSON column that works on both MySQL 8 and MariaDB (Hostinger).
 * MariaDB stores JSON as LONGTEXT and returns strings, so parse when needed.
 */
const jsonCol = <T>(name: string) =>
  customType<{ data: T; driverData: string }>({
    dataType: () => "json",
    toDriver: (v) => JSON.stringify(v),
    fromDriver: (v) => (typeof v === "string" ? (JSON.parse(v) as T) : (v as unknown as T)),
  })(name);

/** Per-language text fields, e.g. { en: { name: "Basic" }, ar: { name: "..." } } */
export type I18nFields<F extends string> = Partial<Record<string, Partial<Record<F, string>>>>;

export type PackageFields = "name" | "description" | "freeLine" | "duration" | "accommodation" | "excursions" | "body" | "seoTitle" | "seoDescription";
export type ExperienceFields = "title" | "description" | "body" | "duration" | "location" | "seoTitle" | "seoDescription";
export type ExtraFields = "title" | "description" | "note";
export type GalleryFields = "caption";
export type FaqFields = "question" | "answer";
export type PostFields = "title" | "excerpt" | "body" | "seoTitle" | "seoDescription";
export type SitePageFields = "title" | "body" | "seoTitle" | "seoDescription";

/** One itinerary day per entry, per language. */
export type ItineraryDay = { title: string; text: string };

export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 190 }).notNull(),
    passwordHash: varchar("password_hash", { length: 100 }).notNull(),
    role: mysqlEnum("role", ["admin", "editor"]).notNull().default("editor"),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_uq").on(t.email)],
);

/** Key/value site settings: brand name, contact details, social links, hero image… */
export const settings = mysqlTable("settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  value: text("value").notNull(),
});

/** UI texts for every language (headings, buttons, labels). */
export const content = mysqlTable(
  "content",
  {
    id: int("id").autoincrement().primaryKey(),
    key: varchar("key", { length: 80 }).notNull(),
    locale: varchar("locale", { length: 5 }).notNull(),
    value: text("value").notNull(),
  },
  (t) => [uniqueIndex("content_key_locale_uq").on(t.key, t.locale)],
);

export const packages = mysqlTable("packages", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull(),
  imageUrl: varchar("image_url", { length: 500 }).notNull().default(""),
  priceFrom: decimal("price_from", { precision: 10, scale: 2 }),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  priceIsExample: boolean("price_is_example").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  tag: mysqlEnum("tag", ["none", "new", "placeholder", "popular"]).notNull().default("none"),
  /** Inclusions per language: { en: ["...", "..."], ar: [...] } */
  inclusions: jsonCol<Partial<Record<string, string[]>>>("inclusions").notNull(),
  i18n: jsonCol<I18nFields<PackageFields>>("i18n").notNull(),
  /** Not included per language */
  excluded: jsonCol<Partial<Record<string, string[]>>>("excluded"),
  itinerary: jsonCol<Partial<Record<string, ItineraryDay[]>>>("itinerary"),
  /** Extra photo URLs for the detail page */
  photos: jsonCol<string[]>("photos"),
  sort: int("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const experiences = mysqlTable("experiences", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull(),
  imageUrl: varchar("image_url", { length: 500 }).notNull().default(""),
  badge: mysqlEnum("badge", ["none", "complimentary", "free", "optional", "tbc"]).notNull().default("none"),
  linkTarget: varchar("link_target", { length: 80 }).notNull().default("#complimentary"),
  priceFrom: decimal("price_from", { precision: 10, scale: 2 }),
  i18n: jsonCol<I18nFields<ExperienceFields>>("i18n").notNull(),
  /** Highlights per language */
  highlights: jsonCol<Partial<Record<string, string[]>>>("highlights"),
  photos: jsonCol<string[]>("photos"),
  sort: int("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

/** Complimentary extras (felucca, bottled water…) shown in the "free" section. */
export const extras = mysqlTable("extras", {
  id: int("id").autoincrement().primaryKey(),
  icon: varchar("icon", { length: 30 }).notNull().default("gift"),
  badge: mysqlEnum("badge", ["complimentary", "free"]).notNull().default("free"),
  i18n: jsonCol<I18nFields<ExtraFields>>("i18n").notNull(),
  sort: int("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const gallery = mysqlTable("gallery", {
  id: int("id").autoincrement().primaryKey(),
  imageUrl: varchar("image_url", { length: 500 }).notNull(),
  size: mysqlEnum("size", ["normal", "large", "tall", "wide"]).notNull().default("normal"),
  i18n: jsonCol<I18nFields<GalleryFields>>("i18n").notNull(),
  sort: int("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const faqs = mysqlTable("faqs", {
  id: int("id").autoincrement().primaryKey(),
  i18n: jsonCol<I18nFields<FaqFields>>("i18n").notNull(),
  sort: int("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const posts = mysqlTable(
  "posts",
  {
    id: int("id").autoincrement().primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    coverUrl: varchar("cover_url", { length: 500 }).notNull().default(""),
    i18n: jsonCol<I18nFields<PostFields>>("i18n").notNull(),
    status: mysqlEnum("status", ["draft", "published"]).notNull().default("draft"),
    publishedAt: datetime("published_at", { mode: "date" }),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (t) => [uniqueIndex("posts_slug_uq").on(t.slug), index("posts_status_idx").on(t.status, t.publishedAt)],
);

/** Policy and info pages: privacy, terms, cancellation, cookies… */
export const sitePages = mysqlTable(
  "site_pages",
  {
    id: int("id").autoincrement().primaryKey(),
    slug: varchar("slug", { length: 80 }).notNull(),
    i18n: jsonCol<I18nFields<SitePageFields>>("i18n").notNull(),
    inFooter: boolean("in_footer").notNull().default(true),
    sort: int("sort").notNull().default(0),
    active: boolean("active").notNull().default(true),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (t) => [uniqueIndex("site_pages_slug_uq").on(t.slug)],
);

export const bookings = mysqlTable(
  "bookings",
  {
    id: int("id").autoincrement().primaryKey(),
    item: varchar("item", { length: 160 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    contact: varchar("contact", { length: 190 }).notNull(),
    email: varchar("email", { length: 190 }),
    phone: varchar("phone", { length: 40 }),
    travelDate: date("travel_date", { mode: "string" }),
    guests: int("guests").notNull().default(1),
    message: text("message"),
    locale: varchar("locale", { length: 5 }).notNull().default("en"),
    status: mysqlEnum("status", ["new", "contacted", "confirmed", "cancelled"]).notNull().default("new"),
    notes: text("notes"),
    // Online payment (PayPal)
    amountDue: decimal("amount_due", { precision: 10, scale: 2 }),
    currency: varchar("currency", { length: 3 }).notNull().default("USD"),
    payToken: varchar("pay_token", { length: 40 }),
    paymentStatus: mysqlEnum("payment_status", ["unpaid", "paid", "refunded"]).notNull().default("unpaid"),
    paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }),
    paypalOrderId: varchar("paypal_order_id", { length: 64 }),
    paypalCaptureId: varchar("paypal_capture_id", { length: 64 }),
    payerEmail: varchar("payer_email", { length: 190 }),
    paidAt: datetime("paid_at", { mode: "string" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("bookings_status_idx").on(t.status), index("bookings_created_idx").on(t.createdAt), uniqueIndex("bookings_pay_token_idx").on(t.payToken)],
);

export type User = typeof users.$inferSelect;
export type Package = typeof packages.$inferSelect;
export type Experience = typeof experiences.$inferSelect;
export type Extra = typeof extras.$inferSelect;
export type GalleryItem = typeof gallery.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Faq = typeof faqs.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type SitePage = typeof sitePages.$inferSelect;

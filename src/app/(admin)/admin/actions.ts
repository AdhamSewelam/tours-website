"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ensureDatabase } from "@/lib/setup";
import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, schema as s } from "@/db";
import { signSession, cookieOptions, SESSION_COOKIE } from "@/lib/auth";
import { requireSession, refreshSite, readI18n, readLists, readItinerary, readPhotos, str, num, bool } from "@/lib/admin";
import { LOCALE_CODES } from "@/lib/i18n";
import { SETTING_KEYS, BOOL_SETTINGS } from "@/lib/admin-constants";
import { ADMIN_LANG_COOKIE } from "@/lib/admin-i18n";

/* ---------------- Auth ---------------- */

export async function login(_: unknown, fd: FormData) {
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  await ensureDatabase();
  const [u] = await db.select().from(s.users).where(eq(s.users.email, email));
  // Always run bcrypt so response time doesn't reveal whether the email exists.
  const ok = await bcrypt.compare(password, u?.passwordHash ?? "$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");
  if (!u || !ok || !u.active) return { error: "Wrong email or password.", email };
  const token = await signSession({ uid: u.id, role: u.role, name: u.name, email: u.email });
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions);
  const next = str(fd, "next");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* ---------------- Packages ---------------- */

export async function savePackage(fd: FormData) {
  await requireSession();
  const id = num(fd, "id");
  const price = str(fd, "priceFrom");
  const values = {
    slug: str(fd, "slug").toLowerCase().replace(/[^a-z0-9-]+/g, "-") || `package-${Date.now()}`,
    imageUrl: str(fd, "imageUrl"),
    priceFrom: price ? String(Number(price)) : null,
    currency: (str(fd, "currency") || "USD").toUpperCase().slice(0, 3),
    priceIsExample: bool(fd, "priceIsExample"),
    featured: bool(fd, "featured"),
    tag: (str(fd, "tag") || "none") as "none" | "new" | "placeholder" | "popular",
    inclusions: readLists(fd, "inc"),
    excluded: readLists(fd, "exc"),
    itinerary: readItinerary(fd),
    photos: readPhotos(fd),
    i18n: readI18n(fd, ["name", "description", "body", "freeLine", "duration", "accommodation", "excursions"] as const),
    sort: num(fd, "sort"),
    active: bool(fd, "active"),
  };
  if (id) await db.update(s.packages).set(values).where(eq(s.packages.id, id));
  else await db.insert(s.packages).values(values);
  refreshSite();
  revalidatePath("/admin/packages");
  redirect("/admin/packages?saved=1");
}

export async function deletePackage(fd: FormData) {
  await requireSession();
  await db.delete(s.packages).where(eq(s.packages.id, num(fd, "id")));
  refreshSite();
  redirect("/admin/packages?deleted=1");
}

/* ---------------- Experiences ---------------- */

export async function saveExperience(fd: FormData) {
  await requireSession();
  const id = num(fd, "id");
  const values = {
    slug: str(fd, "slug").toLowerCase().replace(/[^a-z0-9-]+/g, "-") || `experience-${Date.now()}`,
    imageUrl: str(fd, "imageUrl"),
    badge: (str(fd, "badge") || "none") as "none" | "complimentary" | "free" | "optional" | "tbc",
    linkTarget: str(fd, "linkTarget") || "#experiences",
    priceFrom: str(fd, "priceFrom") ? String(Number(str(fd, "priceFrom"))) : null,
    i18n: readI18n(fd, ["title", "description", "body", "duration", "location"] as const),
    highlights: readLists(fd, "hl"),
    photos: readPhotos(fd),
    sort: num(fd, "sort"),
    active: bool(fd, "active"),
  };
  if (id) await db.update(s.experiences).set(values).where(eq(s.experiences.id, id));
  else await db.insert(s.experiences).values(values);
  refreshSite();
  revalidatePath("/admin/experiences");
  redirect("/admin/experiences?saved=1");
}

export async function deleteExperience(fd: FormData) {
  await requireSession();
  await db.delete(s.experiences).where(eq(s.experiences.id, num(fd, "id")));
  refreshSite();
  redirect("/admin/experiences?deleted=1");
}

/* ---------------- Complimentary extras ---------------- */

export async function saveExtra(fd: FormData) {
  await requireSession();
  const id = num(fd, "id");
  const values = {
    icon: str(fd, "icon") || "gift",
    badge: (str(fd, "badge") || "free") as "complimentary" | "free",
    i18n: readI18n(fd, ["title", "description", "note"] as const),
    sort: num(fd, "sort"),
    active: bool(fd, "active"),
  };
  if (id) await db.update(s.extras).set(values).where(eq(s.extras.id, id));
  else await db.insert(s.extras).values(values);
  refreshSite();
  revalidatePath("/admin/extras");
  redirect("/admin/extras?saved=1");
}

export async function deleteExtra(fd: FormData) {
  await requireSession();
  await db.delete(s.extras).where(eq(s.extras.id, num(fd, "id")));
  refreshSite();
  redirect("/admin/extras?deleted=1");
}

/* ---------------- Gallery ---------------- */

export async function saveGallery(fd: FormData) {
  await requireSession();
  const id = num(fd, "id");
  const values = {
    imageUrl: str(fd, "imageUrl"),
    size: (str(fd, "size") || "normal") as "normal" | "large" | "tall" | "wide",
    i18n: readI18n(fd, ["caption"] as const),
    sort: num(fd, "sort"),
    active: bool(fd, "active"),
  };
  if (!values.imageUrl) redirect("/admin/gallery?error=image");
  if (id) await db.update(s.gallery).set(values).where(eq(s.gallery.id, id));
  else await db.insert(s.gallery).values(values);
  refreshSite();
  revalidatePath("/admin/gallery");
  redirect("/admin/gallery?saved=1");
}

export async function deleteGallery(fd: FormData) {
  await requireSession();
  await db.delete(s.gallery).where(eq(s.gallery.id, num(fd, "id")));
  refreshSite();
  redirect("/admin/gallery?deleted=1");
}

/* ---------------- Bookings ---------------- */

export async function updateBooking(fd: FormData) {
  await requireSession();
  const status = str(fd, "status") as "new" | "contacted" | "confirmed" | "cancelled";
  await db
    .update(s.bookings)
    .set({ status, notes: str(fd, "notes") || null })
    .where(eq(s.bookings.id, num(fd, "id")));
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

export async function deleteBooking(fd: FormData) {
  await requireSession("admin");
  await db.delete(s.bookings).where(eq(s.bookings.id, num(fd, "id")));
  revalidatePath("/admin/bookings");
}

/* ---------------- Site texts ---------------- */

/** Saves every `c.<key>.<locale>` input on the page. Empty = fall back to English. */
export async function saveContent(fd: FormData) {
  await requireSession();
  const back = str(fd, "back") || "/admin/content";
  for (const [name, raw] of fd.entries()) {
    if (!name.startsWith("c.")) continue;
    const i = name.lastIndexOf(".");
    const key = name.slice(2, i);
    const locale = name.slice(i + 1);
    if (!(LOCALE_CODES as string[]).includes(locale)) continue;
    const value = String(raw).trim();
    if (value) {
      await db
        .insert(s.content)
        .values({ key, locale, value })
        .onDuplicateKeyUpdate({ set: { value } });
    } else if (locale !== "en") {
      // English is the fallback for every language, so it can't be emptied.
      await db.delete(s.content).where(and(eq(s.content.key, key), eq(s.content.locale, locale)));
    }
  }
  refreshSite();
  redirect(`${back}${back.includes("?") ? "&" : "?"}saved=1`);
}

/* ---------------- Settings ---------------- */

export async function saveSettings(fd: FormData) {
  await requireSession("admin");
  for (const key of SETTING_KEYS) {
    const value = BOOL_SETTINGS.includes(key) ? (bool(fd, key) ? "1" : "0") : str(fd, key);
    await db.insert(s.settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } });
  }
  refreshSite();
  redirect("/admin/settings?saved=1");
}

/* ---------------- Users ---------------- */

export async function saveUser(fd: FormData) {
  const me = await requireSession("admin");
  const id = num(fd, "id");
  const email = str(fd, "email").toLowerCase();
  const name = str(fd, "name") || email;
  const role = (str(fd, "role") === "admin" ? "admin" : "editor") as "admin" | "editor";
  const active = bool(fd, "active");
  const password = str(fd, "password");
  if (!email.includes("@")) redirect("/admin/users?error=email");
  if (password && password.length < 8) redirect("/admin/users?error=password");

  if (id) {
    // You can't lock yourself out.
    const self = id === me.uid;
    await db
      .update(s.users)
      .set({
        name,
        email,
        role: self ? "admin" : role,
        active: self ? true : active,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      })
      .where(eq(s.users.id, id));
  } else {
    if (!password) redirect("/admin/users?error=password");
    const [dupe] = await db.select({ id: s.users.id }).from(s.users).where(eq(s.users.email, email));
    if (dupe) redirect("/admin/users?error=exists");
    await db.insert(s.users).values({ name, email, role, active, passwordHash: await bcrypt.hash(password, 10) });
  }
  redirect("/admin/users?saved=1");
}

export async function deleteUser(fd: FormData) {
  const me = await requireSession("admin");
  const id = num(fd, "id");
  if (id === me.uid) redirect("/admin/users?error=self");
  await db.delete(s.users).where(and(eq(s.users.id, id), ne(s.users.id, me.uid)));
  redirect("/admin/users?deleted=1");
}

/* ---------------- FAQ ---------------- */

export async function saveFaq(fd: FormData) {
  await requireSession();
  const id = num(fd, "id");
  const values = { i18n: readI18n(fd, ["question", "answer"] as const), sort: num(fd, "sort"), active: bool(fd, "active") };
  if (!values.i18n.en?.question) redirect(`/admin/faq/${id || "new"}?error=question`);
  if (id) await db.update(s.faqs).set(values).where(eq(s.faqs.id, id));
  else await db.insert(s.faqs).values(values);
  refreshSite();
  redirect("/admin/faq?saved=1");
}

export async function deleteFaq(fd: FormData) {
  await requireSession();
  await db.delete(s.faqs).where(eq(s.faqs.id, num(fd, "id")));
  refreshSite();
  redirect("/admin/faq?deleted=1");
}

/* ---------------- Travel guides (blog) ---------------- */

export async function savePost(fd: FormData) {
  await requireSession();
  const id = num(fd, "id");
  const i18n = readI18n(fd, ["title", "excerpt", "body"] as const);
  const title = i18n.en?.title ?? "";
  if (!title) redirect(`/admin/blog/${id || "new"}?error=title`);
  const slug =
    (str(fd, "slug") || title)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 110) || `guide-${Date.now()}`;
  const status = str(fd, "status") === "published" ? "published" : "draft";
  const [dupe] = await db.select({ id: s.posts.id }).from(s.posts).where(and(eq(s.posts.slug, slug), ne(s.posts.id, id || 0)));
  if (dupe) redirect(`/admin/blog/${id || "new"}?error=slug`);
  const [current] = id ? await db.select().from(s.posts).where(eq(s.posts.id, id)) : [undefined];
  const values = {
    slug,
    coverUrl: str(fd, "coverUrl"),
    i18n,
    status: status as "draft" | "published",
    publishedAt: status === "published" ? current?.publishedAt ?? new Date() : current?.publishedAt ?? null,
  };
  if (id) await db.update(s.posts).set(values).where(eq(s.posts.id, id));
  else await db.insert(s.posts).values(values);
  refreshSite();
  redirect("/admin/blog?saved=1");
}

export async function deletePost(fd: FormData) {
  await requireSession();
  await db.delete(s.posts).where(eq(s.posts.id, num(fd, "id")));
  refreshSite();
  redirect("/admin/blog?deleted=1");
}

/* ---------------- Dashboard language ---------------- */

export async function setAdminLang(fd: FormData) {
  const lang = str(fd, "lang") === "ar" ? "ar" : "en";
  (await cookies()).set(ADMIN_LANG_COOKIE, lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
  const back = str(fd, "back");
  redirect(back.startsWith("/admin") ? back : "/admin");
}

/* ---------------- Policies & pages ---------------- */

export async function saveSitePage(fd: FormData) {
  await requireSession();
  const id = num(fd, "id");
  const i18n = readI18n(fd, ["title", "body"] as const);
  if (!i18n.en?.title) redirect(`/admin/policies/${id || "new"}?error=title`);
  const slug =
    (str(fd, "slug") || i18n.en!.title!)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 70) || `page-${Date.now()}`;
  const [dupe] = await db.select({ id: s.sitePages.id }).from(s.sitePages).where(and(eq(s.sitePages.slug, slug), ne(s.sitePages.id, id || 0)));
  if (dupe) redirect(`/admin/policies/${id || "new"}?error=slug`);
  const values = { slug, i18n, inFooter: bool(fd, "inFooter"), sort: num(fd, "sort"), active: bool(fd, "active") };
  if (id) await db.update(s.sitePages).set(values).where(eq(s.sitePages.id, id));
  else await db.insert(s.sitePages).values(values);
  refreshSite();
  redirect("/admin/policies?saved=1");
}

export async function deleteSitePage(fd: FormData) {
  await requireSession("admin");
  await db.delete(s.sitePages).where(eq(s.sitePages.id, num(fd, "id")));
  refreshSite();
  redirect("/admin/policies?deleted=1");
}

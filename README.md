# Egypt Tours website

Next.js 15 (App Router) site for an Egypt tours & travel company, with:

- **Public website** in 11 languages (English, Arabic with right-to-left layout, German, French, Spanish, Italian, Portuguese, Russian, Turkish, Chinese, Japanese) at `/en`, `/ar`, `/de`, `/fr`, `/es`, `/it`, `/pt`, `/ru`, `/tr`, `/zh`, `/ja`. Visitors going to `/` are sent to their browser language.

  Pages (each under `/<language>`):

  | Page | Path |
  |---|---|
  | Home | `/en` |
  | Packages list + a page per package (overview, itinerary, included / not included, photos, booking card) | `/en/packages`, `/en/packages/basic` |
  | Experiences list + a page per experience | `/en/experiences`, `/en/experiences/hot-air-balloon` |
  | About | `/en/about` |
  | Contact (form, details, WhatsApp, Google map) | `/en/contact` |
  | Gallery | `/en/gallery` |
  | FAQ | `/en/faq` |
  | Travel guides (blog) + article pages | `/en/blog`, `/en/blog/<slug>` |

  Plus `sitemap.xml` (all pages in all languages) and `robots.txt`. Set `SITE_URL` (e.g. `https://amun.tours`) in production so these use your domain.
- **Dashboard** at `/admin` to manage packages, experiences, free extras, gallery, every site text in every language, bookings, settings and users.
- **MySQL** database (works with Hostinger's MySQL/MariaDB) through [Drizzle ORM](https://orm.drizzle.team).

```
src/
  app/(site)/[locale]/   public website (page, layout, booking server action)
  app/(admin)/admin/     dashboard pages + server actions
  components/            site + dashboard components
  db/schema.ts           database tables
  lib/                   data loading, auth, i18n helpers
drizzle/                 SQL migrations (generated)
scripts/                 migrate, seed, create-admin
```

## 1. Create the database on Hostinger

1. hPanel → **Databases → MySQL Databases** → create a database and a user. Note the database name, user and password (they look like `u123456789_tours`).
2. hPanel → **Databases → Remote MySQL** → add `%` as the host (any IP) and choose your database.
   Vercel's servers don't have fixed IP addresses, so the database must accept remote connections for the live site to work.
3. The **host** is shown on the Remote MySQL page (something like `srv1234.hstgr.io` or an IP address).

Your connection string is then:

```
mysql://USER:PASSWORD@HOST:3306/DATABASE
```

If the password contains special characters (`@ : / ? # %`), URL-encode them (e.g. `@` → `%40`).

## 2. Run it on your computer

Needs Node.js 20 or newer.

```bash
npm install
cp .env.example .env      # then fill in DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:setup          # creates the tables and fills them with the starting content + first admin
npm run dev               # http://localhost:3000
```

Dashboard: <http://localhost:3000/admin> with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

`npm run db:setup` is safe to run again: it adds new tables and any missing texts, and never overwrites what you edited in the dashboard. **Run it again after every update you pull from GitHub.**

### Demo content

A fresh database is filled with **Oser Tours demo content**: 4 packages with prices ($260–$1,690), itineraries and included / not included; 6 experiences (felucca free, Nile cruise $480, balloon $95, Karnak & Luxor $65, Abu Simbel $140, Giza $55); free extras (felucca, 2 bottles of water per person per day, hotel pick-up); gallery, FAQ, 3 travel guides and 3 policies (booking & cancellation, terms, privacy). Everything, including packages, experiences, FAQ, guides and policies, is translated into all 11 languages (`scripts/seed-data/content-i18n/`). Existing databases get the missing languages automatically on the next start, without touching texts you edited.

Already have a database with the old prototype content? Replace it with the demo content (bookings and users are kept):

```bash
npm run db:demo -- --yes
```

Everything is sample text and prices: change it in the dashboard before launch.

Create another admin or reset a forgotten password:

```bash
npm run admin:create -- someone@example.com "new-password" "Their Name"
```

## 3. Deploy on Hostinger (Node.js web app, from GitHub)

Needs a Business Web Hosting or Cloud plan.

1. **Database:** hPanel → **Databases → MySQL Databases** → create a database + user. Note the database name, user and password.
2. **App:** hPanel → **Websites → Add website → Node.js web app** → **Connect with GitHub** → pick `tours-website`, branch `main`.
3. **Build settings** (Next.js is detected automatically):
   - Framework: **Next.js** · Node.js version: **22** · Build command: `npm run build` · Output directory: `.next`
4. **Environment variables:**
   - `DATABASE_URL` = `mysql://USER:PASSWORD@127.0.0.1:3306/DATABASE` (host **127.0.0.1**, not localhost; encode symbols in the password, see `.env.example`)
   - `AUTH_SECRET` = a long random string (at least 32 characters)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` = the first dashboard login
   - `SITE_URL` = `https://osertours.com` (or the temporary Hostinger address until the domain is connected)
5. **Deploy.** Open the site once: on the first visit it creates the tables, fills the content and creates the admin account (takes a few seconds). Then log in at `/admin`.
6. **Domain:** connect osertours.com to the app in hPanel when it's bought.

Every push to `main` on GitHub redeploys automatically. New database changes in future updates are applied by the site itself on the next visit.

If something fails: the app's **Deployments** (build log) and **Runtime logs** in hPanel. "Access denied …@'::1'" means the host is `localhost` instead of `127.0.0.1`.

## SEO & Google

- Every page has its own title, description, canonical link, links to its 6 translations (hreflang), share image (Open Graph / Twitter) and structured data for Google (travel agency, tours with prices, breadcrumbs, articles, FAQ).
- `/sitemap.xml` lists every page in every language; `/robots.txt` points to it and keeps `/admin`, `/api` and payment links out of Google.
- **Dashboard → SEO & Google:** Google/Bing verification code, Google Analytics ID, Google titles and descriptions for each page and language, default share image, and a switch to hide the site from Google while testing.
- Packages, experiences, travel guides and policies have their own "Google title" and "Google description" fields on their edit page.

## Payments (PayPal)

- **Dashboard → Payments (PayPal):** mode Off / Test (sandbox) / Live, Client ID and Secret, deposit %.
- Off (default): no online payment; guests see "contact us on WhatsApp".
- With PayPal on, after a booking request for a package/experience with a price the guest can "Pay deposit now" (price × guests × deposit %).
- **Bookings:** enter an amount → "Create payment link" → send it on WhatsApp or email. Paid bookings show the amount, payer and PayPal ID and are confirmed automatically. "Mark as paid" records cash or bank transfers.
- The keys can also be set as environment variables `PAYPAL_MODE`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` (these override the dashboard).

## Dashboard guide

| Page | What it controls |
|---|---|
| Overview | New bookings, quick stats |
| Bookings | Every booking form submission; change status (new / contacted / confirmed / cancelled), add notes, WhatsApp link, download CSV for Excel |
| Packages | Name, short + full description, included / not included, day-by-day itinerary, comparison info, price, label, photos, order, show/hide (per language) |
| Experiences | Felucca, Nile cruise, balloon, culture… short + full description, highlights, duration, location, price, badge, photos, order |
| Free extras | The complimentary items (felucca, bottled water…) |
| Gallery | Photos, captions, size in the grid |
| FAQ | Questions and answers on the FAQ page |
| Travel guides | Write, publish or hide articles |
| Site texts | Every heading, button and sentence, in all 11 languages. Empty = shows English |
| Policies & pages | Booking & cancellation, terms, privacy… shown in the footer at `/policies/<link>`. Add your own pages too. **Samples: have them checked by a lawyer** |
| Settings *(admins)* | Brand name (first word = big logo text, the rest = small word under it, e.g. "Oser Tours"), show/hide the small word, contact details, social links, main photos, balloon price, prototype banner |
| Users *(admins)* | Add admins/editors, reset passwords, disable accounts |

Edits appear on the website immediately after saving.

**Photos** are pasted as links (Unsplash, your Hostinger file manager, etc.). Upload-from-computer can be added later (Vercel Blob or Hostinger storage).

## Changing the database structure

Edit `src/db/schema.ts`, then:

```bash
npm run db:generate   # writes a new SQL file in drizzle/
npm run db:migrate    # applies it to the database in DATABASE_URL
```

Commit the new file in `drizzle/` together with the schema change.

## Notes

- Bookings are protected against simple spam with a hidden field and a per-server rate limit.
- Admin sessions are signed cookies (7 days); passwords are hashed with bcrypt.
- Editors can manage content and bookings; only admins can change settings, manage users or delete bookings.

### Writing long texts in the dashboard

Full descriptions, FAQ answers and travel guides use simple formatting:

```
A blank line starts a new paragraph.

## A heading
### A smaller heading
- a bullet point
- another one
**bold words**
```

Itinerary: one day per line, `Day title | what happens that day`.

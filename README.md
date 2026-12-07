# Egypt Tours website

Next.js 15 (App Router) site for an Egypt tours & travel company, with:

- **Public website** in 6 languages (English, Arabic with right-to-left layout, German, French, Chinese, Italian) at `/en`, `/ar`, `/de`, `/fr`, `/zh`, `/it`. Visitors going to `/` are sent to their browser language.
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

`npm run db:setup` is safe to run again: it only fills tables that are empty.

Create another admin or reset a forgotten password:

```bash
npm run admin:create -- someone@example.com "new-password" "Their Name"
```

## 3. Deploy on Vercel

1. Vercel → **Add New → Project** → import this GitHub repository (framework: Next.js, no other settings needed).
2. **Settings → Environment Variables**, add for Production (and Preview if you want):
   - `DATABASE_URL`: your Hostinger connection string
   - `AUTH_SECRET`: a long random string (`openssl rand -base64 32`)
3. Deploy. Every push to `main` deploys again automatically.
4. Optional but recommended: **Settings → Functions → Function Region**: pick the region closest to your Hostinger server (Hostinger shows the server location in hPanel) so database calls are fast.

The tables must already exist (step 2 above run once against the Hostinger database). The build itself never connects to the database.

## Dashboard guide

| Page | What it controls |
|---|---|
| Overview | New bookings, quick stats |
| Bookings | Every booking form submission; change status (new / contacted / confirmed / cancelled), add notes, WhatsApp link, download CSV for Excel |
| Packages | Name, description, inclusions, comparison-table info, price, label, photo, order, show/hide (per language) |
| Experiences | Felucca, Nile cruise, balloon, culture cards… badge, photo, order. "Optional" ones also appear in the booking form |
| Free extras | The complimentary items (felucca, bottled water…) |
| Gallery | Photos, captions, size in the grid |
| Site texts | Every heading, button and sentence, in all 6 languages. Empty = shows English |
| Settings *(admins)* | Brand name, contact details, social links, main photos, balloon price, prototype banner |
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

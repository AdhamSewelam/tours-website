/**
 * Creates/updates the tables, fills an empty database with the Oser Tours starting
 * content and all site texts (6 languages), and creates the first admin account
 * from ADMIN_EMAIL / ADMIN_PASSWORD. Safe to run again.
 * (The website also does this by itself on its first request.)
 * To REPLACE existing content with the demo content, use `npm run db:demo -- --yes`.
 */
import "dotenv/config";
import { setupDatabase } from "../src/lib/setup";

setupDatabase(console.log)
  .then(() => console.log("Done."))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

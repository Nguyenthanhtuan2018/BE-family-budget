import { pgStore, ensureTables } from "./repositories/pgStore.js";
import { getDb } from "./db.js";
import dotenv from "dotenv";
dotenv.config();

const db = getDb();
if(!db){ console.error("[DB] DATABASE_URL not set"); process.exit(1); }

await ensureTables();
const store = pgStore(db);

const email = process.env.ADMIN_EMAIL || "admin@example.com";
const password = process.env.ADMIN_PASSWORD || "123456"; // CHANGE THIS IN PRODUCTION!

const user = await store.users.upsertAdmin(email, password);
console.log("[seed:admin] Upserted admin:", user);
process.exit(0);

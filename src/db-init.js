import { ensureTables } from "./repositories/pgStore.js";
import { testDb } from "./db.js";

const ok = await testDb();
if(!ok){ console.error("[DB] DATABASE_URL not set or connection failed."); process.exit(1); }
await ensureTables();
console.log("[DB] init done");
process.exit(0);
// src/repositories/pgStore.js
import bcrypt from "bcryptjs";

export function pgStore(db) {
  async function ensureTables() {
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        hashed_password TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        account_id TEXT,
        type TEXT NOT NULL CHECK (type IN ('income','expense','transfer')),
        amount NUMERIC NOT NULL,
        currency TEXT NOT NULL,
        occurred_at TEXT NOT NULL,
        note TEXT,
        shared JSONB,
        splits JSONB
      );
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS budgets (
        id TEXT PRIMARY KEY,
        month TEXT NOT NULL,
        category_id TEXT NOT NULL,
        amount NUMERIC NOT NULL
      );
    `);
  }

  function genId() {
    return Math.random().toString(36).slice(2);
  }

  return {
    async ensureTables() {
      await ensureTables();
    },

    // --- users (only seed helper for now) ---
    users: {
      async upsertAdmin(email, password) {
        if (!email || !password) throw new Error("email/password required");
        const hash = await bcrypt.hash(password, 10);
        const id = genId();
        const sql = `
          INSERT INTO users (id, email, role, hashed_password)
          VALUES ($1,$2,'admin',$3)
          ON CONFLICT (email) DO UPDATE
          SET role='admin', hashed_password=EXCLUDED.hashed_password
          RETURNING id, email, role, created_at;
        `;
        const { rows } = await db.query(sql, [id, email, hash]);
        return rows[0];
      },
    },

    transactions: {
      async list({ from, to }) {
        const c = [];
        const p = [];
        if (from) {
          p.push(from);
          c.push("occurred_at >= $" + p.length);
        }
        if (to) {
          p.push(to);
          c.push("occurred_at <= $" + p.length);
        }
        const where = c.length ? "WHERE " + c.join(" AND ") : "";
        const sql =
          "SELECT * FROM transactions " +
          where +
          " ORDER BY occurred_at DESC";
        const { rows } = await db.query(sql, p);
        return rows;
      },

      async create(body) {
        const req = ["type", "amount", "currency", "occurred_at"];
        for (const k of req) {
          if (body[k] == null || body[k] === "") throw new Error("Missing " + k);
        }
        const id = genId();
        const sql =
          "INSERT INTO transactions (id,account_id,type,amount,currency,occurred_at,note,shared,splits) " +
          "VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *";
        const params = [
          id,
          body.account_id || null,
          body.type,
          body.amount,
          body.currency,
          body.occurred_at,
          body.note || null,
          body.shared ? JSON.stringify(body.shared) : null,
          body.splits ? JSON.stringify(body.splits) : null,
        ];
        const { rows } = await db.query(sql, params);
        return rows[0];
      },
    },

    budgets: {
      async list({ month }) {
        const p = [];
        let w = "";
        if (month) {
          p.push(month);
          w = "WHERE month=$1";
        }
        const sql = "SELECT * FROM budgets " + w + " ORDER BY month DESC";
        const { rows } = await db.query(sql, p);
        return rows;
      },

      async upsert({ month, items }) {
        if (!month) throw new Error("month is required");
        await db.query("DELETE FROM budgets WHERE month=$1", [month]);
        const results = [];
        for (const it of items || []) {
          const id = genId();
          const { rows } = await db.query(
            "INSERT INTO budgets (id,month,category_id,amount) VALUES ($1,$2,$3,$4) RETURNING *",
            [id, month, it.category_id, it.amount]
          );
          results.push(rows[0]);
        }
        return { month, items: results };
      },
    },
  };
}

export async function ensureTables() {
  const { getDb } = await import("../db.js");
  const db = getDb();
  if (!db) {
    console.error("[DB] DATABASE_URL not set; cannot init PG tables.");
    process.exit(1);
  }
  const store = pgStore(db);
  await store.ensureTables();
}

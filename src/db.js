import pkg from "pg";
const { Pool } = pkg;
let pool = null;

export function getDb(){
  const url = process.env.DATABASE_URL;
  if(!url) return null;
  if(pool) return pool;
  pool = new Pool({
    connectionString: url,
    ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : undefined
  });
  return pool;
}

export async function testDb(){
  const db = getDb(); if(!db) return false;
  try{ await db.query("SELECT 1"); return true; }catch(e){ console.error("[DB] test fail:", e.message); return false; }
}
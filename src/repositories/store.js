import { getDb } from "../db.js";
import { memoryStore } from "./memoryStore.js";
import { pgStore } from "./pgStore.js";
let store = null;
export function getStore(){
  if(store) return store;
  const db = getDb();
  store = db ? pgStore(db) : memoryStore();
  console.log("[Store] Using", db ? "Postgres" : "in-memory");
  return store;
}
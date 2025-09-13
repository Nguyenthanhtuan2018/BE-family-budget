import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb } from "../db.js";

const router = Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "email and password are required" });

  const db = getDb();
  if (!db) return res.status(400).json({ error: "Auth requires DATABASE_URL configured" });

  try {
    const { rows } = await db.query("SELECT id, email, role, hashed_password FROM users WHERE email = $1 LIMIT 1", [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.hashed_password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET || "dev-secret-change-me", { expiresIn: process.env.JWT_EXPIRES || "7d" });

    return res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (e) {
    console.error("[auth/login]", e);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;

import { Router } from "express";
const router = Router();
router.get("/", (_req, res) => res.json({ ok: 1, ts: new Date().toISOString() }));
export default router;
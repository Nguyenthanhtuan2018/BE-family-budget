import { Router } from "express";
const router = Router();

router.get("/", async (req, res) => {
  const { month } = req.query;
  const items = await req.store.budgets.list({ month });
  res.json({ items });
});

router.post("/", async (req, res) => {
  try{
    const created = await req.store.budgets.upsert(req.body);
    res.status(201).json({ item: created });
  } catch(e){
    res.status(400).json({ error: e.message || "Bad Request" });
  }
});

export default router;
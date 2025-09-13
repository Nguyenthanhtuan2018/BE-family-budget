import { Router } from "express";
const router = Router();

router.get("/", async (req, res) => {
  const { from, to } = req.query;
  const items = await req.store.transactions.list({from, to});
  res.json({ items });
});

router.post("/", async (req, res) => {
  try{
    const created = await req.store.transactions.create(req.body);
    res.status(201).json({ item: created });
  } catch(e){
    res.status(400).json({ error: e.message || "Bad Request" });
  }
});

export default router;
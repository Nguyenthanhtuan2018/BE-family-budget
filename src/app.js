import express from "express";
import cors from "cors";
import { loadConfig } from "./config.js";
import { getStore } from "./repositories/store.js";
import healthRouter from "./routes/health.js";
import authRouter from "./routes/auth.js";
import transactionsRouter from "./routes/transactions.js";
import budgetsRouter from "./routes/budgets.js";

loadConfig();
export const app = express();

// CORS (lock by env in prod)
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

app.use("/health", healthRouter);
app.use("/auth", authRouter);

// attach store (pg or memory)
app.use((req, _res, next) => { req.store = getStore(); next(); });

// routes
app.use("/api/transactions", transactionsRouter);
app.use("/api/budgets", budgetsRouter);

// 404
app.use((_req, res) => res.status(404).json({ error: "Not Found" }));
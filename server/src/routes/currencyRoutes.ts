import express, { Request, Response } from "express";
import {
  convertAmount,
  getExchangeRate,
} from "../controllers/currencyController";

const router = express.Router();

router.get("/rates", async (req, res) => {
  try {
    const base = (req.query.base as string) || "EUR";

    const data = await getExchangeRate(base);
    res.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

router.post("/convert", async (req, res) => {
  try {
    const { from, to, amount } = req.body;
    if (!from || !to || !amount) {
      res.status(400).json({ error: "from, to, amount is needed" });
      return;
    }
    const result = await convertAmount(from, to, amount);
    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

export default router;

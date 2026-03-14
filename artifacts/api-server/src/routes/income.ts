import { Router, type IRouter } from "express";
import {
  GetWeeklyIncomeResponse,
  GetIncomeSummaryResponse,
  GetIncomeByTickerResponse,
} from "@workspace/api-zod";
import { mockWeeklyIncome, mockIncomeSummary, mockTickerPerformance } from "../lib/mockData.js";

const router: IRouter = Router();

router.get("/weekly", async (req, res) => {
  const rawWeeks = req.query.weeks;
  const weeks = rawWeeks ? Number(rawWeeks) : 12;
  const safeWeeks = isNaN(weeks) ? 12 : weeks;
  const sliced = mockWeeklyIncome.slice(-safeWeeks);

  const data = GetWeeklyIncomeResponse.parse({
    weeks: sliced,
    usingMockData: true,
  });
  res.json(data);
});

router.get("/by-ticker", async (req, res) => {
  const raw = req.query.period as string | undefined;
  const period = raw === "3y" || raw === "5y" ? raw : "1y";
  const tickers = mockTickerPerformance[period];
  const totalAllTickers = tickers.reduce((s, t) => s + t.grandTotal, 0);

  const data = GetIncomeByTickerResponse.parse({
    tickers,
    period,
    totalAllTickers,
    usingMockData: true,
  });
  res.json(data);
});

router.get("/summary", async (_req, res) => {
  const data = GetIncomeSummaryResponse.parse({
    ...mockIncomeSummary,
    usingMockData: true,
  });
  res.json(data);
});

export default router;

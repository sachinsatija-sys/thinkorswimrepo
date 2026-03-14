import { Router, type IRouter } from "express";
import {
  GetStockPositionsResponse,
  GetOptionPositionsResponse,
} from "@workspace/api-zod";
import { isConnected, getAccessToken } from "./schwab.js";
import { mockStockPositions, mockOptionPositions } from "../lib/mockData.js";

const router: IRouter = Router();

async function fetchSchwabPositions(accessToken: string) {
  const res = await fetch("https://api.schwabapi.com/trader/v1/accounts?fields=positions", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) throw new Error(`Schwab API error: ${res.status}`);

  const accounts = await res.json() as Array<{
    securitiesAccount?: {
      positions?: Array<{
        instrument?: {
          symbol?: string;
          description?: string;
          assetType?: string;
          putCall?: string;
          strikePrice?: number;
          expirationDate?: string;
        };
        longQuantity?: number;
        shortQuantity?: number;
        averagePrice?: number;
        marketValue?: number;
        currentDayProfitLoss?: number;
        currentDayProfitLossPercentage?: number;
      }>;
    };
  }>;

  const positions = accounts[0]?.securitiesAccount?.positions || [];
  return positions;
}

router.get("/stocks", async (_req, res) => {
  if (!isConnected()) {
    const totalMarketValue = mockStockPositions.reduce((s, p) => s + p.marketValue, 0);
    const totalGainLoss = mockStockPositions.reduce((s, p) => s + p.gainLoss, 0);

    const data = GetStockPositionsResponse.parse({
      positions: mockStockPositions,
      totalMarketValue,
      totalGainLoss,
      usingMockData: true,
    });
    return res.json(data);
  }

  try {
    const token = getAccessToken()!;
    const rawPositions = await fetchSchwabPositions(token);

    const stockPositions = rawPositions
      .filter((p) => p.instrument?.assetType === "EQUITY")
      .map((p) => {
        const qty = (p.longQuantity || 0) - (p.shortQuantity || 0);
        const avgCost = p.averagePrice || 0;
        const marketValue = p.marketValue || 0;
        const gainLoss = marketValue - avgCost * Math.abs(qty);
        const gainLossPct = avgCost > 0 ? (gainLoss / (avgCost * Math.abs(qty))) * 100 : 0;
        const currentPrice = Math.abs(qty) > 0 ? marketValue / Math.abs(qty) : 0;

        return {
          symbol: p.instrument?.symbol || "",
          description: p.instrument?.description || "",
          quantity: qty,
          averageCost: avgCost,
          currentPrice,
          marketValue,
          gainLoss,
          gainLossPct,
          coveredCallEligible: qty >= 100,
        };
      });

    const totalMarketValue = stockPositions.reduce((s, p) => s + p.marketValue, 0);
    const totalGainLoss = stockPositions.reduce((s, p) => s + p.gainLoss, 0);

    const data = GetStockPositionsResponse.parse({
      positions: stockPositions,
      totalMarketValue,
      totalGainLoss,
      usingMockData: false,
    });
    res.json(data);
  } catch (err) {
    console.error("Error fetching stock positions:", err);
    res.status(500).json({ error: "Failed to fetch positions from Schwab" });
  }
});

router.get("/options", async (_req, res) => {
  if (!isConnected()) {
    const totalOpenPremium = mockOptionPositions.reduce((s, p) => s + p.openPremium, 0);
    const totalCurrentValue = mockOptionPositions.reduce((s, p) => s + p.currentValue, 0);
    const totalUnrealizedPL = mockOptionPositions.reduce((s, p) => s + p.unrealizedPL, 0);

    const data = GetOptionPositionsResponse.parse({
      positions: mockOptionPositions,
      totalOpenPremium,
      totalCurrentValue,
      totalUnrealizedPL,
      usingMockData: true,
    });
    return res.json(data);
  }

  try {
    const token = getAccessToken()!;
    const rawPositions = await fetchSchwabPositions(token);
    const today = new Date();

    const optionPositions = rawPositions
      .filter((p) => p.instrument?.assetType === "OPTION")
      .map((p) => {
        const qty = (p.longQuantity || 0) - (p.shortQuantity || 0);
        const isShort = qty < 0;
        const putCall = p.instrument?.putCall || "PUT";
        const expirationDate = p.instrument?.expirationDate?.split("T")[0] || "";
        const expDate = new Date(expirationDate);
        const daysToExpiry = Math.max(0, Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

        let optionType: "CSP" | "CC" | "OTHER" = "OTHER";
        if (isShort && putCall === "PUT") optionType = "CSP";
        else if (isShort && putCall === "CALL") optionType = "CC";

        const openPremium = Math.abs(p.averagePrice || 0) * Math.abs(qty) * 100;
        const currentValue = Math.abs(p.marketValue || 0);
        const unrealizedPL = isShort ? openPremium - currentValue : currentValue - openPremium;
        const unrealizedPLPct = openPremium > 0 ? (unrealizedPL / openPremium) * 100 : 0;

        let status: "OPEN" | "EXPIRING_SOON" | "IN_THE_MONEY" = "OPEN";
        if (daysToExpiry <= 7) status = "EXPIRING_SOON";

        return {
          symbol: p.instrument?.symbol || "",
          underlying: p.instrument?.symbol?.split(" ")[0] || "",
          optionType,
          strikePrice: p.instrument?.strikePrice || 0,
          expirationDate,
          daysToExpiry,
          quantity: qty,
          openPremium,
          currentValue,
          unrealizedPL,
          unrealizedPLPct,
          delta: null,
          status,
        };
      });

    const totalOpenPremium = optionPositions.reduce((s, p) => s + p.openPremium, 0);
    const totalCurrentValue = optionPositions.reduce((s, p) => s + p.currentValue, 0);
    const totalUnrealizedPL = optionPositions.reduce((s, p) => s + p.unrealizedPL, 0);

    const data = GetOptionPositionsResponse.parse({
      positions: optionPositions,
      totalOpenPremium,
      totalCurrentValue,
      totalUnrealizedPL,
      usingMockData: false,
    });
    res.json(data);
  } catch (err) {
    console.error("Error fetching option positions:", err);
    res.status(500).json({ error: "Failed to fetch option positions from Schwab" });
  }
});

export default router;

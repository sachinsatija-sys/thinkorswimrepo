export const mockStockPositions = [
  {
    symbol: "AAPL",
    description: "Apple Inc",
    quantity: 200,
    averageCost: 172.50,
    currentPrice: 181.25,
    marketValue: 36250,
    gainLoss: 1750,
    gainLossPct: 5.07,
    coveredCallEligible: true,
  },
  {
    symbol: "NVDA",
    description: "NVIDIA Corporation",
    quantity: 100,
    averageCost: 445.00,
    currentPrice: 512.80,
    marketValue: 51280,
    gainLoss: 6780,
    gainLossPct: 15.24,
    coveredCallEligible: true,
  },
  {
    symbol: "MSFT",
    description: "Microsoft Corporation",
    quantity: 100,
    averageCost: 385.00,
    currentPrice: 378.40,
    marketValue: 37840,
    gainLoss: -660,
    gainLossPct: -1.71,
    coveredCallEligible: true,
  },
  {
    symbol: "AMD",
    description: "Advanced Micro Devices",
    quantity: 300,
    averageCost: 142.00,
    currentPrice: 156.90,
    marketValue: 47070,
    gainLoss: 4470,
    gainLossPct: 10.49,
    coveredCallEligible: true,
  },
];

export const mockOptionPositions = [
  {
    symbol: "AAPL 250321P170",
    underlying: "AAPL",
    optionType: "CSP" as const,
    strikePrice: 170,
    expirationDate: "2025-03-21",
    daysToExpiry: 9,
    quantity: -2,
    openPremium: 310,
    currentValue: 94,
    unrealizedPL: 216,
    unrealizedPLPct: 69.68,
    delta: -0.18,
    status: "OPEN" as const,
  },
  {
    symbol: "NVDA 250321C520",
    underlying: "NVDA",
    optionType: "CC" as const,
    strikePrice: 520,
    expirationDate: "2025-03-21",
    daysToExpiry: 9,
    quantity: -1,
    openPremium: 485,
    currentValue: 312,
    unrealizedPL: 173,
    unrealizedPLPct: 35.67,
    delta: -0.42,
    status: "OPEN" as const,
  },
  {
    symbol: "MSFT 250321P375",
    underlying: "MSFT",
    optionType: "CSP" as const,
    strikePrice: 375,
    expirationDate: "2025-03-21",
    daysToExpiry: 9,
    quantity: -1,
    openPremium: 265,
    currentValue: 380,
    unrealizedPL: -115,
    unrealizedPLPct: -43.4,
    delta: -0.55,
    status: "IN_THE_MONEY" as const,
  },
  {
    symbol: "AMD 250328C160",
    underlying: "AMD",
    optionType: "CC" as const,
    strikePrice: 160,
    expirationDate: "2025-03-28",
    daysToExpiry: 16,
    quantity: -3,
    openPremium: 672,
    currentValue: 531,
    unrealizedPL: 141,
    unrealizedPLPct: 20.98,
    delta: -0.38,
    status: "OPEN" as const,
  },
  {
    symbol: "AAPL 250328P168",
    underlying: "AAPL",
    optionType: "CSP" as const,
    strikePrice: 168,
    expirationDate: "2025-03-28",
    daysToExpiry: 16,
    quantity: -2,
    openPremium: 224,
    currentValue: 128,
    unrealizedPL: 96,
    unrealizedPLPct: 42.86,
    delta: -0.14,
    status: "EXPIRING_SOON" as const,
  },
];

function buildWeek(weeksAgo: number): { weekLabel: string; weekStart: string; weekEnd: string } {
  const now = new Date("2025-03-12");
  const end = new Date(now);
  end.setDate(end.getDate() - weeksAgo * 7);
  const start = new Date(end);
  start.setDate(start.getDate() - 6);

  const fmt = (d: Date) => d.toISOString().split("T")[0];
  const weekLabel = `${fmt(start).slice(5)} – ${fmt(end).slice(5)}`;
  return { weekLabel, weekStart: fmt(start), weekEnd: fmt(end) };
}

export const mockWeeklyIncome = [
  { ...buildWeek(11), cspIncome: 412, ccIncome: 285, stockIncome: 0,   totalIncome: 697,  tradesCount: 5 },
  { ...buildWeek(10), cspIncome: 634, ccIncome: 490, stockIncome: 215, totalIncome: 1339, tradesCount: 7 },
  { ...buildWeek(9),  cspIncome: 285, ccIncome: 180, stockIncome: 0,   totalIncome: 465,  tradesCount: 4 },
  { ...buildWeek(8),  cspIncome: 890, ccIncome: 640, stockIncome: 340, totalIncome: 1870, tradesCount: 8 },
  { ...buildWeek(7),  cspIncome: 520, ccIncome: 310, stockIncome: 0,   totalIncome: 830,  tradesCount: 6 },
  { ...buildWeek(6),  cspIncome: 745, ccIncome: 525, stockIncome: 180, totalIncome: 1450, tradesCount: 7 },
  { ...buildWeek(5),  cspIncome: 310, ccIncome: 220, stockIncome: 0,   totalIncome: 530,  tradesCount: 4 },
  { ...buildWeek(4),  cspIncome: 980, ccIncome: 720, stockIncome: 420, totalIncome: 2120, tradesCount: 9 },
  { ...buildWeek(3),  cspIncome: 560, ccIncome: 415, stockIncome: 0,   totalIncome: 975,  tradesCount: 6 },
  { ...buildWeek(2),  cspIncome: 820, ccIncome: 590, stockIncome: 265, totalIncome: 1675, tradesCount: 8 },
  { ...buildWeek(1),  cspIncome: 690, ccIncome: 480, stockIncome: 0,   totalIncome: 1170, tradesCount: 7 },
  { ...buildWeek(0),  cspIncome: 510, ccIncome: 312, stockIncome: 145, totalIncome: 967,  tradesCount: 5 },
];

type TickerData = {
  symbol: string;
  cspTrades: number; cspTotal: number;
  ccTrades: number; ccTotal: number;
  stockIncomeTrades: number; stockIncomeTotal: number;
};

function buildTicker(t: TickerData) {
  return {
    symbol: t.symbol,
    cspTrades: t.cspTrades,
    cspTotal: t.cspTotal,
    cspAvgPerTrade: t.cspTrades > 0 ? Math.round(t.cspTotal / t.cspTrades) : 0,
    ccTrades: t.ccTrades,
    ccTotal: t.ccTotal,
    ccAvgPerTrade: t.ccTrades > 0 ? Math.round(t.ccTotal / t.ccTrades) : 0,
    stockIncomeTrades: t.stockIncomeTrades,
    stockIncomeTotal: t.stockIncomeTotal,
    stockIncomeAvgPerTrade: t.stockIncomeTrades > 0 ? Math.round(t.stockIncomeTotal / t.stockIncomeTrades) : 0,
    grandTotal: t.cspTotal + t.ccTotal + t.stockIncomeTotal,
  };
}

const tickers1y: TickerData[] = [
  { symbol: "AAPL",  cspTrades: 18, cspTotal: 4320,  ccTrades: 14, ccTotal: 3290,  stockIncomeTrades: 3, stockIncomeTotal: 920  },
  { symbol: "NVDA",  cspTrades: 12, cspTotal: 6840,  ccTrades:  9, ccTotal: 5310,  stockIncomeTrades: 2, stockIncomeTotal: 1240 },
  { symbol: "AMD",   cspTrades: 22, cspTotal: 3960,  ccTrades: 18, ccTotal: 3240,  stockIncomeTrades: 4, stockIncomeTotal: 760  },
  { symbol: "MSFT",  cspTrades: 10, cspTotal: 2850,  ccTrades: 8,  ccTotal: 2240,  stockIncomeTrades: 0, stockIncomeTotal: 0    },
  { symbol: "TSLA",  cspTrades: 16, cspTotal: 7200,  ccTrades: 12, ccTotal: 5040,  stockIncomeTrades: 2, stockIncomeTotal: 1450 },
  { symbol: "META",  cspTrades:  8, cspTotal: 3120,  ccTrades:  6, ccTotal: 2280,  stockIncomeTrades: 1, stockIncomeTotal: 380  },
  { symbol: "AMZN",  cspTrades:  6, cspTotal: 1980,  ccTrades:  4, ccTotal: 1360,  stockIncomeTrades: 0, stockIncomeTotal: 0    },
  { symbol: "COIN",  cspTrades: 10, cspTotal: 4150,  ccTrades:  7, ccTotal: 2890,  stockIncomeTrades: 1, stockIncomeTotal: 680  },
];

const tickers3y: TickerData[] = [
  { symbol: "AAPL",  cspTrades: 58, cspTotal: 13920, ccTrades: 42, ccTotal: 9870,  stockIncomeTrades: 8,  stockIncomeTotal: 2640 },
  { symbol: "NVDA",  cspTrades: 36, cspTotal: 20520, ccTrades: 28, ccTotal: 15960, stockIncomeTrades: 5,  stockIncomeTotal: 3620 },
  { symbol: "AMD",   cspTrades: 64, cspTotal: 11520, ccTrades: 52, ccTotal: 9360,  stockIncomeTrades: 10, stockIncomeTotal: 2100 },
  { symbol: "MSFT",  cspTrades: 32, cspTotal: 9280,  ccTrades: 24, ccTotal: 6960,  stockIncomeTrades: 2,  stockIncomeTotal: 640  },
  { symbol: "TSLA",  cspTrades: 48, cspTotal: 21600, ccTrades: 36, ccTotal: 15120, stockIncomeTrades: 6,  stockIncomeTotal: 3870 },
  { symbol: "META",  cspTrades: 22, cspTotal: 8580,  ccTrades: 17, ccTotal: 6460,  stockIncomeTrades: 3,  stockIncomeTotal: 1040 },
  { symbol: "AMZN",  cspTrades: 18, cspTotal: 5760,  ccTrades: 14, ccTotal: 4060,  stockIncomeTrades: 1,  stockIncomeTotal: 420  },
  { symbol: "COIN",  cspTrades: 28, cspTotal: 11620, ccTrades: 22, ccTotal: 8140,  stockIncomeTrades: 4,  stockIncomeTotal: 1920 },
  { symbol: "PLTR",  cspTrades: 20, cspTotal: 4800,  ccTrades: 15, ccTotal: 3600,  stockIncomeTrades: 0,  stockIncomeTotal: 0    },
  { symbol: "SOFI",  cspTrades: 30, cspTotal: 2700,  ccTrades: 24, ccTotal: 2160,  stockIncomeTrades: 2,  stockIncomeTotal: 380  },
];

const tickers5y: TickerData[] = [
  { symbol: "AAPL",  cspTrades: 102, cspTotal: 24480, ccTrades: 76, ccTotal: 17860,  stockIncomeTrades: 14, stockIncomeTotal: 4620 },
  { symbol: "NVDA",  cspTrades:  60, cspTotal: 34200, ccTrades: 46, ccTotal: 26220,  stockIncomeTrades: 9,  stockIncomeTotal: 6400 },
  { symbol: "AMD",   cspTrades: 112, cspTotal: 20160, ccTrades: 88, ccTotal: 15840,  stockIncomeTrades: 18, stockIncomeTotal: 3600 },
  { symbol: "MSFT",  cspTrades:  56, cspTotal: 16240, ccTrades: 42, ccTotal: 12180,  stockIncomeTrades: 4,  stockIncomeTotal: 1280 },
  { symbol: "TSLA",  cspTrades:  80, cspTotal: 36000, ccTrades: 62, ccTotal: 25820,  stockIncomeTrades: 10, stockIncomeTotal: 6420 },
  { symbol: "META",  cspTrades:  38, cspTotal: 14820, ccTrades: 28, ccTotal: 10640,  stockIncomeTrades: 5,  stockIncomeTotal: 1740 },
  { symbol: "AMZN",  cspTrades:  30, cspTotal: 9600,  ccTrades: 22, ccTotal: 6820,   stockIncomeTrades: 2,  stockIncomeTotal: 840  },
  { symbol: "COIN",  cspTrades:  46, cspTotal: 19090, ccTrades: 36, ccTotal: 13680,  stockIncomeTrades: 6,  stockIncomeTotal: 3120 },
  { symbol: "PLTR",  cspTrades:  36, cspTotal: 8640,  ccTrades: 28, ccTotal: 6580,   stockIncomeTrades: 1,  stockIncomeTotal: 320  },
  { symbol: "SOFI",  cspTrades:  52, cspTotal: 4680,  ccTrades: 42, ccTotal: 3780,   stockIncomeTrades: 4,  stockIncomeTotal: 680  },
  { symbol: "F",     cspTrades:  44, cspTotal: 3080,  ccTrades: 36, ccTotal: 2520,   stockIncomeTrades: 6,  stockIncomeTotal: 860  },
  { symbol: "BAC",   cspTrades:  28, cspTotal: 2240,  ccTrades: 22, ccTotal: 1760,   stockIncomeTrades: 2,  stockIncomeTotal: 280  },
];

export const mockTickerPerformance = {
  "1y": tickers1y.map(buildTicker).sort((a, b) => b.grandTotal - a.grandTotal),
  "3y": tickers3y.map(buildTicker).sort((a, b) => b.grandTotal - a.grandTotal),
  "5y": tickers5y.map(buildTicker).sort((a, b) => b.grandTotal - a.grandTotal),
};

export const mockIncomeSummary = {
  thisWeek: 822,
  lastWeek: 1170,
  thisMonth: 822 + 1170 + 1410 + 975,
  lastMonth: 1700 + 530 + 1270 + 830,
  ytd: mockWeeklyIncome.reduce((s, w) => s + w.totalIncome, 0),
  allTime: mockWeeklyIncome.reduce((s, w) => s + w.totalIncome, 0) + 18450,
  avgWeekly: Math.round(mockWeeklyIncome.reduce((s, w) => s + w.totalIncome, 0) / mockWeeklyIncome.length),
  bestWeek: Math.max(...mockWeeklyIncome.map((w) => w.totalIncome)),
};

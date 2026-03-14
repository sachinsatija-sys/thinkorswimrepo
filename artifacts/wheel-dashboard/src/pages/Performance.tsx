import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetIncomeByTicker } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrencyAbs } from "@/lib/utils";
import { TrendingUp } from "lucide-react";

type Period = "1y" | "3y" | "5y";

const PERIOD_LABELS: Record<Period, string> = {
  "1y": "Last 1 Year",
  "3y": "Last 3 Years",
  "5y": "Last 5 Years",
};

function StatCell({ value, sub }: { value: number; sub: string }) {
  return (
    <div className="text-right">
      <div className="font-mono font-semibold text-success">{formatCurrencyAbs(value)}</div>
      <div className="text-xs text-muted-foreground font-mono">{sub}</div>
    </div>
  );
}

function EmptyCell() {
  return (
    <div className="text-right text-muted-foreground font-mono text-sm">—</div>
  );
}

export default function Performance() {
  const [period, setPeriod] = useState<Period>("1y");
  const { data, isLoading } = useGetIncomeByTicker({ period });

  const totalCSP = data?.tickers.reduce((s, t) => s + t.cspTotal, 0) ?? 0;
  const totalCC = data?.tickers.reduce((s, t) => s + t.ccTotal, 0) ?? 0;
  const totalStock = data?.tickers.reduce((s, t) => s + t.stockIncomeTotal, 0) ?? 0;
  const totalTrades = data?.tickers.reduce((s, t) => s + t.cspTrades + t.ccTrades + t.stockIncomeTrades, 0) ?? 0;

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Performance by Ticker</h1>
          <p className="text-muted-foreground text-sm mt-1">CSP, CC, and stock income broken down per symbol</p>
        </div>

        <div className="flex items-center gap-1 bg-muted rounded-lg p-1 border border-card-border">
          {(["1y", "3y", "5y"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all duration-200 ${
                period === p
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {p.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">CSP Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-success">{formatCurrencyAbs(totalCSP)}</div>
            <div className="text-xs text-muted-foreground mt-1">{PERIOD_LABELS[period]}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">CC Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-success">{formatCurrencyAbs(totalCC)}</div>
            <div className="text-xs text-muted-foreground mt-1">{PERIOD_LABELS[period]}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Stock Income</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-success">{formatCurrencyAbs(totalStock)}</div>
            <div className="text-xs text-muted-foreground mt-1">{PERIOD_LABELS[period]}</div>
          </CardContent>
        </Card>
        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-primary uppercase tracking-wider">Grand Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-primary">{formatCurrencyAbs(data?.totalAllTickers ?? 0)}</div>
            <div className="text-xs text-muted-foreground mt-1">{totalTrades} total trades</div>
          </CardContent>
        </Card>
      </div>

      {/* Per-ticker table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Ticker Breakdown — {PERIOD_LABELS[period]}
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <svg className="h-8 w-8 animate-spin text-primary" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.table
                key={period}
                className="w-full text-sm text-left"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <thead className="text-xs text-muted-foreground bg-muted/50 border-y border-card-border">
                  <tr>
                    <th className="px-6 py-3 font-semibold uppercase tracking-wider">Symbol</th>

                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-right text-blue-400">CSP Total</th>
                    <th className="px-4 py-3 font-semibold uppercase tracking-wider text-right text-blue-400">Trades</th>
                    <th className="px-4 py-3 font-semibold uppercase tracking-wider text-right text-blue-400">Avg/Trade</th>

                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-right text-purple-400">CC Total</th>
                    <th className="px-4 py-3 font-semibold uppercase tracking-wider text-right text-purple-400">Trades</th>
                    <th className="px-4 py-3 font-semibold uppercase tracking-wider text-right text-purple-400">Avg/Trade</th>

                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-right text-amber-400">Stock $</th>
                    <th className="px-4 py-3 font-semibold uppercase tracking-wider text-right text-amber-400">Trades</th>
                    <th className="px-4 py-3 font-semibold uppercase tracking-wider text-right text-amber-400">Avg/Trade</th>

                    <th className="px-6 py-3 font-semibold uppercase tracking-wider text-right text-primary">Grand Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {data?.tickers.map((ticker, i) => (
                    <motion.tr
                      key={ticker.symbol}
                      className="hover:bg-muted/30 transition-colors"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded bg-muted flex items-center justify-center text-xs font-bold text-foreground border border-card-border">
                            {ticker.symbol.slice(0, 2)}
                          </div>
                          <span className="font-bold text-foreground">{ticker.symbol}</span>
                        </div>
                      </td>

                      {/* CSP */}
                      <td className="px-6 py-4">
                        {ticker.cspTrades > 0 ? <StatCell value={ticker.cspTotal} sub="" /> : <EmptyCell />}
                      </td>
                      <td className="px-4 py-4 text-right">
                        {ticker.cspTrades > 0 ? (
                          <Badge variant="outline" className="font-mono border-blue-400/30 text-blue-400">{ticker.cspTrades}</Badge>
                        ) : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-sm">
                        {ticker.cspTrades > 0 ? formatCurrencyAbs(ticker.cspAvgPerTrade) : <span className="text-muted-foreground">—</span>}
                      </td>

                      {/* CC */}
                      <td className="px-6 py-4">
                        {ticker.ccTrades > 0 ? <StatCell value={ticker.ccTotal} sub="" /> : <EmptyCell />}
                      </td>
                      <td className="px-4 py-4 text-right">
                        {ticker.ccTrades > 0 ? (
                          <Badge variant="outline" className="font-mono border-purple-400/30 text-purple-400">{ticker.ccTrades}</Badge>
                        ) : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-sm">
                        {ticker.ccTrades > 0 ? formatCurrencyAbs(ticker.ccAvgPerTrade) : <span className="text-muted-foreground">—</span>}
                      </td>

                      {/* Stock Income */}
                      <td className="px-6 py-4">
                        {ticker.stockIncomeTrades > 0 ? <StatCell value={ticker.stockIncomeTotal} sub="" /> : <EmptyCell />}
                      </td>
                      <td className="px-4 py-4 text-right">
                        {ticker.stockIncomeTrades > 0 ? (
                          <Badge variant="outline" className="font-mono border-amber-400/30 text-amber-400">{ticker.stockIncomeTrades}</Badge>
                        ) : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-sm">
                        {ticker.stockIncomeTrades > 0 ? formatCurrencyAbs(ticker.stockIncomeAvgPerTrade) : <span className="text-muted-foreground">—</span>}
                      </td>

                      {/* Grand Total */}
                      <td className="px-6 py-4 text-right font-bold font-mono text-primary">
                        {formatCurrencyAbs(ticker.grandTotal)}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </motion.table>
            </AnimatePresence>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetStockPositions, useGetOptionPositions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ValueDisplay } from "@/components/shared/ValueDisplay";
import { formatCurrencyAbs } from "@/lib/utils";

export default function Positions() {
  const [view, setView] = useState<"stocks" | "options">("stocks");
  
  const { data: stocksData, isLoading: loadingStocks } = useGetStockPositions();
  const { data: optionsData, isLoading: loadingOptions } = useGetOptionPositions();

  const isLoading = loadingStocks || loadingOptions;

  if (isLoading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <svg className="h-8 w-8 animate-spin text-primary" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Open Positions</h1>
        
        <div className="flex bg-muted p-1 rounded-lg border border-card-border shadow-inner">
          <button
            onClick={() => setView("stocks")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              view === "stocks" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Stocks ({stocksData?.positions.length || 0})
          </button>
          <button
            onClick={() => setView("options")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              view === "options" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Options ({optionsData?.positions.length || 0})
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === "stocks" ? (
          <motion.div
            key="stocks"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Market Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-foreground">
                    {formatCurrencyAbs(stocksData?.totalMarketValue || 0)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Unrealized P&L</CardTitle>
                </CardHeader>
                <CardContent>
                  <ValueDisplay 
                    value={stocksData?.totalGainLoss || 0} 
                    type="currency" 
                    className="text-2xl" 
                  />
                </CardContent>
              </Card>
            </div>

            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground bg-muted/50 border-b border-card-border uppercase">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Symbol</th>
                      <th className="px-6 py-3 font-semibold text-right">Shares</th>
                      <th className="px-6 py-3 font-semibold text-right">Avg Cost</th>
                      <th className="px-6 py-3 font-semibold text-right">Current</th>
                      <th className="px-6 py-3 font-semibold text-right">Market Value</th>
                      <th className="px-6 py-3 font-semibold text-right">Total P&L</th>
                      <th className="px-6 py-3 font-semibold text-center">CC Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border font-mono">
                    {stocksData?.positions.map((pos) => (
                      <tr key={pos.symbol} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-foreground font-sans">{pos.symbol}</div>
                          <div className="text-xs text-muted-foreground font-sans line-clamp-1 max-w-[120px]" title={pos.description}>
                            {pos.description}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">{pos.quantity}</td>
                        <td className="px-6 py-4 text-right">{formatCurrencyAbs(pos.averageCost)}</td>
                        <td className="px-6 py-4 text-right">{formatCurrencyAbs(pos.currentPrice)}</td>
                        <td className="px-6 py-4 text-right">{formatCurrencyAbs(pos.marketValue)}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex flex-col items-end">
                            <ValueDisplay value={pos.gainLoss} type="currency" />
                            <ValueDisplay value={pos.gainLossPct} type="percent" className="text-xs opacity-80" />
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {pos.coveredCallEligible ? (
                            <Badge variant="success">Eligible</Badge>
                          ) : (
                            <Badge variant="outline" className="opacity-50">Need 100</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                    {stocksData?.positions.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground font-sans">
                          No stock positions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="options"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Open Premium</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono text-foreground">
                    {formatCurrencyAbs(optionsData?.totalOpenPremium || 0)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Unrealized P&L</CardTitle>
                </CardHeader>
                <CardContent>
                  <ValueDisplay 
                    value={optionsData?.totalUnrealizedPL || 0} 
                    type="currency" 
                    className="text-2xl" 
                  />
                </CardContent>
              </Card>
            </div>

            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground bg-muted/50 border-b border-card-border uppercase">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Symbol</th>
                      <th className="px-6 py-3 font-semibold">Type</th>
                      <th className="px-6 py-3 font-semibold text-right">Strike</th>
                      <th className="px-6 py-3 font-semibold text-right">DTE</th>
                      <th className="px-6 py-3 font-semibold text-right">Premium</th>
                      <th className="px-6 py-3 font-semibold text-right">Current</th>
                      <th className="px-6 py-3 font-semibold text-right">Unrealized P&L</th>
                      <th className="px-6 py-3 font-semibold text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border font-mono">
                    {optionsData?.positions.map((pos) => (
                      <tr key={pos.symbol} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 font-bold text-foreground font-sans">
                          {pos.symbol}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={pos.optionType === "CSP" ? "csp" : pos.optionType === "CC" ? "cc" : "outline"}>
                            {pos.optionType}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">{formatCurrencyAbs(pos.strikePrice)}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex flex-col items-end">
                            <span>{pos.daysToExpiry}</span>
                            <span className="text-xs text-muted-foreground font-sans">{pos.expirationDate}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">{formatCurrencyAbs(pos.openPremium)}</td>
                        <td className="px-6 py-4 text-right">{formatCurrencyAbs(pos.currentValue)}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex flex-col items-end">
                            <ValueDisplay value={pos.unrealizedPL} type="currency" />
                            <ValueDisplay value={pos.unrealizedPLPct} type="percent" className="text-xs opacity-80" />
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={
                            pos.status === "OPEN" ? "success" : 
                            pos.status === "EXPIRING_SOON" ? "warning" : "danger"
                          }>
                            {pos.status.replace(/_/g, " ")}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                    {optionsData?.positions.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-6 py-8 text-center text-muted-foreground font-sans">
                          No open option positions found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

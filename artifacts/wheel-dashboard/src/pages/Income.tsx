import React from "react";
import { motion } from "framer-motion";
import { useGetWeeklyIncome } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrencyAbs } from "@/lib/utils";

export default function Income() {
  const { data, isLoading } = useGetWeeklyIncome({ weeks: 52 }); // Fetch more history for the table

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
        <h1 className="text-3xl font-bold tracking-tight">Income History</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Breakdown</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-muted/50 border-y border-card-border uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">Week</th>
                <th className="px-6 py-3 font-semibold text-right">CSP Income</th>
                <th className="px-6 py-3 font-semibold text-right">CC Income</th>
                <th className="px-6 py-3 font-semibold text-right">Stock Income</th>
                <th className="px-6 py-3 font-semibold text-right text-primary">Total Income</th>
                <th className="px-6 py-3 font-semibold text-center">Trades</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border font-mono">
              {data?.weeks.map((week) => (
                <tr key={week.weekLabel} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-foreground font-sans">{week.weekLabel}</div>
                    <div className="text-xs text-muted-foreground font-sans">
                      {week.weekStart} - {week.weekEnd}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={week.cspIncome > 0 ? "text-success" : "text-muted-foreground"}>
                      {formatCurrencyAbs(week.cspIncome)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={week.ccIncome > 0 ? "text-success" : "text-muted-foreground"}>
                      {formatCurrencyAbs(week.ccIncome)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={week.stockIncome > 0 ? "text-success" : "text-muted-foreground"}>
                      {week.stockIncome > 0 ? formatCurrencyAbs(week.stockIncome) : "—"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-primary">
                    {formatCurrencyAbs(week.totalIncome)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Badge variant="outline">{week.tradesCount}</Badge>
                  </td>
                </tr>
              ))}
              {data?.weeks.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground font-sans">
                    No income data recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}

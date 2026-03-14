import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useGetIncomeSummary, useGetWeeklyIncome } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ValueDisplay } from "@/components/shared/ValueDisplay";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { formatCurrencyAbs } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

function getQuarterKey(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const year = date.getFullYear();
  const q = Math.floor(date.getMonth() / 3) + 1;
  return `${year}-Q${q}`;
}

function parseQuarterKey(key: string): { year: number; q: number } {
  const [year, qStr] = key.split("-Q");
  return { year: Number(year), q: Number(qStr) };
}

function quarterLabel(key: string): string {
  const { year, q } = parseQuarterKey(key);
  return `Q${q} ${year}`;
}

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetIncomeSummary();
  const { data: weekly, isLoading: loadingWeekly } = useGetWeeklyIncome({ weeks: 52 });

  const { quarterKeys, quarterMap } = useMemo(() => {
    const allWeeks = [...(weekly?.weeks || [])].reverse();
    const map = new Map<string, typeof allWeeks>();
    for (const week of allWeeks) {
      const key = getQuarterKey(week.weekStart);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(week);
    }
    const keys = [...map.keys()].sort();
    return { quarterKeys: keys, quarterMap: map };
  }, [weekly]);

  const [quarterIdx, setQuarterIdx] = useState<number | null>(null);

  const effectiveIdx = quarterIdx !== null ? quarterIdx : Math.max(0, quarterKeys.length - 1);
  const selectedKey = quarterKeys[effectiveIdx] ?? null;
  const selectedWeeks = selectedKey ? (quarterMap.get(selectedKey) ?? []) : [];

  const quarterTotal = selectedWeeks.reduce(
    (acc, w) => ({ csp: acc.csp + w.cspIncome, cc: acc.cc + w.ccIncome }),
    { csp: 0, cc: 0 },
  );

  const handlePrev = () => setQuarterIdx(Math.max(0, effectiveIdx - 1));
  const handleNext = () => setQuarterIdx(Math.min(quarterKeys.length - 1, effectiveIdx + 1));

  if (loadingSummary || loadingWeekly) {
    return (
      <div className="h-[60vh] flex items-center justify-center flex-col gap-4 text-muted-foreground">
        <svg className="h-8 w-8 animate-spin text-primary" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p className="animate-pulse">Loading terminal data...</p>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
  };

  return (
    <motion.div className="space-y-6" variants={containerVariants} initial="hidden" animate="show">
      <div className="flex items-center justify-between">
        <motion.h1 variants={itemVariants} className="text-3xl font-bold tracking-tight">
          Overview
        </motion.h1>
      </div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-card to-card/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono tracking-tight text-foreground">
              {formatCurrencyAbs(summary?.thisWeek || 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Last Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono tracking-tight text-foreground">
              {formatCurrencyAbs(summary?.lastWeek || 0)}
            </div>
            <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              vs previous
              <ValueDisplay
                value={(summary?.thisWeek || 0) - (summary?.lastWeek || 0)}
                type="currency"
                className="text-xs"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono tracking-tight text-foreground">
              {formatCurrencyAbs(summary?.thisMonth || 0)}
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 shadow-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary">YTD Income</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-mono tracking-tight text-primary">
              {formatCurrencyAbs(summary?.ytd || 0)}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="col-span-full">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex flex-col gap-0.5">
                <CardTitle>Options Income by Quarter</CardTitle>
                {selectedKey && (
                  <p className="text-xs text-muted-foreground font-mono">
                    {selectedWeeks.length} weeks &nbsp;·&nbsp;
                    CSP <span className="text-blue-400">{formatCurrencyAbs(quarterTotal.csp)}</span>
                    &nbsp;·&nbsp;
                    CC <span className="text-purple-400">{formatCurrencyAbs(quarterTotal.cc)}</span>
                    &nbsp;·&nbsp;
                    Total <span className="text-foreground font-semibold">{formatCurrencyAbs(quarterTotal.csp + quarterTotal.cc)}</span>
                  </p>
                )}
              </div>

              {quarterKeys.length > 0 && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={handlePrev}
                    disabled={effectiveIdx === 0}
                    className="h-8 w-8 flex items-center justify-center rounded-md border border-card-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-1 px-1">
                    {quarterKeys.map((key, idx) => (
                      <button
                        key={key}
                        onClick={() => setQuarterIdx(idx)}
                        className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors ${
                          idx === effectiveIdx
                            ? "bg-primary text-white"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        {quarterLabel(key)}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleNext}
                    disabled={effectiveIdx === quarterKeys.length - 1}
                    className="h-8 w-8 flex items-center justify-center rounded-md border border-card-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={selectedWeeks} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  <XAxis
                    dataKey="weekLabel"
                    stroke="#888888"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip
                    cursor={{ fill: "#ffffff0a" }}
                    contentStyle={{ backgroundColor: "#111111", borderColor: "#262626", borderRadius: "8px" }}
                    itemStyle={{ fontFamily: "JetBrains Mono", fontSize: "13px" }}
                    labelStyle={{ color: "#888888", marginBottom: "8px", fontWeight: "bold" }}
                    formatter={(value: number) => [formatCurrencyAbs(value)]}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: "20px" }} />
                  <Bar dataKey="cspIncome" name="CSP Premium" stackId="a" fill="var(--color-chart-csp)" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="ccIncome" name="CC Premium" stackId="a" fill="var(--color-chart-cc)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

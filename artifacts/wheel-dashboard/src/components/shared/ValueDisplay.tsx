import React from "react";
import { cn, formatCurrencyAbs, formatPercent } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface ValueDisplayProps {
  value: number;
  type?: "currency" | "percent" | "number";
  showArrow?: boolean;
  className?: string;
  inverseColors?: boolean;
}

export function ValueDisplay({ 
  value, 
  type = "currency", 
  showArrow = true, 
  className,
  inverseColors = false 
}: ValueDisplayProps) {
  const isPositive = value > 0;
  const isNegative = value < 0;
  const isNeutral = value === 0;

  const colorClass = isNeutral 
    ? "text-muted-foreground" 
    : isPositive 
      ? (inverseColors ? "text-danger" : "text-success") 
      : (inverseColors ? "text-success" : "text-danger");

  let formatted = "";
  if (type === "currency") formatted = formatCurrencyAbs(value);
  else if (type === "percent") formatted = formatPercent(value).replace(/^[+-]/, "");
  else formatted = Math.abs(value).toString();

  const prefix = isPositive ? "+" : isNegative ? "-" : "";

  return (
    <div className={cn("flex items-center gap-1 font-mono font-medium", colorClass, className)}>
      {showArrow && isPositive && <ArrowUpRight className="h-3 w-3" />}
      {showArrow && isNegative && <ArrowDownRight className="h-3 w-3" />}
      <span>
        {prefix}{formatted}
      </span>
    </div>
  );
}

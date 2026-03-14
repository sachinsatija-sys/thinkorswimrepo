import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "danger" | "warning" | "csp" | "cc" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-muted text-foreground": variant === "default",
          "border-success/20 bg-success/10 text-success": variant === "success",
          "border-danger/20 bg-danger/10 text-danger": variant === "danger",
          "border-warning/20 bg-warning/10 text-warning": variant === "warning",
          "border-[#2979FF]/20 bg-[#2979FF]/10 text-[#2979FF]": variant === "csp",
          "border-[#D500F9]/20 bg-[#D500F9]/10 text-[#D500F9]": variant === "cc",
          "text-foreground border-card-border": variant === "outline",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };

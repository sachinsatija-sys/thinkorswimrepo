import React from "react";
import { Link, useLocation } from "wouter";
import { useGetSchwabAuthStatus } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import { LayoutDashboard, PieChart, History, BarChart2, Circle, RefreshCw, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function Header() {
  const [location] = useLocation();
  const { data: authStatus } = useGetSchwabAuthStatus();
  const { user, logout } = useAuth();

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Positions", href: "/positions", icon: PieChart },
    { label: "Income History", href: "/history", icon: History },
    { label: "Performance", href: "/performance", icon: BarChart2 },
  ];

  const displayName = user?.firstName
    ? user.firstName
    : user?.email
      ? user.email.split("@")[0]
      : null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-card-border bg-background/80 backdrop-blur-md">
      <div className="flex h-16 items-center px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 mr-8">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/20">
            <RefreshCw className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg hidden sm:inline-block tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
            WheelDash
          </span>
        </div>

        <nav className="flex items-center gap-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-muted text-foreground" 
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline-block">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {authStatus && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono hidden md:block">
                {authStatus.accountName || "Terminal Ready"}
              </span>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-muted border border-card-border">
                <Circle 
                  className={cn("h-2.5 w-2.5 fill-current", 
                    authStatus.usingMockData ? "text-warning" : "text-success"
                  )} 
                />
                <span className="text-[10px] uppercase font-bold tracking-wider">
                  {authStatus.usingMockData ? "MOCK" : "LIVE"}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 pl-2 border-l border-card-border">
            {displayName && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground hidden md:flex">
                <User className="h-3.5 w-3.5" />
                <span>{displayName}</span>
              </div>
            )}
            <button
              onClick={logout}
              title="Log out"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline-block">Log out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

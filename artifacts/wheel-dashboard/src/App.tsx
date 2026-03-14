import type { ReactNode } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@workspace/replit-auth-web";
import { RefreshCw, Lock } from "lucide-react";

import { Layout } from "@/components/layout/Layout";
import Dashboard from "@/pages/Dashboard";
import Positions from "@/pages/Positions";
import Income from "@/pages/Income";
import Performance from "@/pages/Performance";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    }
  }
});

function LoginScreen() {
  const { login, isLoading } = useAuth();
  const params = new URLSearchParams(window.location.search);
  const isUnauthorized = params.get("error") === "unauthorized";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-full max-w-sm mx-auto px-6">
        <div className="flex flex-col items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/30">
              <RefreshCw className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
              WheelDash
            </span>
          </div>

          <div className="w-full bg-card border border-card-border rounded-xl p-8 flex flex-col gap-6 shadow-xl">
            {isUnauthorized ? (
              <>
                <div className="flex flex-col gap-1 text-center">
                  <h1 className="text-lg font-semibold text-foreground">Access denied</h1>
                  <p className="text-sm text-muted-foreground">
                    This account is not authorized to access this dashboard.
                  </p>
                </div>
                <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-xs text-destructive text-center">
                  Only the dashboard owner can log in.
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1 text-center">
                  <h1 className="text-lg font-semibold text-foreground">Welcome back</h1>
                  <p className="text-sm text-muted-foreground">
                    Sign in to access your wheel strategy dashboard
                  </p>
                </div>

                <button
                  onClick={login}
                  disabled={isLoading}
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-white font-medium text-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                >
                  <Lock className="h-4 w-4" />
                  {isLoading ? "Loading..." : "Log in"}
                </button>
              </>
            )}
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Private dashboard — authorized users only
          </p>
        </div>
      </div>
    </div>
  );
}

function AuthGate({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/positions" component={Positions} />
        <Route path="/history" component={Income} />
        <Route path="/performance" component={Performance} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthGate>
            <Router />
          </AuthGate>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import React from "react";
import { AlertTriangle } from "lucide-react";
import { useGetSchwabAuthStatus, useConnectSchwab } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

export function MockDataBanner() {
  const { data: authStatus } = useGetSchwabAuthStatus();
  
  const connectMutation = useConnectSchwab({
    mutation: {
      onSuccess: (data) => {
        if (data.authUrl) {
          window.location.href = data.authUrl;
        }
      }
    }
  });

  if (!authStatus || !authStatus.usingMockData) return null;

  return (
    <div className="bg-warning/10 border-b border-warning/20">
      <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-warning">
          <AlertTriangle className="h-5 w-5" />
          <p className="text-sm font-medium">
            You are currently viewing demo data. Connect your Schwab account to sync live positions and income.
          </p>
        </div>
        <Button 
          variant="warning" 
          size="sm" 
          className="whitespace-nowrap font-bold"
          isLoading={connectMutation.isPending}
          onClick={() => connectMutation.mutate()}
        >
          Connect Schwab
        </Button>
      </div>
    </div>
  );
}

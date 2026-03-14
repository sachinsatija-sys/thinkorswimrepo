import React from "react";
import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-24 w-24 rounded-full bg-danger/10 flex items-center justify-center">
            <AlertCircle className="h-12 w-12 text-danger" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">404 - Signal Lost</h1>
          <p className="text-muted-foreground max-w-[400px] mx-auto">
            The data feed you're looking for doesn't exist or has been relocated.
          </p>
        </div>
        <Link href="/">
          <Button variant="default" className="mt-4">
            Return to Terminal
          </Button>
        </Link>
      </div>
    </div>
  );
}

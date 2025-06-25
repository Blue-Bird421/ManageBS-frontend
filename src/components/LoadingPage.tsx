import React from 'react';

export function LoadingPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-muted-foreground text-lg"><em>Loading...</em></div>
    </div>
  );
}
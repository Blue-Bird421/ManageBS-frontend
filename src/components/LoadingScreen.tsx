import React from 'react'
import { cn } from "../lib/utils"

interface LoadingScreenProps {
  progress?: number;
}

export function LoadingScreen({ progress }: LoadingScreenProps) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50">
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        {/* Circular Progress */}
        <div className="relative w-32 h-32">
          <div className="absolute inset-0 border-4 border-muted rounded-full" />
          <div 
            className="absolute inset-0 border-4 border-primary rounded-full"
            style={{
              clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%)`,
              transform: `rotate(${(progress || 0) * 3.6}deg)`,
              transition: "transform 0.5s ease-out",
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-semibold">
              {Math.round(progress || 0)}%
            </span>
          </div>
        </div>

        {/* Loading Text */}
        <div className="mt-8 space-y-4 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">
            Uploading Your Statement
          </h2>
          <p className="text-muted-foreground max-w-xs mx-auto">
            Please wait while your document is being uploaded. Do not close this window.
          </p>
        </div>

        {/* Animated Dots */}
        <div className="mt-6 flex space-x-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={cn(
                "w-2 h-2 rounded-full bg-primary/60",
                "animate-bounce"
              )}
              style={{
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
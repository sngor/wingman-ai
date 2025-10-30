'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { themes } from '@/lib/themes';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export function ThemeSwitcher() {
  const { setTheme, theme: activeTheme } = useTheme();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {themes.map((theme) => {
        const isActive = activeTheme === theme.name;
        return (
          <div key={theme.name}>
            <button
              onClick={() => setTheme(theme.name)}
              className={cn(
                'flex w-full flex-col items-start gap-2 rounded-lg border-2 p-3 text-left transition-all',
                isActive ? 'border-primary' : 'border-muted'
              )}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-semibold text-foreground">{theme.label}</span>
                {isActive && <Check className="h-5 w-5 text-primary" />}
              </div>
              <div className="flex w-full items-center gap-1">
                <div
                  className="h-6 w-full rounded-sm"
                  style={{ backgroundColor: `hsl(${theme.colors.primary})` }}
                />
                <div
                  className="h-6 w-full rounded-sm"
                  style={{ backgroundColor: `hsl(${theme.colors.accent})` }}
                />
                <div
                  className="h-6 w-full rounded-sm"
                  style={{ backgroundColor: `hsl(${theme.colors.card})` }}
                />
                 <div
                  className="h-6 w-full rounded-sm"
                  style={{ backgroundColor: `hsl(${theme.colors.background})` }}
                />
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );
}

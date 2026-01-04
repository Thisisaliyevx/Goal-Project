import { useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

const routeTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/planner': 'Planner',
  '/calendar': 'Calendar',
  '/focus': 'Focus',
  '/analytics': 'Analytics',
  '/knowledge-graph': 'Knowledge Graph',
  '/settings': 'Settings',
};

export function AppHeader() {
  const location = useLocation();
  const [time, setTime] = useState(new Date());
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Set dark mode by default
    document.documentElement.classList.add('dark');
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const currentTitle = routeTitles[location.pathname] || 'Goal Project';
  const formattedTime = time.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">Home</span>
        <span className="text-muted-foreground">/</span>
        <span className="font-medium text-foreground">{currentTitle}</span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Clock */}
        <div className="font-mono text-lg font-medium text-foreground tabular-nums">
          {formattedTime}
        </div>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="h-9 w-9"
        >
          {isDark ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>
      </div>
    </header>
  );
}

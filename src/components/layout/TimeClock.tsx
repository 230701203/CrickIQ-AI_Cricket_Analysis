import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

export function TimeClock({ className = "" }: { className?: string }) {
  const [timeStr, setTimeStr] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const update = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
      setDateStr(
        now.toLocaleDateString([], {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
      );
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted || !timeStr) {
    return (
      <div
        className={`flex items-center gap-1.5 rounded-lg border border-border/60 bg-secondary/40 px-2.5 py-1 text-xs font-mono text-muted-foreground ${className}`}
      >
        <Clock className="size-3.5 text-primary animate-pulse" />
        <span>--:--:--</span>
      </div>
    );
  }

  return (
    <div
      className={`group flex items-center gap-2 rounded-lg border border-border/70 bg-secondary/50 px-2.5 py-1 font-mono text-xs text-foreground shadow-xs backdrop-blur-xs transition-colors hover:border-primary/40 hover:bg-secondary/70 ${className}`}
      title={`Live System Clock: ${dateStr} ${timeStr}`}
    >
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex size-2 rounded-full bg-emerald-500"></span>
      </span>
      <Clock className="size-3.5 text-primary animate-pulse" />
      <span className="font-semibold tracking-tight">{timeStr}</span>
      <span className="hidden sm:inline-block text-[10px] font-sans font-medium text-muted-foreground border-l border-border/60 pl-1.5 uppercase">
        {dateStr}
      </span>
    </div>
  );
}

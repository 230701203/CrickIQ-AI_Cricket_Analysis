import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Flag,
  Clock,
  Volume2,
  VolumeX,
  ShieldAlert,
  Globe,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "@tanstack/react-router";
import type { Match } from "@/lib/mock-data";

/**
 * Synthesizes a crisp digital cricket umpire whistle / chime using Web Audio API
 */
export function playChimeSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Whistle / chime tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sine";
    const now = ctx.currentTime;
    
    // Two-tone cheerful chime (e.g. 587Hz -> 880Hz)
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
    osc.frequency.setValueAtTime(1174.66, now + 0.3); // D6
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.65);
  } catch (e) {
    console.warn("Audio playback not permitted or unavailable", e);
  }
}

/* ------------------------------------------------------------------ */
/* 1. Countdown Timer Widget                                          */
/* ------------------------------------------------------------------ */

export interface TimerWidgetProps {
  initialSeconds: number;
  label?: string;
  autoStart?: boolean;
}

export function CountdownTimerWidget({
  initialSeconds,
  label = "Timer",
  autoStart = true,
}: TimerWidgetProps) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (!isRunning || remaining <= 0) return;

    const timer = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsRunning(false);
          setIsFinished(true);
          if (soundEnabled) playChimeSound();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, remaining, soundEnabled]);

  const progressPct = totalSeconds > 0 ? ((totalSeconds - remaining) / totalSeconds) * 100 : 100;

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  function handleReset() {
    setRemaining(totalSeconds);
    setIsRunning(false);
    setIsFinished(false);
  }

  function addTime(secs: number) {
    setTotalSeconds((prev) => prev + secs);
    setRemaining((prev) => prev + secs);
    setIsFinished(false);
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-primary/30 bg-card/90 shadow-lg backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-border/50 bg-primary/10 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-primary animate-pulse" />
          <span className="font-display text-sm font-semibold tracking-wide text-foreground">
            {label}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isFinished ? (
            <Badge variant="default" className="bg-primary text-primary-foreground animate-bounce">
              Completed!
            </Badge>
          ) : isRunning ? (
            <Badge variant="outline" className="border-primary text-primary bg-primary/10 animate-pulse">
              Running
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-muted-foreground">
              Paused
            </Badge>
          )}

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="rounded p-1 text-muted-foreground hover:text-foreground transition-colors"
            title={soundEnabled ? "Mute alert" : "Enable alert"}
          >
            {soundEnabled ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-baseline justify-center gap-1 font-mono text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          <span className={remaining <= 10 && remaining > 0 ? "text-amber-400 animate-pulse" : ""}>
            {formattedTime}
          </span>
          <span className="text-xs text-muted-foreground font-sans uppercase">
            {remaining >= 60 ? "min:sec" : "sec"}
          </span>
        </div>

        <Progress value={progressPct} className="h-2 bg-secondary" />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant={isRunning ? "secondary" : "default"}
              onClick={() => {
                if (remaining === 0) {
                  setRemaining(totalSeconds);
                  setIsFinished(false);
                }
                setIsRunning(!isRunning);
              }}
              className="gap-1.5 text-xs font-semibold"
            >
              {isRunning ? (
                <>
                  <Pause className="size-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="size-3.5" /> {remaining === 0 ? "Restart" : "Start"}
                </>
              )}
            </Button>
            <Button size="sm" variant="outline" onClick={handleReset} className="gap-1 text-xs">
              <RotateCcw className="size-3.5" /> Reset
            </Button>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px]" onClick={() => addTime(60)}>
              +1m
            </Button>
            <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px]" onClick={() => addTime(300)}>
              +5m
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Interactive Stopwatch Widget                                    */
/* ------------------------------------------------------------------ */

export function StopwatchWidget({ label = "Stopwatch" }: { label?: string }) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning) {
      startRef.current = performance.now() - elapsedMs;
      const update = () => {
        setElapsedMs(performance.now() - startRef.current);
        rafRef.current = requestAnimationFrame(update);
      };
      rafRef.current = requestAnimationFrame(update);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isRunning]);

  const totalSec = Math.floor(elapsedMs / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  const hundredths = Math.floor((elapsedMs % 1000) / 10);

  const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(
    hundredths
  ).padStart(2, "0")}`;

  function handleLap() {
    if (!isRunning) return;
    setLaps((prev) => [elapsedMs, ...prev]);
  }

  function handleReset() {
    setIsRunning(false);
    setElapsedMs(0);
    setLaps([]);
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-border/80 bg-card shadow-md">
      <div className="flex items-center justify-between border-b border-border/50 bg-secondary/40 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-primary" />
          <span className="font-display text-sm font-semibold tracking-wide text-foreground">
            {label}
          </span>
        </div>
        <Badge variant={isRunning ? "default" : "outline"} className="text-xs font-mono">
          {isRunning ? "Running" : "Stopped"}
        </Badge>
      </div>

      <div className="p-4 space-y-4">
        <div className="text-center font-mono text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          {formatted}
        </div>

        <div className="flex items-center justify-center gap-2">
          <Button
            size="sm"
            variant={isRunning ? "secondary" : "default"}
            onClick={() => setIsRunning(!isRunning)}
            className="gap-1.5"
          >
            {isRunning ? (
              <>
                <Pause className="size-3.5" /> Pause
              </>
            ) : (
              <>
                <Play className="size-3.5" /> Start
              </>
            )}
          </Button>
          <Button size="sm" variant="outline" onClick={handleLap} disabled={!isRunning} className="gap-1">
            <Flag className="size-3.5" /> Lap
          </Button>
          <Button size="sm" variant="ghost" onClick={handleReset} className="gap-1">
            <RotateCcw className="size-3.5" /> Reset
          </Button>
        </div>

        {laps.length > 0 && (
          <div className="max-h-36 overflow-y-auto rounded-lg border border-border/40 bg-background/50 p-2 text-xs font-mono">
            <div className="flex justify-between font-bold text-muted-foreground pb-1 border-b border-border/30">
              <span>Lap</span>
              <span>Split Time</span>
            </div>
            <div className="divide-y divide-border/20 pt-1">
              {laps.map((lap, i) => {
                const lapSec = Math.floor(lap / 1000);
                const lm = Math.floor(lapSec / 60);
                const ls = lapSec % 60;
                const lh = Math.floor((lap % 1000) / 10);
                return (
                  <div key={i} className="flex justify-between py-1 text-foreground">
                    <span className="text-muted-foreground">Lap {laps.length - i}</span>
                    <span>
                      {String(lm).padStart(2, "0")}:{String(ls).padStart(2, "0")}.{String(lh).padStart(2, "0")}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. ICC 60-Second Bowling Stop-Clock                                */
/* ------------------------------------------------------------------ */

export function IccOverClockWidget() {
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [isRunning, setIsRunning] = useState(true);
  const [overCount, setOverCount] = useState(1);
  const [warnings, setWarnings] = useState(0);

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          playChimeSound();
          setIsRunning(false);
          setWarnings((w) => w + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, secondsLeft]);

  function nextOver() {
    setSecondsLeft(60);
    setIsRunning(true);
    setOverCount((prev) => prev + 1);
  }

  const isUrgent = secondsLeft <= 15;
  const isExpired = secondsLeft === 0;

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-amber-500/40 bg-card shadow-lg">
      <div className="flex items-center justify-between border-b border-amber-500/20 bg-amber-500/10 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="size-4 text-amber-400 animate-pulse" />
          <span className="font-display text-sm font-semibold tracking-wide text-foreground">
            ICC 60s Over Clock (Rule 41.9)
          </span>
        </div>
        <Badge variant={isExpired ? "destructive" : isUrgent ? "default" : "outline"} className="text-xs">
          Over #{overCount}
        </Badge>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Bowling Team Time to Start Over</span>
          <span>Warnings: <strong className="text-destructive font-mono">{warnings}/2</strong></span>
        </div>

        <div className="text-center font-mono text-5xl font-extrabold tracking-tight">
          <span
            className={
              isExpired
                ? "text-destructive animate-bounce"
                : isUrgent
                ? "text-amber-400 animate-pulse"
                : "text-primary"
            }
          >
            {String(secondsLeft).padStart(2, "0")}s
          </span>
        </div>

        <Progress
          value={(secondsLeft / 60) * 100}
          className={`h-2.5 ${isUrgent ? "bg-destructive/20" : "bg-secondary"}`}
        />

        {isExpired && (
          <div className="rounded bg-destructive/10 p-2 text-center text-xs text-destructive font-medium">
            ⚠️ 60s Elapsed! Bowling side receives an official ICC over-rate warning.
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-2">
          <Button
            size="sm"
            variant={isRunning ? "outline" : "default"}
            onClick={() => setIsRunning(!isRunning)}
            className="text-xs"
          >
            {isRunning ? <Pause className="size-3.5 mr-1" /> : <Play className="size-3.5 mr-1" />}
            {isRunning ? "Pause" : "Resume"}
          </Button>

          <Button size="sm" onClick={nextOver} className="bg-primary text-primary-foreground text-xs font-semibold">
            Next Over ➔
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Real-Time World Cricket Clocks & Timezone Widget               */
/* ------------------------------------------------------------------ */

interface CricketCity {
  city: string;
  country: string;
  venue: string;
  timeZone: string;
}

const CRICKET_CAPITALS: CricketCity[] = [
  { city: "Local Time", country: "Your Location", venue: "Current Device", timeZone: typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC" },
  { city: "Mumbai / Delhi", country: "India", venue: "Wankhede / Modi", timeZone: "Asia/Kolkata" },
  { city: "London", country: "England", venue: "Lord's / The Oval", timeZone: "Europe/London" },
  { city: "Melbourne", country: "Australia", venue: "MCG / SCG", timeZone: "Australia/Melbourne" },
  { city: "Dubai", country: "UAE", venue: "Dubai Int. Stadium", timeZone: "Asia/Dubai" },
  { city: "Bridgetown", country: "West Indies", venue: "Kensington Oval", timeZone: "America/Barbados" },
];

export function WorldClocksWidget() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-primary/25 bg-card shadow-md">
      <div className="flex items-center justify-between border-b border-border/50 bg-primary/10 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Globe className="size-4 text-primary" />
          <span className="font-display text-sm font-semibold tracking-wide text-foreground">
            Real-Time Cricket World Clocks
          </span>
        </div>
        <Badge variant="outline" className="font-mono text-[10px] text-primary border-primary/40">
          LIVE TICKING
        </Badge>
      </div>

      <div className="grid gap-2 p-3 sm:grid-cols-2">
        {CRICKET_CAPITALS.map((c) => {
          let timeStr = "";
          let dateStr = "";
          try {
            timeStr = now.toLocaleTimeString("en-US", {
              timeZone: c.timeZone,
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: true,
            });
            dateStr = now.toLocaleDateString("en-US", {
              timeZone: c.timeZone,
              weekday: "short",
              month: "short",
              day: "numeric",
            });
          } catch {
            timeStr = now.toLocaleTimeString();
            dateStr = now.toLocaleDateString();
          }

          const isLocal = c.city === "Local Time";

          return (
            <div
              key={c.city}
              className={`rounded-lg p-2.5 border transition-colors ${
                isLocal
                  ? "border-primary/40 bg-primary/5"
                  : "border-border/40 bg-secondary/30 hover:border-border/80"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-semibold text-foreground flex items-center gap-1">
                    {c.city} {isLocal && <span className="text-[10px] text-primary">● (You)</span>}
                  </div>
                  <div className="text-[10px] text-muted-foreground">{c.venue}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm font-bold text-primary">{timeStr}</div>
                  <div className="text-[10px] text-muted-foreground">{dateStr}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Live Match Schedule Countdown Widget                            */
/* ------------------------------------------------------------------ */

export function MatchCountdownWidget({ match }: { match: Match }) {
  const [timeLeft, setTimeLeft] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
  }>({ hours: 0, minutes: 0, seconds: 0, isPast: false });

  useEffect(() => {
    function calc() {
      const matchTime = new Date(match.scheduled_at).getTime();
      const diff = matchTime - Date.now();

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ hours, minutes, seconds, isPast: false });
    }

    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, [match.scheduled_at]);

  const scheduledDate = new Date(match.scheduled_at).toLocaleString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-primary/30 bg-card shadow-md">
      <div className="flex items-center justify-between border-b border-border/50 bg-secondary/50 px-4 py-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="size-3.5 text-primary" />
          <span>{scheduledDate}</span>
        </div>
        <Badge variant={match.status === "live" ? "default" : "outline"} className="text-[11px] font-mono">
          {match.status === "live" ? "🔴 LIVE NOW" : "SCHEDULED"}
        </Badge>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-bold text-foreground">
              {match.home?.short_name || "Home"} vs {match.away?.short_name || "Away"}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">{match.venue?.name || "Cricket Ground"}</span>
        </div>

        {match.status === "live" ? (
          <div className="rounded-lg bg-primary/10 p-3 text-center border border-primary/30">
            <div className="text-xs font-semibold text-primary">Match is in progress!</div>
            <div className="text-xs text-muted-foreground mt-0.5">{match.result_text || "Ball-by-ball in progress"}</div>
          </div>
        ) : (
          <div className="rounded-lg bg-secondary/40 p-3 text-center border border-border/40">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
              Time Remaining to Toss
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-primary">
              {String(timeLeft.hours).padStart(2, "0")}h : {String(timeLeft.minutes).padStart(2, "0")}m :{" "}
              {String(timeLeft.seconds).padStart(2, "0")}s
            </div>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <Link
            to="/matches/$matchId"
            params={{ matchId: match.id }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Open Match Center <ChevronRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

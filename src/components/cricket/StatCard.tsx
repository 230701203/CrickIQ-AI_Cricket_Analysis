import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  tone?: "default" | "primary" | "accent";
}) {
  const toneClass =
    tone === "primary" ? "text-primary" : tone === "accent" ? "text-accent" : "text-foreground";
  return (
    <div className="panel p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="label-caps">{label}</p>
        {Icon ? <Icon className="size-4 text-muted-foreground" /> : null}
      </div>
      <p className={`stat-value mt-2 ${toneClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function FactorList({ factors }: { factors: Array<{ label: string; value: string; weight: number }> }) {
  return (
    <ul className="space-y-3">
      {factors.map((f) => (
        <li key={f.label + f.value}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">{f.label}</span>
            <span className="text-muted-foreground">{f.value}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className={f.weight >= 0 ? "h-full rounded-full bg-primary" : "h-full rounded-full bg-destructive"}
              style={{ width: `${Math.min(100, Math.abs(f.weight) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-14 text-center">
      <p className="font-display text-xl">{title}</p>
      <p className="max-w-md text-sm text-muted-foreground">{body}</p>
      {action}
    </div>
  );
}

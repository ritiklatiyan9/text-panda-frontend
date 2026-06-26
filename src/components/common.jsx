import * as React from "react";
import { Check, Copy, Inbox, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, formatNumber } from "@/lib/utils";
import { toast } from "sonner";

export function PageHeader({ title, description, children }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

const toneStyles = {
  primary: "bg-primary/10 text-primary",
  success: "bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]",
  warning: "bg-[color-mix(in_oklch,var(--warning)_15%,transparent)] text-[var(--warning)]",
  info: "bg-[color-mix(in_oklch,var(--info)_15%,transparent)] text-[var(--info)]",
  destructive: "bg-destructive/10 text-destructive",
};

export function StatCard({ label, value, hint, icon: Icon, tone = "primary", trend }) {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
          {Icon && (
            <span className={cn("grid size-9 place-items-center rounded-lg", toneStyles[tone])}>
              <Icon className="size-4.5" />
            </span>
          )}
        </div>
        <div className="font-display mt-3 text-3xl font-semibold tracking-tight tabular-nums">{value}</div>
        {(hint || trend) && (
          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            {trend && <span className="font-medium text-[var(--success)]">{trend}</span>}
            {hint}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-6" />
      </div>
      <h4 className="mt-4 font-semibold">{title}</h4>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Loading({ label = "Loading…", className }) {
  return (
    <div className={cn("flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground", className)}>
      <Loader2 className="size-4 animate-spin" /> {label}
    </div>
  );
}

export function CopyButton({ value, size = "icon-sm", variant = "ghost", label }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <Button
      type="button"
      variant={variant}
      size={label ? "sm" : size}
      onClick={() => {
        navigator.clipboard?.writeText(value);
        setCopied(true);
        toast.success("Copied to clipboard");
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {label}
    </Button>
  );
}

// Lightweight SVG bar chart for daily message volume.
export function BarChart({ data, height = 140, valueKey = "total" }) {
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  return (
    <div className="flex items-end gap-1.5" style={{ height }}>
      {data.map((d, i) => {
        const h = Math.max(3, (d[valueKey] / max) * (height - 24));
        return (
          <div key={i} className="group relative flex flex-1 flex-col items-center justify-end gap-1.5">
            <div
              className="w-full rounded-md bg-gradient-to-t from-primary/60 to-primary transition-all hover:from-primary hover:to-violet-400"
              style={{ height: h }}
              title={`${d.date}: ${d[valueKey]} messages`}
            />
          </div>
        );
      })}
    </div>
  );
}

// Horizontal usage/quota bar.
export function MeterBar({ value, max, tone = "primary" }) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const color =
    pct >= 90 ? "bg-destructive" : pct >= 70 ? "bg-[var(--warning)]" : "bg-primary";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{formatNumber(value)} used</span>
        <span className="font-medium">{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function StateBadgeTone(state) {
  return (
    { Delivered: "success", Sent: "info", Pending: "warning", DryRun: "warning", Failed: "destructive" }[state] ||
    "secondary"
  );
}

import { cn } from "@/lib/utils";

const TONES = {
  info: "border-[color-mix(in_oklch,var(--info)_30%,transparent)] bg-[color-mix(in_oklch,var(--info)_8%,transparent)] text-[var(--info)]",
  success: "border-[color-mix(in_oklch,var(--success)_30%,transparent)] bg-[color-mix(in_oklch,var(--success)_8%,transparent)] text-[var(--success)]",
  warning: "border-[color-mix(in_oklch,var(--warning)_30%,transparent)] bg-[color-mix(in_oklch,var(--warning)_8%,transparent)] text-[var(--warning)]",
  destructive: "border-destructive/30 bg-destructive/8 text-destructive",
};

export function Alert({ tone = "info", icon: Icon, className, children }) {
  return (
    <div className={cn("flex items-start gap-3 rounded-xl border px-4 py-3 text-sm", TONES[tone], className)}>
      {Icon && <Icon className="mt-0.5 size-4 shrink-0" />}
      <div className="text-foreground/90">{children}</div>
    </div>
  );
}

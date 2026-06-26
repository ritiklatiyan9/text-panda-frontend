import { cn } from "@/lib/utils";

// Panda mark — clean two-tone SVG (reads on a light chip).
function PandaIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="13" cy="13" r="7" fill="#16181d" />
      <circle cx="35" cy="13" r="7" fill="#16181d" />
      <circle cx="24" cy="26" r="16" fill="#fff" stroke="#16181d" strokeWidth="1.5" />
      <ellipse cx="17" cy="24" rx="4.4" ry="5.8" fill="#16181d" transform="rotate(-16 17 24)" />
      <ellipse cx="31" cy="24" rx="4.4" ry="5.8" fill="#16181d" transform="rotate(16 31 24)" />
      <circle cx="17.6" cy="24.6" r="1.7" fill="#fff" />
      <circle cx="30.4" cy="24.6" r="1.7" fill="#fff" />
      <ellipse cx="24" cy="31" rx="2.3" ry="1.7" fill="#16181d" />
      <path d="M24 32.6 Q21 35.4 18.8 33.6 M24 32.6 Q27 35.4 29.2 33.6" stroke="#16181d" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// textPanda logo — panda mark + wordmark.
export function Logo({ className, showText = true, size = "default" }) {
  const box = size === "sm" ? "size-7" : "size-9";
  const icon = size === "sm" ? "size-5" : "size-6";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className={cn("grid place-items-center rounded-xl bg-white shadow-lg shadow-black/20 ring-1 ring-black/5", box)}>
        <PandaIcon className={icon} />
      </div>
      {showText && (
        <span className="font-display text-lg font-semibold tracking-tight">
          text<span className="text-primary">Panda</span>
        </span>
      )}
    </div>
  );
}

import { useRef } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// A Card with a cursor-following radial glow + gradient hairline border.
// Pointer position is written to CSS vars consumed by the `.spotlight` styles.
export function SpotlightCard({ className, children, ...props }) {
  const ref = useRef(null);

  function onMove(e) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }

  return (
    <Card
      ref={ref}
      onMouseMove={onMove}
      className={cn(
        "spotlight transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5",
        className,
      )}
      {...props}
    >
      {children}
    </Card>
  );
}

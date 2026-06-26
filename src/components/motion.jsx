import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Reveals children when scrolled into view (one-shot).
export function useInView({ threshold = 0.15, rootMargin = "0px 0px -10% 0px" } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.unobserve(el);
        }
      },
      { threshold, rootMargin },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold, rootMargin]);
  return [ref, inView];
}

// Scroll-reveal wrapper. `delay` in ms for staggering.
export function Reveal({ children, className, delay = 0, as: Tag = "div" }) {
  const [ref, inView] = useInView();
  return (
    <Tag ref={ref} className={cn("reveal", inView && "in", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

// Cycles through `words` with a smooth, crisp cross-fade. Two stacked layers
// animated purely with GPU transitions (opacity + translateY) — no remounts,
// so it never jerks and stays sharp.
export function RotatingWord({ words, interval = 2400, className }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % words.length), interval);
    return () => clearInterval(t);
  }, [words.length, interval]);
  const widest = words.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <span className="relative inline-flex align-baseline">
      {/* invisible spacer keeps width/height stable + correct baseline */}
      <span className="invisible whitespace-pre" aria-hidden>{widest}</span>
      {words.map((w, idx) => {
        const active = idx === i;
        return (
          <span
            key={w}
            aria-hidden={!active}
            className={cn(
              "absolute bottom-0 left-0 whitespace-pre transition-[opacity,transform] duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform",
              className,
            )}
            style={{
              opacity: active ? 1 : 0,
              transform: active ? "translateY(0)" : "translateY(0.4em)",
            }}
          >
            {w}
          </span>
        );
      })}
    </span>
  );
}

// Counts up to `value` when it enters the viewport.
export function Counter({ value, duration = 1400, suffix = "", prefix = "", decimals = 0, className }) {
  const [ref, inView] = useInView();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);
  return (
    <span ref={ref} className={className}>
      {prefix}{n.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}{suffix}
    </span>
  );
}

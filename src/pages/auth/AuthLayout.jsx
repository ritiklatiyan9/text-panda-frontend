import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo.jsx";
import { ThemeToggle } from "@/components/ThemeToggle.jsx";
import { ShieldCheck, Smartphone, Code2 } from "lucide-react";

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: form */}
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>

      {/* Right: brand panel */}
      <div className="bg-grid relative hidden flex-col justify-between border-l bg-muted/30 p-12 lg:flex">
        <div />
        <div>
          <h2 className="text-3xl font-bold tracking-tight">The complete SMS gateway platform.</h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            Onboard clients, manage your SIM fleet, and bill for usage — all from one place.
          </p>
          <div className="mt-8 space-y-4">
            {[
              [Smartphone, "Bring-your-own-SIM routing across many phones"],
              [Code2, "Clean REST API for SMS & OTP"],
              [ShieldCheck, "Bank-grade OTP security & per-tenant limits"],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4.5" />
                </div>
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} textPanda</p>
      </div>
    </div>
  );
}

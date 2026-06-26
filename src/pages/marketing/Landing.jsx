import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Check, CheckCheck, Code2, Gauge, KeyRound, ShieldCheck, Smartphone, Zap, Globe,
  Activity, CheckCircle2, MessageSquare, MessageSquareText, Lock, Send, Star, Download,
} from "lucide-react";
import { Logo } from "@/components/Logo.jsx";
import { ThemeToggle } from "@/components/ThemeToggle.jsx";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { SpotlightCard } from "@/components/SpotlightCard.jsx";
import { CodePreview } from "@/components/CodePreview.jsx";
import { Reveal, Counter, RotatingWord } from "@/components/motion.jsx";
import { api } from "@/lib/api.js";
import { useAuth } from "@/lib/auth.jsx";
import { cn, formatMoney, formatInt } from "@/lib/utils";

const PLAN_TAGLINE = {
  free: "For testing & side projects",
  starter: "For small teams getting started",
  growth: "For growing products",
  scale: "For high-volume senders",
};

const CARRIERS = ["Airtel", "Jio", "Vodafone", "T-Mobile", "AT&T", "Verizon", "Vi", "BSNL"];
const STEPS = [
  { n: "01", icon: Smartphone, title: "Client provides a SIM", desc: "Your customer ships you a SIM for their dedicated number." },
  { n: "02", icon: KeyRound, title: "You connect & assign", desc: "Slot it into a phone, register the SIM, hand over API keys." },
  { n: "03", icon: Zap, title: "They send via API", desc: "Clients send SMS, OTP & WhatsApp — metered against their plan." },
];
const AVATARS = [
  ["JC", "from-rose-400 to-orange-400"], ["RK", "from-sky-400 to-cyan-400"],
  ["AM", "from-violet-400 to-fuchsia-400"], ["SN", "from-emerald-400 to-teal-400"], ["+", "from-zinc-500 to-zinc-600"],
];

export default function Landing() {
  const { session } = useAuth();
  const [plans, setPlans] = useState([]);
  useEffect(() => { api.publicPlans().then((r) => setPlans(r.plans)).catch(() => {}); }, []);
  const dashHref = session ? (session.role === "admin" ? "/admin" : "/app") : "/login";

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">Features</a>
            <a href="#how" className="transition-colors hover:text-foreground">How it works</a>
            <a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a>
            <a href="#api" className="transition-colors hover:text-foreground">API</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {session ? (
              <Button asChild><Link to={dashHref}>Dashboard <ArrowRight className="size-4" /></Link></Button>
            ) : (
              <>
                <Button variant="ghost" asChild className="hidden sm:inline-flex"><Link to="/login">Sign in</Link></Button>
                <Button asChild><Link to="/register">Get started</Link></Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero — two column */}
      <section className="grain relative isolate overflow-hidden border-b border-border/60">
        <div className="bg-diagonal absolute inset-0 -z-10" />
        <div className="absolute -left-40 top-0 -z-10 size-[36rem] rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute -right-40 top-40 -z-10 size-[32rem] rounded-full bg-[var(--info)]/10 blur-[120px]" />

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:py-16">
          {/* Left: copy */}
          <div className="relative z-10 flex flex-col items-center text-center lg:items-start lg:text-left">
            <span className="inline-flex animate-in fade-in slide-in-from-bottom-2 items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground backdrop-blur duration-700">
              <span className="size-1.5 rounded-full bg-[var(--success)] live-dot" /> SMS · OTP · WhatsApp
            </span>
            <h1 className="animate-in fade-in slide-in-from-bottom-3 mt-6 flex flex-col items-center text-5xl font-semibold leading-[1.05] tracking-tight duration-700 sm:text-6xl lg:items-start xl:text-7xl">
              <span className="inline-flex items-baseline gap-x-3">Send <RotatingWord words={["SMS", "OTP", "WhatsApp", "Campaigns"]} className="text-gradient" /></span>
              <span>at scale, your way.</span>
            </h1>
            <p className="animate-in fade-in slide-in-from-bottom-4 mx-auto mt-6 max-w-md text-lg text-muted-foreground duration-1000 lg:mx-0">
              Connect phones &amp; SIMs, onboard clients, and resell metered messaging through one clean API —
              from a single operator console.
            </p>
            <div className="animate-in fade-in slide-in-from-bottom-5 mt-8 flex flex-wrap items-center justify-center gap-3 duration-1000 lg:justify-start">
              <Button size="xl" asChild className="group"><Link to="/register">Start free <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></Link></Button>
              <Button size="xl" variant="outline" asChild><a href="/textpanda.apk" download="textPanda.apk"><Download className="size-4" /> Download app</a></Button>
            </div>
            {/* trust row */}
            <div className="mt-8 flex items-center justify-center gap-4 lg:justify-start">
              <div className="flex -space-x-2.5">
                {AVATARS.map(([t, g]) => (
                  <span key={t} className={cn("grid size-8 place-items-center rounded-full bg-gradient-to-br text-[11px] font-semibold text-white ring-2 ring-background", g)}>{t}</span>
                ))}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-0.5 text-[var(--warning)]">{[0,1,2,3,4].map((i)=><Star key={i} className="size-3.5 fill-current" />)}</div>
                <div className="text-xs text-muted-foreground">Powering <span className="font-semibold text-foreground">500+</span> senders</div>
              </div>
            </div>
          </div>

          {/* Right: crafted stitched composition */}
          <div className="animate-in fade-in zoom-in-95 duration-1000">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* Carrier strip */}
      <section className="border-b border-border/60 py-9">
        <p className="mb-6 text-center font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Routes across every major carrier</p>
        <div className="marquee-mask overflow-hidden">
          <div className="marquee-track gap-12 pr-12">
            {[...CARRIERS, ...CARRIERS].map((c, i) => (
              <span key={i} className="font-display text-xl font-medium text-muted-foreground/40">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features — bento grid */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Platform</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Everything to operate a gateway</h2>
          <p className="mt-3 text-muted-foreground">A complete control plane — fleet, tenants, billing, bulk and a developer API — in one place.</p>
        </Reveal>
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <SpotlightCard className="h-full overflow-hidden">
              <CardContent className="flex h-full flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="max-w-sm">
                  <div className="mb-4 grid size-11 place-items-center rounded-xl bg-primary/12 text-primary"><Smartphone className="size-5.5" /></div>
                  <h3 className="text-lg font-semibold">Bring your own SIM</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Plug client SIMs into your managed phone fleet. Each SIM becomes a sending number you fully control and route across.</p>
                </div>
                <div className="shrink-0"><ChatBubbleVisual /></div>
              </CardContent>
            </SpotlightCard>
          </Reveal>
          <Reveal delay={80}><BentoCard icon={ShieldCheck} title="Secure OTP engine" desc="CSPRNG codes, hashed at rest, timing-safe verification, TTL & attempt limits." /></Reveal>
          <Reveal delay={120}><BentoCard icon={Code2} title="Developer-first API" desc="Send SMS, OTP & WhatsApp with one REST call, authenticated by per-client keys." /></Reveal>
          <Reveal delay={80} className="lg:col-span-2">
            <SpotlightCard className="h-full">
              <CardContent className="flex h-full flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="max-w-xs">
                  <div className="mb-4 grid size-11 place-items-center rounded-xl bg-primary/12 text-primary"><Activity className="size-5.5" /></div>
                  <h3 className="text-lg font-semibold">Throttled bulk that won’t get banned</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Excel upload, merge tags, randomized pacing and per-tenant quotas keep big campaigns safe.</p>
                </div>
                <Sparkline />
              </CardContent>
            </SpotlightCard>
          </Reveal>
          <Reveal delay={160}><BentoCard icon={Gauge} title="Per-tenant limits" desc="Plan-based rate limits and quotas isolate every client — no noisy neighbours." /></Reveal>
          <Reveal className="lg:col-span-3">
            <SpotlightCard>
              <CardContent className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="grid size-11 place-items-center rounded-xl bg-primary/12 text-primary"><Globe className="size-5.5" /></div>
                  <div>
                    <h3 className="text-lg font-semibold">Scales to 500+ clients</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Stateless auth, indexed lookups, pagination everywhere — fast as you grow.</p>
                  </div>
                </div>
                <div className="flex gap-8 font-display">
                  <Metric value={500} suffix="+" label="clients" />
                  <Metric value={99.9} suffix="%" label="SLA" decimals={1} />
                  <Metric value={180} prefix="<" suffix="ms" label="latency" />
                </div>
              </CardContent>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>

      {/* Console preview */}
      <section className="border-y border-border/60 bg-card/20">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">Operator console</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Run the whole business from one screen</h2>
            <p className="mt-3 text-muted-foreground">Revenue, fleet health, message volume and approvals — live.</p>
          </Reveal>
          <Reveal delay={120} className="mt-12"><ProductMock /></Reveal>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Workflow</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">SIM card to live API in three steps</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 120}>
              <div className="stitch h-full bg-card/40 p-6 transition-transform hover:-translate-y-1">
                <div className="mb-5 flex items-center justify-between">
                  <div className="grid size-11 place-items-center rounded-xl bg-primary/12 text-primary"><s.icon className="size-5" /></div>
                  <span className="font-mono text-2xl text-muted-foreground/30">{s.n}</span>
                </div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* API */}
      <section id="api" className="border-t border-border/60 bg-card/20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-widest text-primary">Developer experience</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Send your first message in 60 seconds</h2>
            <p className="mt-3 text-muted-foreground">Authenticate with an API key, POST a JSON body, done. SMS, OTP and WhatsApp share the same predictable interface.</p>
            <ul className="mt-7 space-y-3">
              {[[Lock, "Per-client API keys, hashed at rest"], [Gauge, "Plan-based rate limits & quotas"], [CheckCircle2, "Delivery state on every message"]].map(([Icon, t]) => (
                <li key={t} className="flex items-center gap-3 text-sm"><div className="grid size-8 place-items-center rounded-lg border border-border bg-card text-primary"><Icon className="size-4" /></div>{t}</li>
              ))}
            </ul>
            <Button className="group mt-8" asChild><Link to="/register">Get your API key <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></Link></Button>
          </Reveal>
          <Reveal delay={120}>
            <CodePreview tabs={[
              { label: "Send SMS", language: "bash", filename: "send-sms.sh", code: `curl https://api.textpanda.io/v1/sms/send \\\n  -H "X-API-Key: sk_live_••••••••••••" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "phoneNumbers": ["+919812345678"],\n    "message": "Your code is 4821"\n  }'\n\n# → { "ok": true, "state": "Sent" }` },
              { label: "Send OTP", language: "bash", filename: "send-otp.sh", code: `curl https://api.textpanda.io/v1/otp/send \\\n  -H "X-API-Key: sk_live_••••••••••••" \\\n  -H "Content-Type: application/json" \\\n  -d '{ "phoneNumber": "+919812345678" }'\n\n# → { "ok": true, "expiresInSeconds": 300 }` },
              { label: "Verify", language: "bash", filename: "verify.sh", code: `curl https://api.textpanda.io/v1/otp/verify \\\n  -H "X-API-Key: sk_live_••••••••••••" \\\n  -H "Content-Type: application/json" \\\n  -d '{ "phoneNumber": "+919812345678", "code": "482190" }'\n\n# → { "ok": true, "verified": true }` },
              { label: "Node", language: "js", filename: "send.js", code: `const res = await fetch("https://api.textpanda.io/v1/sms/send", {\n  method: "POST",\n  headers: {\n    "X-API-Key": process.env.TEXTPANDA_KEY,\n    "Content-Type": "application/json",\n  },\n  body: JSON.stringify({\n    phoneNumbers: ["+919812345678"],\n    message: "Your code is 4821",\n  }),\n});\nconst data = await res.json(); // { ok: true, state: "Sent" }` },
            ]} />
          </Reveal>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Pricing</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Simple, metered pricing</h2>
          <p className="mt-3 text-muted-foreground">Assign a plan per client. Upgrades stay in your hands — approve every request.</p>
        </Reveal>
        <div className="mt-12 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((p, i) => (
            <Reveal key={p.id} delay={i * 70} className="h-full">
              <div
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1.5",
                  p.popular
                    ? "border-primary/60 shadow-2xl shadow-primary/10 ring-1 ring-primary/40 lg:-translate-y-3"
                    : "border-border hover:border-foreground/15 hover:shadow-xl",
                )}
              >
                {/* top accent */}
                <div className={cn("h-1 w-full", p.popular ? "bg-gradient-to-r from-primary to-violet-400" : "bg-transparent")} />
                {p.popular && (
                  <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary-foreground ring-1 ring-inset ring-white/20">
                    <Star className="size-2.5 fill-current" /> Popular
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-mono text-sm uppercase tracking-wider text-muted-foreground">{p.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{PLAN_TAGLINE[p.slug] || ""}</p>

                  <div className="mt-5 flex items-end gap-1">
                    <span className="font-display text-4xl font-semibold tracking-tight">{p.priceCents === 0 ? "Free" : formatMoney(p.priceCents)}</span>
                    {p.priceCents > 0 && <span className="pb-1 text-sm text-muted-foreground">/mo</span>}
                  </div>

                  {/* highlight stats */}
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
                      <div className="font-display text-lg font-semibold tabular-nums">{formatInt(p.monthlyQuota)}</div>
                      <div className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground">msgs / mo</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
                      <div className="font-display text-lg font-semibold tabular-nums">{p.maxSims}</div>
                      <div className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground">SIM{p.maxSims > 1 ? "s" : ""}</div>
                    </div>
                  </div>

                  <Button asChild variant={p.popular ? "default" : "outline"} className="mt-5 w-full">
                    <Link to={`/register?plan=${p.slug}`}>{p.priceCents === 0 ? "Start free" : `Choose ${p.name}`}</Link>
                  </Button>

                  <hr className="hr-glow my-5" />
                  <ul className="flex-1 space-y-2.5 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-primary/15 text-primary"><Check className="size-2.5" /></span>
                        <span className="text-muted-foreground">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center font-mono text-xs text-muted-foreground">All plans include the full API · per-tenant rate limits · operator approval on upgrades</p>
      </section>

      {/* Android app */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <div className="grain surface surface-glow relative grid items-center gap-8 overflow-hidden rounded-3xl p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground"><Smartphone className="size-3" /> Android app</span>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Run the gateway from your phone</h2>
              <p className="mt-3 max-w-md text-muted-foreground">Install the textPanda Android app, connect your SIM, and turn any phone into a sending device — manage everything on the go.</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button size="xl" asChild className="group"><a href="/textpanda.apk" download="textPanda.apk"><Download className="size-4" /> Download APK <span className="ml-1 font-mono text-xs opacity-70">12 MB</span></a></Button>
                <span className="font-mono text-xs text-muted-foreground">Android 7+ · enable “unknown sources”</span>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-[220px] [perspective:1400px]">
                <div className="absolute -inset-8 -z-10 rounded-full bg-primary/15 blur-3xl" />
                <div className="[transform:rotateY(-12deg)_rotateX(6deg)]"><Phone /></div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <Reveal>
          <div className="grain surface surface-glow relative overflow-hidden rounded-3xl px-8 py-16 text-center sm:px-16">
            <div className="absolute left-1/2 top-0 -z-10 size-[28rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[100px]" />
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Ready to launch your gateway?</h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">Spin up the operator console, connect a device, and onboard your first client today.</p>
            <Button size="xl" className="group mt-8" asChild><Link to="/register">Create your account <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></Link></Button>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <Logo size="sm" />
          <p>© {new Date().getFullYear()} textPanda. Built on the SMS Gateway for Android.</p>
        </div>
      </footer>
    </div>
  );
}

/* ===========================  Crafted hero visual  =========================== */
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[600px]">
      <div className="absolute left-1/2 top-1/2 -z-10 size-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-primary/25 via-violet-500/10 to-[var(--info)]/15 blur-3xl" />

      {/* Laptop — big, angled (sm and up) */}
      <div className="hidden pl-10 [perspective:2200px] sm:block">
        <div className="origin-center [transform:rotateX(7deg)_rotateY(-13deg)]">
          <Laptop />
        </div>
      </div>

      {/* Phone — centered on mobile; overlapping the laptop on sm+ */}
      <div className="relative mx-auto w-[268px] sm:absolute sm:bottom-[-26px] sm:left-[-12px] sm:z-20 sm:w-[236px] sm:[transform:rotateY(-6deg)]">
        <Phone />
      </div>

      {/* Floating stitched cards (sm+) */}
     
     
    </div>
  );
}

function Phone() {
  return (
    <div className="relative rounded-[2.4rem] border-[9px] border-[#0b0c11] bg-[#0b0c11] device-shadow">
      <div className="absolute left-1/2 top-2 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-black" />
      <div className="overflow-hidden rounded-[1.85rem] bg-gradient-to-b from-[#12141c] to-[#0c0e14]">
        <div className="flex items-center gap-2.5 border-b border-white/5 bg-white/[0.03] px-3.5 pb-3 pt-7">
          <div className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-primary to-violet-500 text-white"><MessageSquareText className="size-4" /></div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold text-white">textPanda</div>
            <div className="flex items-center gap-1 text-[9px] text-emerald-400"><span className="size-1.5 rounded-full bg-emerald-400" /> online</div>
          </div>
          <div className="ml-auto font-mono text-[9px] text-white/30">09:41</div>
        </div>
        <div className="space-y-2.5 px-3 py-3.5" style={{ minHeight: 300 }}>
          <Bubble side="in">Your code is <span className="font-mono font-semibold text-white">4821</span> — expires in 5 min.</Bubble>
          <Receipt>Delivered · 0.4s</Receipt>
          <Bubble side="in" tone="wa">🎉 Flash sale! <b>30% off</b> ends tonight.</Bubble>
          <Bubble side="out">VERIFY</Bubble>
          <Typing />
        </div>
        <div className="flex items-center gap-2 border-t border-white/5 px-3 py-2.5">
          <div className="flex-1 rounded-full bg-white/5 px-3 py-1.5 text-[11px] text-white/35">Message…</div>
          <div className="grid size-7 place-items-center rounded-full bg-primary text-white shadow-lg shadow-primary/40"><Send className="size-3.5" /></div>
        </div>
      </div>
    </div>
  );
}

function Bubble({ side, tone, children }) {
  if (side === "out")
    return <div className="ml-auto w-fit max-w-[78%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[13px] font-medium text-primary-foreground shadow ring-1 ring-inset ring-white/15">{children}</div>;
  return (
    <div className={cn("w-fit max-w-[82%] rounded-2xl rounded-bl-md px-3.5 py-2 text-[13px]",
      tone === "wa" ? "bg-emerald-500/15 text-emerald-50 ring-1 ring-inset ring-emerald-400/20" : "bg-white/5 text-white/85")}>
      {children}
    </div>
  );
}
function Receipt({ children }) {
  return <div className="ml-auto flex w-fit items-center gap-1 pr-1 text-[10px] text-sky-400"><CheckCheck className="size-3" />{children}</div>;
}
function Typing() {
  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md bg-white/5 px-3 py-2.5">
      {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-white/40 floaty" style={{ animationDelay: `${i * 0.2}s`, animationDuration: "1s" }} />)}
    </div>
  );
}
function StitchCard({ tone, icon: Icon, title, sub }) {
  const c = tone === "ok" ? "text-[var(--success)]" : "text-[var(--info)]";
  return (
    <div className="stitch flex items-center gap-2.5 bg-card/95 px-3 py-2 shadow-xl backdrop-blur">
      <span className={cn("grid size-7 place-items-center rounded-lg bg-muted", c)}><Icon className="size-4" /></span>
      <span className="leading-tight"><span className="block text-xs font-semibold">{title}</span><span className="block font-mono text-[10px] text-muted-foreground">{sub}</span></span>
    </div>
  );
}

function Laptop() {
  const bars = [42, 60, 36, 74, 54, 90, 66, 100, 70, 88, 62, 96, 80, 94];
  const NAV = ["Dashboard", "Clients", "Devices", "Campaigns", "Billing"];
  const rows = [
    ["Acme Corp", "OTP", "Delivered", "text-emerald-400"],
    ["Globex", "SMS", "Sent", "text-sky-400"],
    ["Initech", "WhatsApp", "Delivered", "text-emerald-400"],
    ["Umbrella", "Bulk", "Running", "text-violet-400"],
  ];
  return (
    <div>
      {/* lid / screen */}
      <div className="rounded-t-2xl border border-white/10 bg-[#0b0c11] p-2.5 shadow-2xl">
        <div className="overflow-hidden rounded-xl bg-gradient-to-b from-[#12141c] to-[#0b0d13]">
          {/* browser bar */}
          <div className="flex items-center gap-1.5 border-b border-white/5 px-3.5 py-2.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-3 rounded-md bg-white/5 px-2.5 py-1 font-mono text-[10px] text-white/35">textpanda.io / dashboard</span>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] text-white/40"><span className="size-1.5 rounded-full bg-emerald-400" /> LIVE</span>
          </div>
          {/* app body: sidebar + main */}
          <div className="flex">
            <div className="hidden w-32 shrink-0 flex-col gap-1 border-r border-white/5 p-3 md:flex">
              <div className="mb-2 flex items-center gap-1.5"><span className="grid size-5 place-items-center rounded-md bg-white"><span className="size-2.5 rounded-full bg-[#16181d]" /></span><span className="text-[11px] font-semibold text-white">textPanda</span></div>
              {NAV.map((n, idx) => (
                <div key={n} className={cn("rounded-md px-2 py-1.5 text-[10px]", idx === 0 ? "bg-primary/20 text-primary" : "text-white/40")}>{n}</div>
              ))}
            </div>
            <div className="flex-1 space-y-3 p-3.5">
              <div className="grid grid-cols-3 gap-2.5">
                {[["MRR", "₹2,40,900", "text-emerald-400"], ["Messages", "184,920", "text-violet-300"], ["Delivery", "99.4%", "text-sky-300"]].map(([l, v, c]) => (
                  <div key={l} className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5">
                    <div className="font-mono text-[9px] uppercase tracking-wide text-white/35">{l}</div>
                    <div className={cn("mt-0.5 font-display text-[15px] font-semibold tabular-nums", c)}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                <div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-medium text-white/70">Message volume</span><span className="font-mono text-[9px] text-white/30">14d</span></div>
                <div className="flex h-24 items-end gap-1">
                  {bars.map((h, i) => <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-primary/35 to-primary" style={{ height: `${h}%` }} />)}
                </div>
              </div>
              <div className="overflow-hidden rounded-lg border border-white/5">
                {rows.map(([co, ty, st, c], i) => (
                  <div key={co} className={cn("flex items-center gap-2 px-3 py-1.5 text-[10px]", i % 2 ? "bg-white/[0.015]" : "")}>
                    <span className="font-medium text-white/75">{co}</span>
                    <span className="ml-auto rounded bg-white/5 px-1.5 py-0.5 font-mono text-[8px] uppercase text-white/50">{ty}</span>
                    <span className={cn("w-16 text-right", c)}>{st}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* hinge / base */}
      <div className="mx-auto h-3 w-[106%] -translate-x-[2.8%] rounded-b-2xl bg-gradient-to-b from-[#2a2d37] to-[#14161c] shadow-xl" />
      <div className="mx-auto h-1.5 w-[110%] -translate-x-[4.5%] rounded-b-lg bg-[#090a0e]" />
    </div>
  );
}

/* ===========================  shared bits  =========================== */
function BentoCard({ icon: Icon, title, desc }) {
  return (
    <SpotlightCard className="h-full">
      <CardContent className="space-y-3">
        <div className="grid size-11 place-items-center rounded-xl bg-primary/12 text-primary"><Icon className="size-5.5" /></div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </CardContent>
    </SpotlightCard>
  );
}
function Metric({ value, suffix, prefix, decimals = 0, label }) {
  return (
    <div>
      <div className="text-2xl font-semibold tabular-nums"><Counter value={value} suffix={suffix} prefix={prefix} decimals={decimals} /></div>
      <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
function ChatBubbleVisual() {
  return (
    <div className="w-56 space-y-2">
      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground shadow ring-1 ring-inset ring-white/15">Your textPanda code is <span className="font-mono font-semibold">4821</span></div>
      <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-sm text-muted-foreground">Delivered · 0.4s ✓✓</div>
    </div>
  );
}
function Sparkline() {
  const bars = [38, 52, 34, 66, 48, 80, 58, 92, 70, 86, 62, 98];
  return (
    <div className="flex h-24 w-full max-w-[220px] items-end gap-1.5 rounded-xl border border-border bg-card/50 p-3">
      {bars.map((h, i) => <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-primary/40 to-primary" style={{ height: `${h}%` }} />)}
    </div>
  );
}
function ProductMock() {
  const bars = [40, 55, 35, 70, 50, 85, 60, 95, 72, 88, 65, 100, 78, 92];
  return (
    <div className="surface surface-glow overflow-hidden rounded-2xl shadow-2xl">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-3 rounded-full bg-[#ff5f57]" /><span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-xs text-muted-foreground">app.textpanda.io / dashboard</span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground"><span className="size-1.5 rounded-full bg-[var(--success)] live-dot" /> LIVE</span>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-3">
        <Stat label="MRR" value="₹2,40,900" accent="text-[var(--success)]" />
        <Stat label="Messages / mo" value="184,920" accent="text-primary" />
        <Stat label="Delivery rate" value="99.4%" accent="text-[var(--info)]" />
        <div className="sm:col-span-2">
          <div className="flex h-32 items-end gap-1.5 rounded-xl border border-border bg-card/40 p-3">
            {bars.map((h, i) => <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-primary/35 to-primary" style={{ height: `${h}%` }} />)}
          </div>
        </div>
        <div className="space-y-2">
          {[["+91 98••• 210", "OTP", "Delivered"], ["+1 415••• 552", "SMS", "Sent"], ["+44 7••• 118", "OTP", "Delivered"]].map(([num, type, st]) => (
            <div key={num} className="flex items-center gap-2 rounded-lg border border-border bg-card/40 px-3 py-2 text-xs">
              <span className="font-mono text-muted-foreground">{num}</span>
              <span className="ml-auto rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] uppercase">{type}</span>
              <span className="text-[var(--success)]">{st}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
function Stat({ label, value, accent }) {
  return (
    <div className="rounded-xl border border-border bg-card/40 p-4">
      <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("mt-1 font-display text-xl font-semibold tabular-nums", accent)}>{value}</div>
    </div>
  );
}

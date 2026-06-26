import { useEffect, useState } from "react";
import { Check, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Loading } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { cn, formatMoney, formatInt } from "@/lib/utils";

export default function AdminPlans() {
  const [plans, setPlans] = useState(null);

  useEffect(() => { api.admin.plans().then((r) => setPlans(r.plans)); }, []);
  if (!plans) return <Loading />;

  return (
    <>
      <PageHeader title="Plans" description="Subscription tiers offered to your clients." />
      <div className="grid gap-5 lg:grid-cols-4">
        {plans.map((p) => (
          <Card key={p.id} className={cn("relative flex flex-col", p.popular && "ring-1 ring-primary")}>
            {p.popular && <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2">Popular</Badge>}
            <CardContent className="flex flex-1 flex-col">
              <div className="flex items-center gap-2">
                <div className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary"><Layers className="size-4.5" /></div>
                <h3 className="font-semibold">{p.name}</h3>
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-2xl font-bold">{p.priceCents === 0 ? "Free" : formatMoney(p.priceCents)}</span>
                {p.priceCents > 0 && <span className="text-xs text-muted-foreground">/mo</span>}
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <Row label="Quota" value={`${formatInt(p.monthlyQuota)}/mo`} />
                <Row label="Rate limit" value={`${p.rateLimitPerMin}/min`} />
                <Row label="Max SIMs" value={p.maxSims} />
              </dl>
              <ul className="mt-4 flex-1 space-y-2 border-t pt-4 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[var(--success)]" /><span className="text-muted-foreground">{f}</span></li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

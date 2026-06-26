import { useEffect, useState } from "react";
import { Check, Loader2, Sparkles, Receipt, Clock, Info } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert.jsx";
import { PageHeader, Loading, MeterBar, EmptyState } from "@/components/common.jsx";
import { TransactionsTable } from "@/components/TransactionsTable.jsx";
import { api } from "@/lib/api.js";
import { useAuth } from "@/lib/auth.jsx";
import { cn, formatMoney, formatNumber, formatInt } from "@/lib/utils";

export default function Billing() {
  const { refresh } = useAuth();
  const [plans, setPlans] = useState(null);
  const [me, setMe] = useState(null);
  const [txns, setTxns] = useState([]);
  const [requesting, setRequesting] = useState(null);

  async function load() {
    const [p, o, t] = await Promise.all([api.client.plans(), api.client.overview(), api.client.transactions()]);
    setPlans(p.plans);
    setMe(o.summary);
    setTxns(t.items);
  }
  useEffect(() => { load(); }, []);

  async function requestPlan(slug) {
    setRequesting(slug);
    try {
      const res = await api.client.requestPlan(slug);
      toast.success(res.activated ? "Plan activated" : "Request submitted — awaiting operator approval");
      await Promise.all([load(), refresh()]);
    } catch (err) {
      toast.error(err.message || "Request failed");
    } finally {
      setRequesting(null);
    }
  }

  if (!plans || !me) return <Loading />;
  const currentSlug = me.plan?.slug;
  const pending = me.pendingRequest;

  return (
    <>
      <PageHeader title="Billing & Plan" description="Request a plan — your operator reviews and approves it." />

      {pending && (
        <Alert tone="warning" icon={Clock}>
          <span className="font-medium text-foreground">Pending approval:</span> your request for the{" "}
          <strong>{pending.planName}</strong> plan ({formatMoney(pending.amountCents)}) is awaiting operator review.
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Sparkles className="size-4 text-primary" /> Current plan: {me.plan?.name}</CardTitle>
          <CardDescription>
            {me.plan?.priceCents === 0 ? "Free" : `${formatMoney(me.plan.priceCents)}/mo`} · renews {new Date(me.periodEnd).toLocaleDateString()}
            {me.subscriptionStatus !== "active" && <Badge variant="warning" className="ml-2 capitalize">{me.subscriptionStatus}</Badge>}
          </CardDescription>
        </CardHeader>
        <CardContent><MeterBar value={me.usage.messages} max={me.quota} /></CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-4">
        {plans.map((p) => {
          const current = p.slug === currentSlug;
          const isPending = pending?.planName === p.name;
          return (
            <Card key={p.id} className={cn("relative flex flex-col transition-shadow hover:shadow-md", p.popular && "ring-1 ring-primary", current && "border-primary")}>
              {p.popular && <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2">Popular</Badge>}
              <CardContent className="flex flex-1 flex-col">
                <h3 className="font-semibold">{p.name}</h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-bold">{p.priceCents === 0 ? "Free" : formatMoney(p.priceCents)}</span>
                  {p.priceCents > 0 && <span className="text-xs text-muted-foreground">/mo</span>}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{formatInt(p.monthlyQuota)} msgs · {p.maxSims} SIMs</div>
                <ul className="mt-4 flex-1 space-y-2 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[var(--success)]" /><span className="text-muted-foreground">{f}</span></li>
                  ))}
                </ul>
                <Button
                  className="mt-5"
                  disabled={current || isPending || !!pending || requesting === p.slug}
                  variant={current ? "outline" : p.popular ? "default" : "outline"}
                  onClick={() => requestPlan(p.slug)}
                >
                  {requesting === p.slug ? <Loader2 className="size-4 animate-spin" />
                    : current ? "Current plan"
                    : isPending ? "Pending approval"
                    : p.priceCents === 0 ? "Switch to Free"
                    : "Request plan"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        Paid plans require operator approval. Free plan changes apply instantly.
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Receipt className="size-4" /> Request history</CardTitle><CardDescription>Your plan requests and their status</CardDescription></CardHeader>
        <CardContent className="px-0">
          {txns.length === 0 ? <EmptyState icon={Receipt} title="No requests yet" description="Your plan requests will appear here." /> : <TransactionsTable rows={txns} />}
        </CardContent>
      </Card>
    </>
  );
}

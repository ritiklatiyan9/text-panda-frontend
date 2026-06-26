import { useEffect, useState } from "react";
import {
  Cpu, Smartphone, Loader2, Plus, Clock, CheckCircle2, XCircle, Download, ShieldCheck, Wifi,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert } from "@/components/ui/alert.jsx";
import { PageHeader, Loading, EmptyState } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { formatMoney, timeAgo } from "@/lib/utils";

const STATUS = { pending: { tone: "warning", icon: Clock, label: "Awaiting approval" }, approved: { tone: "success", icon: CheckCircle2, label: "Approved & connected" }, rejected: { tone: "destructive", icon: XCircle, label: "Rejected" } };

export default function Hardware() {
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() { setData(await api.client.hardware()); }
  useEffect(() => { load(); }, []);

  if (!data) return <Loading />;
  const hasPending = data.requests.some((r) => r.status === "pending");

  return (
    <>
      <PageHeader title="My Hardware" description="Use your own phone & SIM. Install the app, connect it here, and send from your own number.">
        <RequestDialog open={open} setOpen={setOpen} fee={data.platformFeeCents} disabled={hasPending} onDone={load} />
      </PageHeader>

      {/* How it works */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Cpu className="size-4 text-primary" /> How it works</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-4">
          {[
            ["1", Download, "Install the app", "Install SMS Gateway for Android on your phone."],
            ["2", ShieldCheck, "Get your API ID & password", "In the app → Cloud server / Local server, copy the username & password."],
            ["3", Plus, "Connect it here", "Submit those credentials + your SIM number below."],
            ["4", CheckCircle2, "We approve it", "Once approved, your SIM powers all your sending."],
          ].map(([n, Icon, t, d]) => (
            <div key={n} className="rounded-xl border bg-muted/30 p-4">
              <div className="mb-2 flex items-center justify-between"><span className="grid size-8 place-items-center rounded-lg bg-primary/12 text-primary"><Icon className="size-4" /></span><span className="font-mono text-lg text-muted-foreground/30">{n}</span></div>
              <div className="text-sm font-medium">{t}</div>
              <div className="mt-1 text-xs text-muted-foreground">{d}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Connected SIMs */}
      {data.sims.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Connected numbers</CardTitle><CardDescription>These power your SMS, OTP and campaigns.</CardDescription></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.sims.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-xl border p-4">
                <span className="grid size-10 place-items-center rounded-xl bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]"><Smartphone className="size-5" /></span>
                <div className="min-w-0">
                  <div className="font-mono text-sm font-medium">{s.phoneNumber}</div>
                  <div className="text-xs text-muted-foreground">{s.carrier} · {s.deviceName}</div>
                </div>
                <Badge variant="success" className="ml-auto gap-1"><Wifi className="size-3" /> {s.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Requests */}
      <Card className="gap-0">
        <CardHeader><CardTitle>Requests</CardTitle></CardHeader>
        <CardContent className="px-0 pt-2">
          {data.requests.length === 0 ? (
            <EmptyState icon={Cpu} title="No hardware connected yet" description="Request your own device to send from your own SIM."
              action={<Button onClick={() => setOpen(true)}><Plus className="size-4" /> Request hardware</Button>} />
          ) : (
            <div className="divide-y">
              {data.requests.map((r) => {
                const st = STATUS[r.status] || STATUS.pending;
                const Icon = st.icon;
                return (
                  <div key={r.id} className="flex items-center gap-3 px-6 py-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground"><Smartphone className="size-4.5" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{r.deviceName} · <span className="font-mono">{r.phoneNumber}</span></div>
                      <div className="text-xs text-muted-foreground">{r.model} · {r.carrier} · {timeAgo(r.createdAt)}</div>
                    </div>
                    <span className="hidden text-xs text-muted-foreground sm:block">Platform fee {formatMoney(r.platformFeeCents)}</span>
                    <Badge variant={st.tone} className="gap-1"><Icon className="size-3" /> {st.label}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function RequestDialog({ open, setOpen, fee, disabled, onDone }) {
  const [form, setForm] = useState({ deviceName: "", model: "", username: "", password: "", phoneNumber: "", carrier: "", gatewayUrl: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...form };
      if (!body.gatewayUrl) delete body.gatewayUrl;
      await api.client.requestHardware(body);
      toast.success("Request submitted — pending operator approval");
      setForm({ deviceName: "", model: "", username: "", password: "", phoneNumber: "", carrier: "", gatewayUrl: "" });
      setOpen(false);
      onDone();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button disabled={disabled}><Plus className="size-4" /> Request hardware</Button></DialogTrigger>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Connect your own device</DialogTitle>
            <DialogDescription>Enter your SMS Gateway app credentials and SIM details. An operator reviews and approves it.</DialogDescription>
          </DialogHeader>
          <div className="my-4 space-y-4">
            <Alert tone="info" icon={Download}>
              Don’t have the app? Install <a className="underline" href="https://sms-gate.app/" target="_blank" rel="noreferrer">SMS Gateway for Android</a>, open it, and copy the username/password from the Cloud or Local server section.
            </Alert>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2"><Label>Device name</Label><Input value={form.deviceName} onChange={set("deviceName")} placeholder="My Pixel" required /></div>
              <div className="space-y-2"><Label>Model</Label><Input value={form.model} onChange={set("model")} placeholder="Pixel 8" /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2"><Label>App username (API ID)</Label><Input value={form.username} onChange={set("username")} placeholder="from the app" required /></div>
              <div className="space-y-2"><Label>App password</Label><Input type="password" value={form.password} onChange={set("password")} placeholder="from the app" required /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2"><Label>SIM phone number</Label><Input value={form.phoneNumber} onChange={set("phoneNumber")} placeholder="+919812345678" required /></div>
              <div className="space-y-2"><Label>Carrier</Label><Input value={form.carrier} onChange={set("carrier")} placeholder="Jio" /></div>
            </div>
            <div className="space-y-2"><Label>Gateway URL <span className="text-muted-foreground">(optional — for Local mode)</span></Label><Input value={form.gatewayUrl} onChange={set("gatewayUrl")} placeholder="https://api.sms-gate.app/3rdparty/v1" /></div>
            <Alert tone="warning" icon={ShieldCheck}>A platform fee of <strong>{formatMoney(fee)}</strong> applies once approved.</Alert>
          </div>
          <DialogFooter><Button type="submit" disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : "Submit request"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

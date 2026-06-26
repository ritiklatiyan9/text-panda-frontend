import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Megaphone, Plus, Play, Pause, X, MessageSquare, Send, Loader2, CheckCircle2, AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader, Loading, EmptyState } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { cn, formatNumber, timeAgo } from "@/lib/utils";

const STATUS_TONE = { running: "info", completed: "success", queued: "secondary", paused: "warning", failed: "destructive", canceled: "destructive" };

function Progress({ value, status }) {
  const color = status === "completed" ? "bg-[var(--success)]" : status === "paused" ? "bg-[var(--warning)]" : "bg-primary";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${value}%` }} />
    </div>
  );
}

export default function Campaigns() {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [active, setActive] = useState(null);

  const load = useCallback(async () => {
    const r = await api.client.campaigns("?pageSize=50");
    setItems(r.items);
    return r.items;
  }, []);

  useEffect(() => { load(); }, [load]);

  // Live refresh while anything is running.
  useEffect(() => {
    const anyRunning = items?.some((c) => c.status === "running" || c.status === "queued");
    if (!anyRunning) return;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [items, load]);

  return (
    <>
      <PageHeader title="Bulk Campaigns" description="Send SMS & WhatsApp to your lists — throttled to stay safe.">
        <Button onClick={() => navigate("/app/campaigns/new")}><Plus className="size-4" /> New campaign</Button>
      </PageHeader>

      {!items ? <Loading /> : items.length === 0 ? (
        <Card><CardContent><EmptyState icon={Megaphone} title="No campaigns yet"
          description="Create a campaign to blast SMS or WhatsApp to a contact list."
          action={<Button onClick={() => navigate("/app/campaigns/new")}><Plus className="size-4" /> New campaign</Button>} /></CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {items.map((c) => (
            <Card key={c.id} className="cursor-pointer transition-colors hover:border-foreground/15" onClick={() => setActive(c)}>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={cn("grid size-10 place-items-center rounded-xl", c.channel === "whatsapp" ? "bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]" : "bg-primary/12 text-primary")}>
                    {c.channel === "whatsapp" ? <MessageSquare className="size-5" /> : <Send className="size-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{c.name}</span>
                      <Badge variant="outline" className="font-mono text-[10px] uppercase">{c.channel}</Badge>
                    </div>
                    <div className="truncate text-xs text-muted-foreground">{c.message}</div>
                  </div>
                  <Badge variant={STATUS_TONE[c.status]} className="capitalize">{c.status}</Badge>
                </div>
                <Progress value={c.progress} status={c.status} />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatNumber(c.sent)} sent · {c.failed} failed · {formatNumber(c.total)} total ({c.progress}%)</span>
                  <span>{c.ratePerMin}/min · {timeAgo(c.createdAt)}</span>
                </div>
                {c.statusReason && <div className="text-xs text-[var(--warning)]">{c.statusReason}</div>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <DetailDialog campaign={active} onClose={() => setActive(null)} onChanged={load} />
    </>
  );
}

function DetailDialog({ campaign, onClose, onChanged }) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!campaign) { setData(null); return; }
    let alive = true;
    const refresh = async () => {
      try {
        const res = await api.client.campaign(campaign.id);
        if (alive) setData(res);
      } catch { /* ignore */ }
    };
    refresh();
    const t = setInterval(() => {
      const st = data?.campaign?.status || campaign.status;
      if (st === "running" || st === "queued") refresh();
    }, 4000);
    return () => { alive = false; clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign]);

  async function control(action) {
    setBusy(true);
    try {
      await api.client.campaignControl(campaign.id, action);
      toast.success(`Campaign ${action === "cancel" ? "canceled" : action + "d"}`);
      setData(await api.client.campaign(campaign.id));
      onChanged();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  if (!campaign) return null;
  const c = data?.campaign || campaign;
  const counts = data?.counts;

  return (
    <Dialog open={!!campaign} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">{c.name}<Badge variant="outline" className="font-mono text-[10px] uppercase">{c.channel}</Badge></DialogTitle>
          <DialogDescription className="break-words">{c.message}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Progress value={c.progress} status={c.status} />
          <div className="grid grid-cols-4 gap-2 text-center">
            <Stat label="Total" value={formatNumber(c.total)} />
            <Stat label="Sent" value={formatNumber(c.sent)} tone="text-[var(--success)]" />
            <Stat label="Failed" value={formatNumber(c.failed)} tone="text-destructive" />
            <Stat label="Pending" value={counts ? formatNumber(counts.pending) : "—"} />
          </div>

          <div className="flex gap-2">
            {c.status === "running" && <Button size="sm" variant="outline" disabled={busy} onClick={() => control("pause")}><Pause className="size-3.5" /> Pause</Button>}
            {c.status === "paused" && <Button size="sm" disabled={busy} onClick={() => control("resume")}><Play className="size-3.5" /> Resume</Button>}
            {["running", "paused", "queued"].includes(c.status) && <Button size="sm" variant="outline" disabled={busy} onClick={() => control("cancel")}><X className="size-3.5" /> Cancel</Button>}
            {c.status === "completed" && <span className="flex items-center gap-1.5 text-sm text-[var(--success)]"><CheckCircle2 className="size-4" /> Completed</span>}
          </div>

          {data?.sample?.length > 0 && (
            <div className="max-h-56 overflow-y-auto rounded-lg border">
              {data.sample.map((r, i) => (
                <div key={i} className="flex items-center justify-between border-b px-3 py-2 text-xs last:border-0">
                  <span className="font-mono">{r.phone}</span>
                  <Badge variant={r.status === "sent" ? "success" : r.status === "failed" ? "destructive" : "secondary"}>{r.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-2">
      <div className={cn("font-display text-lg font-semibold tabular-nums", tone)}>{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}

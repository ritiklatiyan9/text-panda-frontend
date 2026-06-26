import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, Send, MessageSquare, Upload, Download, FileSpreadsheet, Loader2, Rocket,
  CheckCircle2, AlertTriangle, Gauge,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert.jsx";
import { PageHeader, Loading } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { useAuth } from "@/lib/auth.jsx";
import { parseContactsFile, downloadTemplate } from "@/lib/excel.js";
import { cn, formatNumber } from "@/lib/utils";

export default function NewCampaign() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [params] = useSearchParams();
  const fileRef = useRef(null);

  const [lists, setLists] = useState(null);
  const [me, setMe] = useState(session?.user || null);
  const [channel, setChannel] = useState("sms");
  const [waMode, setWaMode] = useState("text");
  const [waTemplates, setWaTemplates] = useState([]);
  const [waTemplate, setWaTemplate] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [rate, setRate] = useState("");
  const [source, setSource] = useState(params.get("list") ? "list" : "list"); // list | upload
  const [listId, setListId] = useState(params.get("list") || "");
  const [parsed, setParsed] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.client.lists().then((r) => { setLists(r.lists); if (!params.get("list") && r.lists[0]) setListId(r.lists[0].id); });
    api.client.overview().then((r) => setMe(r.summary)).catch(() => {});
    api.client.waTemplates().then((r) => setWaTemplates(r.templates.filter((t) => t.status === "approved"))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedTemplate = waTemplates.find((t) => t.name === waTemplate);
  const usingTemplate = channel === "whatsapp" && waMode === "template";

  const selectedList = lists?.find((l) => l.id === listId);
  const recipientCount = source === "upload" ? parsed?.total || 0 : selectedList?.contactCount || 0;
  const sampleVars = source === "upload" ? parsed?.contacts?.[0] : null;
  const waReady = me?.whatsapp?.configured;

  const preview = useMemo(() => {
    const demo = sampleVars || { name: "Jane", vars: { city: "Delhi", offer: "20% OFF" } };
    return message
      .replace(/\{\{\s*name\s*\}\}/gi, demo.name || "Jane")
      .replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (demo.vars && demo.vars[k]) || `{${k}}`);
  }, [message, sampleVars]);

  const segs = Math.max(1, Math.ceil(message.length / 160));
  const quotaLeft = me ? me.remaining : null;
  const overQuota = quotaLeft != null && recipientCount > quotaLeft;

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await parseContactsFile(file);
      if (!res.total) return toast.error("No valid phone numbers found.");
      setParsed(res);
      if (!name) setName(file.name.replace(/\.(xlsx|xls|csv)$/i, ""));
    } catch { toast.error("Could not read that file."); }
  }

  async function launch() {
    if (usingTemplate && !waTemplate) return toast.error("Pick an approved template.");
    if (!usingTemplate && !message.trim()) return toast.error("Write a message first.");
    if (recipientCount === 0) return toast.error("Add recipients (pick a list or upload a file).");
    setBusy(true);
    try {
      const effectiveMessage = usingTemplate ? selectedTemplate?.body || "(template)" : message.trim();
      const body = {
        name: name.trim() || "Untitled campaign", channel, message: effectiveMessage,
        ...(rate ? { ratePerMin: Number(rate) } : {}),
        ...(channel === "whatsapp"
          ? { waMode, ...(usingTemplate ? { waTemplate, waLanguage: selectedTemplate?.language } : {}) }
          : {}),
        ...(source === "list" ? { listId } : { contacts: parsed.contacts }),
      };
      await api.client.createCampaign(body);
      toast.success("Campaign launched 🚀");
      navigate("/app/campaigns");
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  if (lists === null) return <Loading />;

  return (
    <>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/app/campaigns")}><ArrowLeft className="size-4" /></Button>
        <PageHeader title="New Campaign" description="Blast SMS or WhatsApp to a contact list — safely throttled." />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Channel */}
          <Card>
            <CardHeader><CardTitle>Channel</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <ChannelTile active={channel === "sms"} onClick={() => setChannel("sms")} icon={Send} title="SMS" desc="Send via your assigned SIMs" />
              <ChannelTile active={channel === "whatsapp"} onClick={() => setChannel("whatsapp")} icon={MessageSquare} title="WhatsApp" desc={waReady ? "Business API configured" : "Dry-run until configured"} />
            </CardContent>
          </Card>

          {channel === "whatsapp" && !waReady && (
            <Alert tone="warning" icon={AlertTriangle}>
              WhatsApp isn’t configured yet — messages will run in dry-run (logged, not delivered). Add your Business API keys in <strong>Settings</strong>.
            </Alert>
          )}

          {channel === "whatsapp" && (
            <Card>
              <CardHeader><CardTitle>WhatsApp send mode</CardTitle><CardDescription>Bulk WhatsApp needs an approved template. Free text only reaches users who messaged you in the last 24h.</CardDescription></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Button size="sm" variant={waMode === "template" ? "default" : "outline"} onClick={() => setWaMode("template")}>Approved template</Button>
                  <Button size="sm" variant={waMode === "text" ? "default" : "outline"} onClick={() => setWaMode("text")}>Free text (24h)</Button>
                </div>
                {waMode === "template" && (
                  waTemplates.length === 0 ? (
                    <Alert tone="info" icon={AlertTriangle}>No approved templates yet. Add and approve one in <strong>WhatsApp Templates</strong>.</Alert>
                  ) : (
                    <Select value={waTemplate} onValueChange={setWaTemplate}>
                      <SelectTrigger><SelectValue placeholder="Choose an approved template" /></SelectTrigger>
                      <SelectContent>
                        {waTemplates.map((t) => <SelectItem key={t.id} value={t.name}>{t.name} · {t.category}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )
                )}
              </CardContent>
            </Card>
          )}

          {/* Recipients */}
          <Card>
            <CardHeader><CardTitle>Recipients</CardTitle><CardDescription>Use a saved list or upload a new file.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button size="sm" variant={source === "list" ? "default" : "outline"} onClick={() => setSource("list")}>Saved list</Button>
                <Button size="sm" variant={source === "upload" ? "default" : "outline"} onClick={() => setSource("upload")}>Upload Excel</Button>
              </div>

              {source === "list" ? (
                lists.length === 0 ? (
                  <Alert tone="info" icon={FileSpreadsheet}>No saved lists yet. Switch to <strong>Upload Excel</strong> or create one in Contact Lists.</Alert>
                ) : (
                  <Select value={listId} onValueChange={setListId}>
                    <SelectTrigger><SelectValue placeholder="Choose a list" /></SelectTrigger>
                    <SelectContent>
                      {lists.map((l) => <SelectItem key={l.id} value={l.id}>{l.name} ({formatNumber(l.contactCount)})</SelectItem>)}
                    </SelectContent>
                  </Select>
                )
              ) : (
                <>
                  <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={onFile} />
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload className="size-4" /> Choose file</Button>
                    <Button variant="ghost" onClick={downloadTemplate}><Download className="size-4" /> Template</Button>
                  </div>
                  {parsed && (
                    <div className="flex items-center gap-2 rounded-lg border border-[color-mix(in_oklch,var(--success)_30%,transparent)] bg-[color-mix(in_oklch,var(--success)_8%,transparent)] p-3 text-sm">
                      <CheckCircle2 className="size-4 text-[var(--success)]" />
                      <strong>{parsed.total}</strong> valid {parsed.skipped ? <span className="text-muted-foreground">· {parsed.skipped} skipped</span> : null}
                      {parsed.columns.length ? <span className="text-muted-foreground">· vars: {parsed.columns.join(", ")}</span> : null}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Compose */}
          <Card>
            <CardHeader>
              <CardTitle>Message</CardTitle>
              <CardDescription>Use <code className="font-mono">{"{{name}}"}</code> and your column names like <code className="font-mono">{"{{city}}"}</code> to personalize.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label>Campaign name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Diwali promo blast" />
              </div>
              {usingTemplate ? (
                <div className="space-y-2">
                  <Label>Template body</Label>
                  <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                    {selectedTemplate ? selectedTemplate.body : <span className="text-muted-foreground">Pick an approved template above.</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">Template variables are filled with each recipient’s name automatically.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label>Message</Label>
                    <Textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Hi {{name}}, enjoy {{offer}} this Diwali!" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{message.length} chars{channel === "sms" ? ` · ${segs} segment${segs > 1 ? "s" : ""}` : ""}</span>
                      <button type="button" className="flex items-center gap-1 hover:text-foreground" onClick={() => setMessage((m) => m + "{{name}}")}>+ insert {"{{name}}"}</button>
                    </div>
                  </div>
                  {message && (
                    <div className="rounded-lg border bg-muted/30 p-3">
                      <div className="mb-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Preview</div>
                      <div className="text-sm">{preview}</div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Summary / launch */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardHeader><CardTitle>Review & launch</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Row label="Channel" value={<Badge variant="outline" className="uppercase">{channel}</Badge>} />
              <Row label="Recipients" value={<span className="font-semibold tabular-nums">{formatNumber(recipientCount)}</span>} />
              <Row label="Send rate" value={
                <div className="flex items-center gap-1">
                  <Input value={rate} onChange={(e) => setRate(e.target.value.replace(/\D/g, ""))} placeholder="auto" className="h-7 w-16 text-right" />
                  <span className="text-xs text-muted-foreground">/min</span>
                </div>
              } />
              {me && <Row label="Quota left" value={<span className={cn("tabular-nums", overQuota && "text-destructive")}>{formatNumber(quotaLeft)}</span>} />}

              <div className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5 font-medium text-foreground"><Gauge className="size-3.5" /> Anti-ban protection</div>
                <p className="mt-1">Sends are throttled with randomized delays and spread across {channel === "sms" ? "your SIMs" : "time"} to avoid spam flags.</p>
              </div>

              {overQuota && <Alert tone="warning" icon={AlertTriangle}>Recipients exceed your remaining quota. Upgrade your plan or reduce the list.</Alert>}

              <Button className="w-full" size="lg" disabled={busy || overQuota || recipientCount === 0 || (usingTemplate ? !waTemplate : !message.trim())} onClick={launch}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : <><Rocket className="size-4" /> Launch campaign</>}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function ChannelTile({ active, onClick, icon: Icon, title, desc }) {
  return (
    <button onClick={onClick} className={cn(
      "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
      active ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:border-foreground/15",
    )}>
      <span className={cn("grid size-10 place-items-center rounded-lg", active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}><Icon className="size-5" /></span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{desc}</span>
      </span>
    </button>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      {value}
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  MessageSquareText, Search, Plus, Check, Loader2, Trash2, Send, ExternalLink, Copy, ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Alert } from "@/components/ui/alert.jsx";
import { PageHeader, Loading, EmptyState, CopyButton } from "@/components/common.jsx";
import { Sparkles } from "lucide-react";
import { api } from "@/lib/api.js";
import { cn, timeAgo } from "@/lib/utils";

const META_TONE = { MARKETING: "info", UTILITY: "secondary", AUTHENTICATION: "warning" };
const STATUS_TONE = { draft: "secondary", submitted: "warning", approved: "success", rejected: "destructive" };

export default function WaTemplates() {
  const [catalog, setCatalog] = useState(null);
  const [categories, setCategories] = useState([]);
  const [mine, setMine] = useState([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [submitFor, setSubmitFor] = useState(null);

  async function loadMine() { setMine((await api.client.waTemplates()).templates); }
  useEffect(() => {
    api.client.waCatalog().then((r) => { setCatalog(r.templates); setCategories(["All", ...r.categories]); });
    loadMine();
  }, []);

  const adoptedNames = useMemo(() => new Set(mine.map((t) => t.name)), [mine]);
  const filtered = useMemo(() => {
    if (!catalog) return [];
    return catalog.filter((t) => (cat === "All" || t.category === cat) && (!q || (t.name + t.body).toLowerCase().includes(q.toLowerCase())));
  }, [catalog, cat, q]);

  async function adopt(t) {
    try {
      await api.client.addWaTemplate({ name: t.name, category: t.category, metaCategory: t.metaCategory, language: t.language, body: t.body });
      toast.success("Added to your templates — submit it to Meta to start sending");
      loadMine();
    } catch (err) { toast.error(err.message); }
  }
  async function setStatus(t, status) {
    try { await api.client.setWaTemplateStatus(t.id, status); toast.success(`Marked ${status}`); loadMine(); }
    catch (err) { toast.error(err.message); }
  }
  async function del(t) {
    try { await api.client.deleteWaTemplate(t.id); toast.success("Removed"); loadMine(); }
    catch (err) { toast.error(err.message); }
  }

  if (!catalog) return <Loading />;

  return (
    <>
      <PageHeader title="WhatsApp Templates" description="Bulk WhatsApp needs Meta-approved templates. Pick a ready-made one, or craft your own and send it for approval.">
        <CreateTemplateDialog onCreated={loadMine} />
      </PageHeader>

      <Alert tone="info" icon={ShieldCheck}>
        WhatsApp only allows free-form text within 24h of a user messaging you. For campaigns you must use an <strong>approved template</strong>. Adopt one below, submit it to Meta, and mark it approved — then it’s usable in campaigns.
      </Alert>

      <Tabs defaultValue="library">
        <TabsList>
          <TabsTrigger value="library"><MessageSquareText className="size-4" /> Library (50)</TabsTrigger>
          <TabsTrigger value="mine"><Check className="size-4" /> My templates ({mine.length})</TabsTrigger>
        </TabsList>

        {/* Library */}
        <TabsContent value="library" className="space-y-4 pt-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search templates…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <Button key={c} size="sm" variant={cat === c ? "default" : "outline"} onClick={() => setCat(c)}>{c}</Button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t) => (
              <Card key={t.name} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs">{t.name}</span>
                    <Badge variant={META_TONE[t.metaCategory]}>{t.metaCategory}</Badge>
                  </div>
                  <div className="flex-1 rounded-lg border bg-muted/30 p-3 text-sm">{t.body}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{t.category} · {t.variables} var{t.variables === 1 ? "" : "s"}</span>
                    {adoptedNames.has(t.name)
                      ? <Badge variant="success" className="gap-1"><Check className="size-3" /> Added</Badge>
                      : <Button size="sm" variant="outline" onClick={() => adopt(t)}><Plus className="size-3.5" /> Use</Button>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {filtered.length === 0 && <EmptyState icon={Search} title="No templates match" />}
        </TabsContent>

        {/* Mine */}
        <TabsContent value="mine" className="pt-2">
          {mine.length === 0 ? (
            <Card><CardContent><EmptyState icon={MessageSquareText} title="No templates adopted yet" description="Add templates from the Library tab to start." /></CardContent></Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {mine.map((t) => (
                <Card key={t.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="font-mono text-sm">{t.name}</CardTitle>
                      <Badge variant={STATUS_TONE[t.status]} className="capitalize">{t.status}</Badge>
                    </div>
                    <CardDescription>{t.category} · {t.metaCategory} · {timeAgo(t.createdAt)}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="rounded-lg border bg-muted/30 p-3 text-sm">{t.body}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {t.status === "draft" && <Button size="sm" onClick={() => setSubmitFor(t)}><Send className="size-3.5" /> Submit to Meta</Button>}
                      {t.status === "submitted" && <Button size="sm" onClick={() => setStatus(t, "approved")}><Check className="size-3.5" /> Mark approved</Button>}
                      {t.status === "approved" && <Badge variant="success" className="gap-1"><Check className="size-3" /> Ready for campaigns</Badge>}
                      {t.status === "rejected" && <Button size="sm" variant="outline" onClick={() => setStatus(t, "submitted")}>Resubmit</Button>}
                      <Button size="icon-sm" variant="ghost" className="ml-auto" onClick={() => del(t)}><Trash2 className="size-4 text-destructive" /></Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <SubmitDialog template={submitFor} onClose={() => setSubmitFor(null)} onSubmitted={(t) => { setStatus(t, "submitted"); setSubmitFor(null); }} />
    </>
  );
}

function SubmitDialog({ template, onClose, onSubmitted }) {
  if (!template) return null;
  return (
    <Dialog open={!!template} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Submit “{template.name}” to Meta</DialogTitle>
          <DialogDescription>Approval is done in your Meta WhatsApp Manager. We’ve prepared everything — just paste & submit.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <ol className="ml-4 list-decimal space-y-1.5 text-muted-foreground">
            <li>Open <a className="text-primary underline" href="https://business.facebook.com/wa/manage/message-templates/" target="_blank" rel="noreferrer">WhatsApp Manager → Message templates <ExternalLink className="inline size-3" /></a></li>
            <li>Click <strong>Create template</strong>, choose category <Badge variant="secondary">{template.metaCategory}</Badge>, language <Badge variant="secondary">{template.language}</Badge></li>
            <li>Set the name and paste the body below, then Submit.</li>
          </ol>
          <Field label="Template name" value={template.name} />
          <Field label="Body" value={template.body} multiline />
          <Alert tone="info" icon={ShieldCheck}>Approval usually takes minutes to a few hours. Once Meta approves it, come back and click <strong>Mark approved</strong>.</Alert>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={() => onSubmitted(template)}>I’ve submitted it →</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CreateTemplateDialog({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [metaCategory, setMetaCategory] = useState("MARKETING");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  // WhatsApp template names must be lowercase + underscores.
  const name = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60);
  const varCount = (body.match(/\{\{\d+\}\}/g) || []).length;
  const preview = body.replace(/\{\{\s*(\d+)\s*\}\}/g, (_, n) => ["Jane", "30%", "Jul 5", "₹999"][n - 1] || `{{${n}}}`);

  async function create() {
    if (!name) return toast.error("Give your template a name.");
    if (!body.trim()) return toast.error("Write the message body.");
    setBusy(true);
    try {
      await api.client.addWaTemplate({ name, category: "Custom", metaCategory, body: body.trim() });
      toast.success("Template created — submit it to Meta to start sending");
      setOpen(false); setTitle(""); setBody(""); setMetaCategory("MARKETING");
      onCreated();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Sparkles className="size-4" /> Create your own</Button></DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create a custom template</DialogTitle>
          <DialogDescription>Write your own message, then send it for approval. Use {"{{1}}"}, {"{{2}}"} for variables.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Template name</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Order shipped alert" />
              {name && <p className="font-mono text-[10px] text-muted-foreground">id: {name}</p>}
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={metaCategory} onValueChange={setMetaCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MARKETING">Marketing</SelectItem>
                  <SelectItem value="UTILITY">Utility</SelectItem>
                  <SelectItem value="AUTHENTICATION">Authentication</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Message body</Label>
            <Textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Hi {{1}}, your order {{2}} has shipped! Track it anytime." />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{varCount} variable{varCount === 1 ? "" : "s"}</span>
              <button type="button" className="hover:text-foreground" onClick={() => setBody((b) => `${b}{{${varCount + 1}}}`)}>+ add variable</button>
            </div>
          </div>
          {body && (
            <div className="rounded-lg border bg-muted/30 p-3">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Preview</div>
              <div className="text-sm">{preview}</div>
            </div>
          )}
          <Alert tone="info" icon={ShieldCheck}>Saved as a draft. Open it under <strong>My templates</strong> → <strong>Submit to Meta</strong> to get it approved.</Alert>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={create} disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : "Create template"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, value, multiline }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{label}</span>
        <CopyButton value={value} />
      </div>
      <div className={cn("font-mono text-xs", multiline ? "whitespace-pre-wrap" : "truncate")}>{value}</div>
    </div>
  );
}

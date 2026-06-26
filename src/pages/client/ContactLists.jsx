import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Download, FileSpreadsheet, Trash2, Loader2, Send, Users, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader, Loading, EmptyState } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { parseContactsFile, downloadTemplate } from "@/lib/excel.js";
import { formatNumber, timeAgo } from "@/lib/utils";

export default function ContactLists() {
  const navigate = useNavigate();
  const [lists, setLists] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const r = await api.client.lists();
    setLists(r.lists);
  }
  useEffect(() => { load(); }, []);

  async function remove(id) {
    try { await api.client.deleteList(id); toast.success("List deleted"); load(); }
    catch (err) { toast.error(err.message); }
  }

  return (
    <>
      <PageHeader title="Contact Lists" description="Upload recipients once, reuse them for any campaign.">
        <Button variant="outline" onClick={downloadTemplate}><Download className="size-4" /> Template</Button>
        <UploadDialog open={open} setOpen={setOpen} onSaved={load} />
      </PageHeader>

      <Card className="gap-0">
        <CardContent className="px-0">
          {!lists ? <Loading /> : lists.length === 0 ? (
            <EmptyState icon={FileSpreadsheet} title="No contact lists yet"
              description="Download the template, fill in your recipients, and upload it to get started."
              action={<Button onClick={() => setOpen(true)}><Upload className="size-4" /> Upload list</Button>} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contacts</TableHead>
                  <TableHead className="hidden md:table-cell">Columns</TableHead>
                  <TableHead className="hidden sm:table-cell">Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lists.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary"><FileSpreadsheet className="size-4.5" /></span>
                        <span className="font-medium">{l.name}</span>
                      </div>
                    </TableCell>
                    <TableCell><span className="inline-flex items-center gap-1.5 font-medium tabular-nums"><Users className="size-3.5 text-muted-foreground" />{formatNumber(l.contactCount)}</span></TableCell>
                    <TableCell className="hidden md:table-cell">
                      {l.columns.length ? l.columns.map((c) => <Badge key={c} variant="secondary" className="mr-1 font-mono text-[10px]">{c}</Badge>) : <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">{timeAgo(l.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" onClick={() => navigate(`/app/campaigns/new?list=${l.id}`)}><Send className="size-3.5" /> Send</Button>
                        <Button size="icon-sm" variant="ghost" onClick={() => remove(l.id)}><Trash2 className="size-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function UploadDialog({ open, setOpen, onSaved }) {
  const fileRef = useRef(null);
  const [name, setName] = useState("");
  const [parsed, setParsed] = useState(null);
  const [busy, setBusy] = useState(false);

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await parseContactsFile(file);
      if (!res.total) { toast.error("No valid phone numbers found."); return; }
      setParsed(res);
      if (!name) setName(file.name.replace(/\.(xlsx|xls|csv)$/i, ""));
    } catch {
      toast.error("Could not read that file. Use the .xlsx template.");
    }
  }

  async function save() {
    setBusy(true);
    try {
      await api.client.createList(name.trim() || "Untitled list", parsed.contacts);
      toast.success(`Saved ${parsed.total} contacts`);
      setParsed(null); setName(""); setOpen(false);
      onSaved();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setParsed(null); setName(""); } }}>
      <DialogTrigger asChild><Button><Upload className="size-4" /> Upload list</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload contact list</DialogTitle>
          <DialogDescription>Excel (.xlsx) or CSV. Needs a <code className="font-mono">phone</code> column; <code className="font-mono">name</code> and extra columns become merge variables.</DialogDescription>
        </DialogHeader>
        <div className="my-2 space-y-4">
          <div className="space-y-2">
            <Label>List name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Diwali promo" />
          </div>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={onFile} />
          <button
            onClick={() => fileRef.current?.click()}
            className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center transition-colors hover:border-primary/50 hover:bg-muted/50"
          >
            <Upload className="size-6 text-muted-foreground" />
            <span className="text-sm font-medium">Click to choose a file</span>
            <span className="text-xs text-muted-foreground">.xlsx, .xls or .csv</span>
          </button>
          {parsed && (
            <div className="flex items-center gap-2 rounded-lg border border-[color-mix(in_oklch,var(--success)_30%,transparent)] bg-[color-mix(in_oklch,var(--success)_8%,transparent)] p-3 text-sm">
              <CheckCircle2 className="size-4 text-[var(--success)]" />
              <span><strong>{parsed.total}</strong> valid contacts{parsed.skipped ? <span className="text-muted-foreground"> · {parsed.skipped} skipped (invalid/duplicate)</span> : null}{parsed.columns.length ? <span className="text-muted-foreground"> · vars: {parsed.columns.join(", ")}</span> : null}</span>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={downloadTemplate}><Download className="size-4" /> Get template</Button>
          <Button disabled={!parsed || busy} onClick={save}>{busy ? <Loader2 className="size-4 animate-spin" /> : `Save ${parsed?.total || ""} contacts`}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

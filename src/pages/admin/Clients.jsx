import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, Settings2, Loader2, Eye, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader, Loading, EmptyState, MeterBar } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { formatNumber, timeAgo } from "@/lib/utils";

const STATUS = ["all", "active", "suspended"];

export default function AdminClients() {
  const [data, setData] = useState(null);
  const [plans, setPlans] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "12" });
    if (status !== "all") params.set("status", status);
    if (q) params.set("q", q);
    api.admin.clients(`?${params}`).then(setData).catch(() => {});
  }, [q, status, page]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);
  useEffect(() => { api.admin.plans().then((r) => setPlans(r.plans)); }, []);

  return (
    <>
      <PageHeader title="Clients" description="All tenant accounts on your platform." />

      <Card className="gap-0">
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search company, name or email…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
            </div>
            <div className="flex gap-1.5">
              {STATUS.map((s) => (
                <Button key={s} size="sm" variant={status === s ? "default" : "outline"} className="capitalize" onClick={() => { setStatus(s); setPage(1); }}>{s}</Button>
              ))}
            </div>
          </div>

          {!data ? <Loading /> : data.items.length === 0 ? (
            <EmptyState title="No clients found" description="Try a different search or filter." />
          ) : (
            <>
              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Client</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead className="hidden lg:table-cell">Usage</TableHead>
                      <TableHead>SIMs</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden md:table-cell">Joined</TableHead>
                      <TableHead className="text-right">Manage</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.items.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-8"><AvatarFallback className="text-xs">{c.company?.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                            <div className="min-w-0">
                              <div className="truncate font-medium">{c.company}</div>
                              <div className="truncate text-xs text-muted-foreground">{c.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell><Badge variant="outline">{c.plan?.name}</Badge></TableCell>
                        <TableCell className="hidden w-40 lg:table-cell"><MeterBar value={c.usage.messages} max={c.quota} /></TableCell>
                        <TableCell className="tabular-nums">{c.sims}</TableCell>
                        <TableCell><Badge variant={c.status === "active" ? "success" : "destructive"}>{c.status}</Badge></TableCell>
                        <TableCell className="hidden text-muted-foreground md:table-cell">{timeAgo(c.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-0.5">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="icon-sm" variant="ghost" asChild><Link to={`/admin/clients/${c.id}`}><Eye className="size-4" /></Link></Button>
                              </TooltipTrigger>
                              <TooltipContent>View details</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="icon-sm" variant="ghost" asChild><Link to={`/admin/clients/${c.id}?tab=usage`}><BarChart3 className="size-4" /></Link></Button>
                              </TooltipTrigger>
                              <TooltipContent>Usage</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="icon-sm" variant="ghost" onClick={() => setEditing(c)}><Settings2 className="size-4" /></Button>
                              </TooltipTrigger>
                              <TooltipContent>Manage</TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{data.total} clients · page {data.page} of {data.totalPages}</span>
                <div className="flex gap-1.5">
                  <Button size="icon-sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="size-4" /></Button>
                  <Button size="icon-sm" variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight className="size-4" /></Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ManageDialog client={editing} plans={plans} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />
    </>
  );
}

function ManageDialog({ client, plans, onClose, onSaved }) {
  const [planSlug, setPlanSlug] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (client) { setPlanSlug(client.plan?.slug || ""); setStatus(client.status); }
  }, [client]);

  async function save() {
    setBusy(true);
    try {
      await api.admin.updateClient(client.id, { status, planSlug });
      toast.success("Client updated");
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={!!client} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage {client?.company}</DialogTitle>
          <DialogDescription>Change subscription plan or account status.</DialogDescription>
        </DialogHeader>
        <div className="my-2 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Plan</label>
            <Select value={planSlug} onValueChange={setPlanSlug}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{plans.map((p) => <SelectItem key={p.slug} value={p.slug}>{p.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : "Save changes"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

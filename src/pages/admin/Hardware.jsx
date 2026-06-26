import { useCallback, useEffect, useState } from "react";
import { Cpu, Check, X, Loader2, Smartphone, Clock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, Loading, EmptyState } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { formatMoney, timeAgo } from "@/lib/utils";

const STATUSES = ["all", "pending", "approved", "rejected"];
const TONE = { pending: "warning", approved: "success", rejected: "destructive" };

export default function AdminHardware() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("pending");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    const qs = status === "all" ? "" : `?status=${status}`;
    return api.admin.hardware(qs).then(setData).catch(() => {});
  }, [status]);
  useEffect(() => { load(); }, [load]);

  async function act(r, action) {
    setBusyId(r.id);
    try {
      if (action === "approve") { await api.admin.approveHardware(r.id); toast.success(`Approved — ${r.company}'s device is now connected`); }
      else { await api.admin.rejectHardware(r.id); toast.success("Request rejected"); }
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusyId(null); }
  }

  return (
    <>
      <PageHeader title="Hardware Requests" description="Approve clients who want to send via their own phone & SIM (BYOD)." />

      <Card className="gap-0">
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((s) => (
              <Button key={s} size="sm" variant={status === s ? "default" : "outline"} className="capitalize" onClick={() => setStatus(s)}>
                {s}{s === "pending" && data?.pendingCount ? ` (${data.pendingCount})` : ""}
              </Button>
            ))}
          </div>

          {!data ? <Loading /> : data.requests.length === 0 ? (
            <EmptyState icon={Cpu} title="No requests" description="Client hardware requests will appear here for approval." />
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Client</TableHead>
                    <TableHead>Device / Number</TableHead>
                    <TableHead className="hidden md:table-cell">Credentials</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.requests.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.company}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2"><Smartphone className="size-4 text-muted-foreground" />
                          <div><div className="text-sm">{r.deviceName}</div><div className="font-mono text-xs text-muted-foreground">{r.phoneNumber} · {r.carrier}</div></div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className="font-mono text-xs">{r.username}</span> <Badge variant={r.hasCredentials ? "success" : "secondary"} className="ml-1">{r.hasCredentials ? "provided" : "missing"}</Badge>
                      </TableCell>
                      <TableCell className="tabular-nums">{formatMoney(r.platformFeeCents)}</TableCell>
                      <TableCell><Badge variant={TONE[r.status]} className="capitalize gap-1">{r.status === "pending" && <Clock className="size-3" />}{r.status}</Badge></TableCell>
                      <TableCell className="text-right">
                        {r.status === "pending" ? (
                          <div className="flex justify-end gap-1.5">
                            <Button size="sm" disabled={busyId === r.id} onClick={() => act(r, "approve")}>{busyId === r.id ? <Loader2 className="size-3.5 animate-spin" /> : <><Check className="size-3.5" /> Approve</>}</Button>
                            <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => act(r, "reject")}><X className="size-3.5" /></Button>
                          </div>
                        ) : <span className="text-xs text-muted-foreground">{timeAgo(r.reviewedAt)}</span>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

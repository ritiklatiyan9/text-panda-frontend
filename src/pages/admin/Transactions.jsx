import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, DollarSign, Receipt, Clock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, StatCard, Loading, EmptyState } from "@/components/common.jsx";
import { TransactionsTable } from "@/components/TransactionsTable.jsx";
import { api } from "@/lib/api.js";
import { formatMoney, formatNumber } from "@/lib/utils";

const STATUSES = ["all", "pending", "approved", "rejected"];

export default function AdminTransactions() {
  const [params] = useSearchParams();
  const [data, setData] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(params.get("status") || "all");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "15" });
    if (status !== "all") params.set("status", status);
    if (q) params.set("q", q);
    return api.admin.transactions(`?${params}`).then(setData).catch(() => {});
  }, [q, status, page]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  async function approve(t) {
    setBusyId(t.id);
    try { await api.admin.approveTxn(t.id); toast.success(`Approved ${t.company} → ${t.planName}`); await load(); }
    catch (err) { toast.error(err.message); } finally { setBusyId(null); }
  }
  async function reject(t) {
    setBusyId(t.id);
    try { await api.admin.rejectTxn(t.id); toast.success("Request rejected"); await load(); }
    catch (err) { toast.error(err.message); } finally { setBusyId(null); }
  }

  return (
    <>
      <PageHeader title="Transactions & Requests" description="Approve plan requests and review payment history.">
        {data?.summary.pendingCount > 0 && (
          <Button variant={status === "pending" ? "default" : "outline"} onClick={() => { setStatus("pending"); setPage(1); }}>
            <Clock className="size-4" /> {data.summary.pendingCount} pending
          </Button>
        )}
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total revenue" value={data ? formatMoney(data.summary.totalCents) : "…"} hint="approved requests" icon={DollarSign} tone="success" />
        <StatCard label="Pending approval" value={data ? formatNumber(data.summary.pendingCount) : "…"} hint="awaiting review" icon={Clock} tone="warning" />
        <StatCard label="Total requests" value={data ? formatNumber(data.summary.count) : "…"} hint={`${data?.summary.paidCount || 0} approved`} icon={Receipt} tone="primary" />
      </div>

      <Card className="gap-0">
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search client, plan or reference…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <Button key={s} size="sm" variant={status === s ? "default" : "outline"} className="capitalize" onClick={() => { setStatus(s); setPage(1); }}>{s}</Button>
              ))}
            </div>
          </div>

          {!data ? <Loading /> : data.items.length === 0 ? (
            <EmptyState icon={Receipt} title="No transactions found" description="Plan requests will appear here for approval." />
          ) : (
            <>
              <div className="overflow-hidden rounded-lg border">
                <TransactionsTable rows={data.items} showCompany onApprove={approve} onReject={reject} busyId={busyId} />
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{data.total} transactions · page {data.page} of {data.totalPages}</span>
                <div className="flex gap-1.5">
                  <Button size="icon-sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="size-4" /></Button>
                  <Button size="icon-sm" variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight className="size-4" /></Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}

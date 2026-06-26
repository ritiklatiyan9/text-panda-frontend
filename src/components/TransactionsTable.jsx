import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMoney, timeAgo } from "@/lib/utils";

const TXN_TONE = {
  approved: "success", paid: "success", pending: "warning",
  simulated: "info", failed: "destructive", rejected: "destructive", refunded: "secondary",
};

export function TransactionsTable({ rows, showCompany = false, onApprove, onReject, busyId }) {
  const showActions = Boolean(onApprove || onReject);
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {showCompany && <TableHead>Client</TableHead>}
          <TableHead>Plan</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Reference</TableHead>
          <TableHead className="text-right">Date</TableHead>
          {showActions && <TableHead className="text-right">Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((t) => (
          <TableRow key={t.id}>
            {showCompany && <TableCell className="font-medium">{t.company}</TableCell>}
            <TableCell>{t.planName || "—"}</TableCell>
            <TableCell className="font-medium tabular-nums">{formatMoney(t.amountCents, t.currency)}</TableCell>
            <TableCell><Badge variant={TXN_TONE[t.status] || "secondary"} className="capitalize">{t.status}</Badge></TableCell>
            <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">
              {t.razorpayPaymentId || t.razorpayOrderId || t.id}
            </TableCell>
            <TableCell className="text-right text-muted-foreground">{timeAgo(t.createdAt)}</TableCell>
            {showActions && (
              <TableCell className="text-right">
                {t.status === "pending" ? (
                  <div className="flex justify-end gap-1.5">
                    <Button size="sm" disabled={busyId === t.id} onClick={() => onApprove?.(t)}><Check className="size-3.5" /> Approve</Button>
                    <Button size="sm" variant="outline" disabled={busyId === t.id} onClick={() => onReject?.(t)}><X className="size-3.5" /></Button>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

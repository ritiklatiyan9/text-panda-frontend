import { useEffect, useState } from "react";
import { Search, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loading, EmptyState, StateBadgeTone } from "@/components/common.jsx";
import { timeAgo } from "@/lib/utils";

const FILTERS = ["all", "sms", "otp"];

// `fetcher(queryString)` should resolve to { items, page, totalPages, total }.
export function MessageLog({ fetcher, showCompany = false }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: "12" });
    if (type !== "all") params.set("type", type);
    if (q) params.set("q", q);
    const t = setTimeout(() => {
      fetcher(`?${params.toString()}`).then((r) => { setData(r); setLoading(false); }).catch(() => setLoading(false));
    }, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [q, type, page, fetcher]);

  return (
    <Card className="gap-0">
      <CardContent className="space-y-4 px-4 pt-0 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search recipient or message…" value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </div>
          <div className="flex gap-1.5">
            {FILTERS.map((f) => (
              <Button key={f} size="sm" variant={type === f ? "default" : "outline"}
                className="uppercase" onClick={() => { setType(f); setPage(1); }}>{f}</Button>
            ))}
          </div>
        </div>

        {loading && !data ? <Loading /> : !data || data.items.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No messages found" description="Try adjusting your filters." />
        ) : (
          <>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Type</TableHead>
                    {showCompany && <TableHead>Client</TableHead>}
                    <TableHead>Recipient</TableHead>
                    <TableHead className="hidden md:table-cell">Message</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">When</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell><Badge variant={m.type === "otp" ? "info" : "secondary"} className="uppercase">{m.type}</Badge></TableCell>
                      {showCompany && <TableCell className="font-medium">{m.company}</TableCell>}
                      <TableCell className="font-mono text-xs">
                        {m.recipients[0]}{m.recipients.length > 1 && <span className="text-muted-foreground"> +{m.recipients.length - 1}</span>}
                      </TableCell>
                      <TableCell className="hidden max-w-xs truncate text-muted-foreground md:table-cell">
                        {m.type === "otp" ? <span className="italic">— code hidden —</span> : m.text}
                      </TableCell>
                      <TableCell><Badge variant={StateBadgeTone(m.state)}>{m.state}</Badge></TableCell>
                      <TableCell className="whitespace-nowrap text-right text-muted-foreground">{timeAgo(m.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{data.total} total · page {data.page} of {data.totalPages}</span>
              <div className="flex gap-1.5">
                <Button size="icon-sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="size-4" /></Button>
                <Button size="icon-sm" variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight className="size-4" /></Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

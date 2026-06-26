import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, DollarSign, Server, Smartphone, MessageSquare, TrendingUp, KeyRound,
  Activity, ArrowUpRight, Wifi,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, StatCard, Loading, StateBadgeTone } from "@/components/common.jsx";
import { Alert } from "@/components/ui/alert.jsx";
import { Clock } from "lucide-react";
import { VolumeArea, RevenueBars, CategoryDonut, ChartLegend, CHART } from "@/components/charts.jsx";
import { api } from "@/lib/api.js";
import { formatMoney, formatNumber, timeAgo } from "@/lib/utils";

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => { api.admin.overview().then(setData).catch(() => {}); }, []);
  if (!data) return <Loading label="Loading platform overview…" />;

  const { stats, series, revenueSeries, planDistribution, deviceStatus, topClients, recent } = data;

  return (
    <>
      <PageHeader title="Platform Overview" description="Real-time health and revenue across all tenants.">
        <Button variant="outline" asChild><Link to="/admin/transactions"><DollarSign className="size-4" /> Transactions</Link></Button>
      </PageHeader>

      {stats.pendingRequests > 0 && (
        <Link to="/admin/transactions?status=pending" className="block">
          <Alert tone="warning" icon={Clock}>
            <span className="font-medium text-foreground">{stats.pendingRequests} plan request{stats.pendingRequests > 1 ? "s" : ""}</span> awaiting your approval. Click to review.
          </Alert>
        </Link>
      )}

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Monthly recurring" value={formatMoney(stats.mrrCents)} hint={`${stats.activeClients} active`} icon={DollarSign} tone="success" trend="MRR" />
        <StatCard label="Total clients" value={formatNumber(stats.clients)} hint={`${stats.suspended} suspended · ${stats.pastDue} past due`} icon={Users} tone="primary" />
        <StatCard label="Fleet online" value={`${stats.onlineDevices}/${stats.devices}`} hint={`${stats.assignedSims}/${stats.sims} SIMs assigned`} icon={Server} tone="info" />
        <StatCard label="Messages today" value={formatNumber(stats.messagesToday)} hint={`${formatNumber(stats.messagesTotal)} all-time`} icon={MessageSquare} tone="warning" />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Activity className="size-4 text-primary" /> Message volume</CardTitle>
            <CardDescription>SMS vs OTP across the platform · last 14 days</CardDescription>
            <CardAction><ChartLegend items={[{ label: "SMS", color: "var(--chart-1)" }, { label: "OTP", color: "var(--chart-2)" }]} /></CardAction>
          </CardHeader>
          <CardContent><VolumeArea data={series} /></CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Plan distribution</CardTitle>
            <CardDescription>Clients per tier</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <CategoryDonut data={planDistribution} centerLabel="clients" centerValue={stats.clients} />
            <ChartLegend items={planDistribution.map((p, i) => ({ label: p.name, value: p.count, color: CHART[i % CHART.length] }))} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="size-4 text-[var(--success)]" /> Revenue collected</CardTitle>
            <CardDescription>Paid transactions · last 14 days · {formatMoney(stats.revenueTotalCents)} all-time</CardDescription>
          </CardHeader>
          <CardContent><RevenueBars data={revenueSeries} /></CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Infrastructure</CardTitle>
            <CardDescription>Fleet & API at a glance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <MiniStat icon={Wifi} label="Devices online" value={`${deviceStatus.online} / ${deviceStatus.online + deviceStatus.offline}`} tone="info" />
            <MiniStat icon={Smartphone} label="SIMs assigned" value={`${stats.assignedSims} / ${stats.sims}`} tone="primary" />
            <MiniStat icon={KeyRound} label="Active API keys" value={stats.apiKeys} tone="warning" />
            <MiniStat icon={Users} label="Active subscriptions" value={stats.activeClients} tone="success" />
          </CardContent>
        </Card>
      </div>

      {/* Tables row */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top clients</CardTitle>
            <CardDescription>By messages this month</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {topClients.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No clients yet.</p>}
            {topClients.map((c, i) => (
              <Link key={c.id} to={`/admin/clients/${c.id}`} className="flex items-center gap-3 rounded-lg p-2 hover:bg-accent">
                <span className="grid size-7 place-items-center rounded-md bg-muted text-xs font-bold text-muted-foreground">{i + 1}</span>
                <Avatar className="size-8"><AvatarFallback className="text-xs">{c.company?.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{c.company}</div>
                  <div className="text-xs text-muted-foreground">{c.plan?.name}</div>
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatNumber(c.monthMessages)}</span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardAction><Button variant="ghost" size="sm" asChild><Link to="/admin/messages">View log</Link></Button></CardAction>
          </CardHeader>
          <CardContent className="px-0">
            {recent.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No messages yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="hidden sm:table-cell">Recipient</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">When</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recent.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.company}</TableCell>
                      <TableCell><Badge variant={m.type === "otp" ? "info" : "secondary"} className="uppercase">{m.type}</Badge></TableCell>
                      <TableCell className="hidden font-mono text-xs sm:table-cell">{m.recipients[0]}</TableCell>
                      <TableCell><Badge variant={StateBadgeTone(m.state)}>{m.state}</Badge></TableCell>
                      <TableCell className="text-right text-muted-foreground">{timeAgo(m.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function MiniStat({ icon: Icon, label, value, tone }) {
  const tones = {
    primary: "bg-primary/10 text-primary", success: "bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]",
    info: "bg-[color-mix(in_oklch,var(--info)_15%,transparent)] text-[var(--info)]", warning: "bg-[color-mix(in_oklch,var(--warning)_15%,transparent)] text-[var(--warning)]",
  };
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
      <span className={`grid size-9 place-items-center rounded-lg ${tones[tone]}`}><Icon className="size-4.5" /></span>
      <span className="flex-1 text-sm text-muted-foreground">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}

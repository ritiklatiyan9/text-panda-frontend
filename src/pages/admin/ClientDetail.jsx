import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, MessageSquare, CheckCircle2, DollarSign, Smartphone, KeyRound,
  Mail, Calendar, CreditCard,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatCard, Loading, MeterBar, EmptyState, StateBadgeTone } from "@/components/common.jsx";
import { VolumeArea } from "@/components/charts.jsx";
import { TransactionsTable } from "@/components/TransactionsTable.jsx";
import { api } from "@/lib/api.js";
import { formatMoney, formatNumber, timeAgo } from "@/lib/utils";

export default function ClientDetail() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const tab = params.get("tab") || "overview";

  useEffect(() => { api.admin.client(id).then(setData).catch(() => {}); }, [id]);
  if (!data) return <Loading label="Loading client…" />;

  const { client: c, stats, series, sims, keys, transactions, recent } = data;

  return (
    <>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild><Link to="/admin/clients"><ArrowLeft className="size-4" /></Link></Button>
        <Avatar className="size-11"><AvatarFallback>{c.company?.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
        <div className="flex-1">
          <h1 className="text-xl font-bold tracking-tight">{c.company}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="size-3.5" /> {c.email}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={c.status === "active" ? "success" : "destructive"}>{c.status}</Badge>
          <Badge variant="outline">{c.plan?.name}</Badge>
          <Badge variant={c.subscriptionStatus === "active" ? "info" : "warning"}>{c.subscriptionStatus}</Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Messages" value={formatNumber(stats.totalMessages)} hint="this period" icon={MessageSquare} tone="primary" />
        <StatCard label="Delivery rate" value={`${stats.deliveryRate}%`} hint={`${stats.delivered} delivered`} icon={CheckCircle2} tone="success" />
        <StatCard label="Revenue" value={formatMoney(stats.revenueCents)} hint={`${stats.transactions} transactions`} icon={DollarSign} tone="info" />
        <StatCard label="SIMs" value={c.sims} hint={`${keys.length} API keys`} icon={Smartphone} tone="warning" />
      </div>

      <Tabs value={tab} onValueChange={(v) => setParams(v === "overview" ? {} : { tab: v })}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="sims">SIMs</TabsTrigger>
          <TabsTrigger value="keys">API Keys</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-6 pt-2">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Message volume</CardTitle><CardDescription>Last 14 days</CardDescription></CardHeader>
              <CardContent><VolumeArea data={series} height={200} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Account</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <Row icon={CreditCard} label="Plan" value={`${c.plan?.name} · ${formatMoney(c.plan?.priceCents)}/mo`} />
                <Row icon={MessageSquare} label="Quota" value={`${formatNumber(c.quota)} / mo`} />
                <Row icon={Calendar} label="Joined" value={new Date(c.createdAt).toLocaleDateString()} />
                <Row icon={Calendar} label="Renews" value={new Date(c.periodEnd).toLocaleDateString()} />
                <div className="pt-2"><MeterBar value={c.usage.messages} max={c.quota} /></div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Usage */}
        <TabsContent value="usage" className="space-y-6 pt-2">
          <Card>
            <CardHeader><CardTitle>Quota consumption</CardTitle><CardDescription>{c.plan?.name} · {formatNumber(c.quota)}/mo</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <MeterBar value={c.usage.messages} max={c.quota} />
              <div className="grid grid-cols-3 gap-4 text-center">
                <Metric label="Messages" value={formatNumber(c.usage.messages)} />
                <Metric label="Segments" value={formatNumber(c.usage.segments)} />
                <Metric label="Remaining" value={formatNumber(c.remaining)} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Daily volume</CardTitle><CardDescription>Last 14 days</CardDescription></CardHeader>
            <CardContent><VolumeArea data={series} height={220} /></CardContent>
          </Card>
        </TabsContent>

        {/* Transactions */}
        <TabsContent value="transactions" className="pt-2">
          <Card>
            <CardHeader><CardTitle>Financial history</CardTitle><CardDescription>All payments by this client</CardDescription></CardHeader>
            <CardContent className="px-0">
              {transactions.length === 0 ? <EmptyState icon={DollarSign} title="No transactions yet" /> : <TransactionsTable rows={transactions} />}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SIMs */}
        <TabsContent value="sims" className="pt-2">
          <Card>
            <CardContent className="px-0">
              {sims.length === 0 ? <EmptyState icon={Smartphone} title="No SIMs assigned" /> : (
                <Table>
                  <TableHeader><TableRow><TableHead>Number</TableHead><TableHead>Carrier</TableHead><TableHead>Device</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {sims.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-mono text-xs">{s.phoneNumber}</TableCell>
                        <TableCell>{s.carrier}</TableCell>
                        <TableCell className="text-muted-foreground">{s.deviceName} · SIM {s.slot}</TableCell>
                        <TableCell><Badge variant={s.status === "active" ? "success" : "secondary"}>{s.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys */}
        <TabsContent value="keys" className="pt-2">
          <Card>
            <CardContent className="px-0">
              {keys.length === 0 ? <EmptyState icon={KeyRound} title="No API keys" /> : (
                <Table>
                  <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Key</TableHead><TableHead>Last used</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {keys.map((k) => (
                      <TableRow key={k.id}>
                        <TableCell className="font-medium">{k.name}</TableCell>
                        <TableCell><code className="rounded bg-muted px-2 py-1 font-mono text-xs">{k.masked}</code></TableCell>
                        <TableCell className="text-muted-foreground">{k.lastUsedAt ? timeAgo(k.lastUsedAt) : "Never"}</TableCell>
                        <TableCell><Badge variant={k.revoked ? "destructive" : "success"}>{k.revoked ? "Revoked" : "Active"}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Messages */}
        <TabsContent value="messages" className="pt-2">
          <Card>
            <CardContent className="px-0">
              {recent.length === 0 ? <EmptyState icon={MessageSquare} title="No messages" /> : (
                <Table>
                  <TableHeader><TableRow><TableHead>Type</TableHead><TableHead>Recipient</TableHead><TableHead>Status</TableHead><TableHead className="text-right">When</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {recent.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell><Badge variant={m.type === "otp" ? "info" : "secondary"} className="uppercase">{m.type}</Badge></TableCell>
                        <TableCell className="font-mono text-xs">{m.recipients[0]}</TableCell>
                        <TableCell><Badge variant={StateBadgeTone(m.state)}>{m.state}</Badge></TableCell>
                        <TableCell className="text-right text-muted-foreground">{timeAgo(m.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-muted-foreground"><Icon className="size-3.5" /> {label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
function Metric({ label, value }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <div className="text-xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

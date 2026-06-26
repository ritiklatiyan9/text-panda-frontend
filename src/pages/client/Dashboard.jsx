import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, CheckCircle2, Smartphone, KeyRound, Send, ArrowRight, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, StatCard, Loading, BarChart, MeterBar, EmptyState, StateBadgeTone } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { useAuth } from "@/lib/auth.jsx";
import { formatNumber, formatInt, timeAgo } from "@/lib/utils";

export default function ClientDashboard() {
  const { session } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.client.overview().then(setData).catch(() => {});
  }, []);

  if (!data) return <Loading label="Loading your dashboard…" />;

  const { stats, series, recent, summary } = data;

  return (
    <>
      <PageHeader title={`Welcome back, ${session.user.name?.split(" ")[0] || "there"}`} description={`${summary.company} · ${summary.plan?.name} plan`}>
        <Button variant="outline" asChild><Link to="/app/campaigns/new"><Send className="size-4" /> Bulk campaign</Link></Button>
        <Button asChild><Link to="/app/send"><Send className="size-4" /> New message</Link></Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Messages (30d)" value={formatNumber(stats.totalMessages)} hint="this billing period" icon={MessageSquare} tone="primary" />
        <StatCard label="Delivery rate" value={`${stats.deliveryRate}%`} hint={`${stats.delivered} delivered`} icon={CheckCircle2} tone="success" />
        <StatCard label="Active SIMs" value={stats.activeSims} hint="assigned numbers" icon={Smartphone} tone="info" />
        <StatCard label="API keys" value={stats.apiKeys} hint="active credentials" icon={KeyRound} tone="warning" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Message volume</CardTitle>
            <CardDescription>Daily SMS & OTP over the last 14 days</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart data={series} height={180} />
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>{series[0]?.date.slice(5)}</span>
              <span>{series[series.length - 1]?.date.slice(5)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Plan usage</CardTitle>
            <CardDescription>{summary.plan?.name} plan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <MeterBar value={summary.usage.messages} max={summary.quota} />
            <div className="rounded-lg border bg-muted/40 p-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Quota</span><span className="font-medium">{formatInt(summary.quota)}/mo</span></div>
              <div className="mt-1.5 flex justify-between"><span className="text-muted-foreground">Remaining</span><span className="font-medium">{formatInt(summary.remaining)}</span></div>
              <div className="mt-1.5 flex justify-between"><span className="text-muted-foreground">Rate limit</span><span className="font-medium">{summary.plan?.rateLimitPerMin}/min</span></div>
            </div>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/app/billing">Manage plan <ArrowRight className="size-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent messages</CardTitle>
          <CardAction>
            <Button variant="ghost" size="sm" asChild><Link to="/app/messages">View all</Link></Button>
          </CardAction>
        </CardHeader>
        <CardContent className="px-0">
          {recent.length === 0 ? (
            <EmptyState icon={Zap} title="No messages yet" description="Send your first message from the console."
              action={<Button asChild size="sm"><Link to="/app/send">Open console</Link></Button>} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">When</TableHead>
                </TableRow>
              </TableHeader>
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
    </>
  );
}

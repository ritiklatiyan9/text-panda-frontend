import { useEffect, useState } from "react";
import { MessageSquare, Layers, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader, StatCard, Loading, BarChart, MeterBar } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { formatNumber, formatMoney, formatInt } from "@/lib/utils";

export default function Usage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.client.usage().then(setData).catch(() => {});
  }, []);

  if (!data) return <Loading />;
  const { summary, series } = data;

  return (
    <>
      <PageHeader title="Usage" description={`Billing period · ${new Date(summary.periodStart).toLocaleDateString()} → ${new Date(summary.periodEnd).toLocaleDateString()}`} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Messages used" value={formatNumber(summary.usage.messages)} hint={`of ${formatInt(summary.quota)} quota`} icon={MessageSquare} tone="primary" />
        <StatCard label="Segments" value={formatNumber(summary.usage.segments)} hint="billable units" icon={Layers} tone="info" />
        <StatCard label="Metered cost" value={formatMoney(summary.usage.costCents)} hint="this period" icon={DollarSign} tone="success" />
      </div>

      <Card>
        <CardHeader><CardTitle>Quota consumption</CardTitle><CardDescription>{summary.plan?.name} plan — {formatInt(summary.quota)} messages/mo</CardDescription></CardHeader>
        <CardContent><MeterBar value={summary.usage.messages} max={summary.quota} /></CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Daily volume (30 days)</CardTitle><CardDescription>SMS + OTP combined</CardDescription></CardHeader>
        <CardContent>
          <BarChart data={series} height={200} />
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>{series[0]?.date.slice(5)}</span>
            <span>{series[series.length - 1]?.date.slice(5)}</span>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

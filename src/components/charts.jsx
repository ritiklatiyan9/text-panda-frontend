import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { formatMoney, formatNumber } from "@/lib/utils";

const CHART = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const axis = { fontSize: 11, fill: "var(--muted-foreground)" };

function TipBox({ children }) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">{children}</div>
  );
}

function VolumeTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <TipBox>
      <div className="mb-1 font-medium text-foreground">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="capitalize text-muted-foreground">{p.dataKey}</span>
          <span className="ml-auto font-medium text-foreground">{p.value}</span>
        </div>
      ))}
    </TipBox>
  );
}

export function VolumeArea({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="gSms" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.5} />
            <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gOtp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.45} />
            <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tick={axis} tickLine={false} axisLine={false} tickFormatter={(d) => String(d).slice(5)} minTickGap={20} />
        <YAxis tick={axis} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
        <Tooltip content={<VolumeTip />} />
        <Area type="monotone" dataKey="otp" stroke="var(--chart-2)" strokeWidth={2} fill="url(#gOtp)" />
        <Area type="monotone" dataKey="sms" stroke="var(--chart-1)" strokeWidth={2} fill="url(#gSms)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function RevTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <TipBox>
      <div className="mb-1 font-medium text-foreground">{label}</div>
      <div className="text-foreground font-medium">{formatMoney(payload[0].value)}</div>
    </TipBox>
  );
}

export function RevenueBars({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 6, right: 6, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tick={axis} tickLine={false} axisLine={false} tickFormatter={(d) => String(d).slice(5)} minTickGap={20} />
        <YAxis tick={axis} tickLine={false} axisLine={false} width={50} tickFormatter={(v) => formatMoney(v)} />
        <Tooltip content={<RevTip />} cursor={{ fill: "var(--accent)", opacity: 0.4 }} />
        <Bar dataKey="revenueCents" fill="var(--chart-3)" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryDonut({ data, height = 200, centerLabel, centerValue }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="name" innerRadius="62%" outerRadius="90%" paddingAngle={2} stroke="none">
            {data.map((_, i) => <Cell key={i} fill={CHART[i % CHART.length]} />)}
          </Pie>
          <Tooltip content={({ active, payload }) => active && payload?.length ? (
            <TipBox><span className="font-medium text-foreground">{payload[0].name}</span>: {payload[0].value}</TipBox>
          ) : null} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold tabular-nums">{centerValue ?? total}</span>
        <span className="text-xs text-muted-foreground">{centerLabel || "total"}</span>
      </div>
    </div>
  );
}

export function ChartLegend({ items }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
      {items.map((it, i) => (
        <div key={it.label} className="flex items-center gap-1.5 text-xs">
          <span className="size-2.5 rounded-full" style={{ background: it.color || CHART[i % CHART.length] }} />
          <span className="text-muted-foreground">{it.label}</span>
          {it.value != null && <span className="font-medium">{formatNumber(it.value)}</span>}
        </div>
      ))}
    </div>
  );
}

export { CHART };

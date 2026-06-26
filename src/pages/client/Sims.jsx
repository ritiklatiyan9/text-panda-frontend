import { useEffect, useState } from "react";
import { Smartphone, Signal } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Loading, EmptyState } from "@/components/common.jsx";
import { api } from "@/lib/api.js";

export default function ClientSims() {
  const [sims, setSims] = useState(null);

  useEffect(() => {
    api.client.sims().then((r) => setSims(r.sims)).catch(() => setSims([]));
  }, []);

  if (!sims) return <Loading />;

  return (
    <>
      <PageHeader title="My SIMs" description="Numbers assigned to your account. Messages are routed across these SIMs." />
      {sims.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState icon={Smartphone} title="No SIMs assigned yet"
              description="Your provider will assign SIM numbers to your account. Contact them to get started." />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sims.map((s) => (
            <Card key={s.id} className="gap-0 py-0">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Smartphone className="size-5.5" />
                  </div>
                  <Badge variant={s.status === "active" ? "success" : "secondary"} className="gap-1">
                    <Signal className="size-3" /> {s.status}
                  </Badge>
                </div>
                <div className="mt-4 font-mono text-lg font-semibold">{s.phoneNumber}</div>
                <div className="text-sm text-muted-foreground">{s.carrier}</div>
                <div className="mt-4 space-y-1 border-t pt-3 text-xs text-muted-foreground">
                  <div className="flex justify-between"><span>Device</span><span className="text-foreground">{s.deviceName}</span></div>
                  <div className="flex justify-between"><span>Slot</span><span className="text-foreground">SIM {s.slot}</span></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

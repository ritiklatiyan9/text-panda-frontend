import { useEffect, useState } from "react";
import { Server, Plus, Trash2, Loader2, Wifi, WifiOff, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader, Loading, EmptyState } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { timeAgo } from "@/lib/utils";

export default function AdminDevices() {
  const [devices, setDevices] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const r = await api.admin.devices();
    setDevices(r.devices);
  }
  useEffect(() => { load(); }, []);

  async function toggleStatus(d) {
    try {
      await api.admin.updateDevice(d.id, { status: d.status === "online" ? "offline" : "online" });
      load();
    } catch (err) { toast.error(err.message); }
  }
  async function remove(d) {
    try {
      await api.admin.deleteDevice(d.id);
      toast.success("Device removed");
      load();
    } catch (err) { toast.error(err.message); }
  }

  return (
    <>
      <PageHeader title="Devices" description="The phones in your fleet. Each can host up to 2 SIMs.">
        <AddDeviceDialog open={open} setOpen={setOpen} onAdded={load} />
      </PageHeader>

      {!devices ? <Loading /> : devices.length === 0 ? (
        <Card><CardContent><EmptyState icon={Server} title="No devices yet" description="Connect your first phone to start routing messages." /></CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {devices.map((d) => (
            <Card key={d.id} className="gap-0 py-0">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><Server className="size-5.5" /></div>
                  <Badge variant={d.status === "online" ? "success" : "secondary"} className="gap-1">
                    {d.status === "online" ? <Wifi className="size-3" /> : <WifiOff className="size-3" />} {d.status}
                  </Badge>
                </div>
                <div className="mt-4 font-semibold">{d.name}</div>
                <div className="text-sm text-muted-foreground">{d.model}</div>
                <div className="mt-4 space-y-1.5 border-t pt-3 text-xs text-muted-foreground">
                  <div className="flex items-center justify-between"><span className="flex items-center gap-1.5"><Smartphone className="size-3.5" /> SIM slots</span><span className="text-foreground">{d.simCount}/2</span></div>
                  <div className="flex items-center justify-between"><span>Mode</span><span className="text-foreground">{d.dryRun ? "Dry-run" : d.hasCredentials ? "Live" : "Not configured"}</span></div>
                  <div className="flex items-center justify-between"><span>Last seen</span><span className="text-foreground">{d.lastSeenAt ? timeAgo(d.lastSeenAt) : "Never"}</span></div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch checked={d.status === "online"} onCheckedChange={() => toggleStatus(d)} />
                    <span className="text-xs text-muted-foreground">Online</span>
                  </div>
                  <Button size="icon-sm" variant="ghost" onClick={() => remove(d)}><Trash2 className="size-4 text-destructive" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

function AddDeviceDialog({ open, setOpen, onAdded }) {
  const [form, setForm] = useState({ name: "", model: "", gatewayUrl: "", username: "", password: "", dryRun: true });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { name: form.name, model: form.model, dryRun: form.dryRun };
      if (form.gatewayUrl) payload.gatewayUrl = form.gatewayUrl;
      if (form.username) payload.username = form.username;
      if (form.password) payload.password = form.password;
      await api.admin.createDevice(payload);
      toast.success("Device added");
      setForm({ name: "", model: "", gatewayUrl: "", username: "", password: "", dryRun: true });
      setOpen(false);
      onAdded();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus className="size-4" /> Add device</Button></DialogTrigger>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader><DialogTitle>Add a device</DialogTitle><DialogDescription>Register a phone running the SMS Gateway app.</DialogDescription></DialogHeader>
          <div className="my-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2"><Label>Name</Label><Input placeholder="Pixel 7 — Rack A1" value={form.name} onChange={set("name")} required /></div>
              <div className="space-y-2"><Label>Model</Label><Input placeholder="Google Pixel 7" value={form.model} onChange={set("model")} required /></div>
            </div>
            <div className="space-y-2"><Label>Gateway URL <span className="text-muted-foreground">(optional)</span></Label><Input placeholder="https://api.sms-gate.app/3rdparty/v1" value={form.gatewayUrl} onChange={set("gatewayUrl")} /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2"><Label>Username</Label><Input value={form.username} onChange={set("username")} /></div>
              <div className="space-y-2"><Label>Password</Label><Input type="password" value={form.password} onChange={set("password")} /></div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-3">
              <Switch checked={form.dryRun} onCheckedChange={(v) => setForm((f) => ({ ...f, dryRun: v }))} />
              <div className="text-sm"><div className="font-medium">Dry-run mode</div><div className="text-xs text-muted-foreground">Don't send real SMS — log only.</div></div>
            </div>
          </div>
          <DialogFooter><Button type="submit" disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : "Add device"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

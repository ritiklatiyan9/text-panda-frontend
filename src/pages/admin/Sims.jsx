import { useEffect, useState } from "react";
import { Smartphone, Plus, Trash2, Loader2, Link2, Link2Off } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader, Loading, EmptyState } from "@/components/common.jsx";
import { api } from "@/lib/api.js";

const UNASSIGNED = "__none__";

export default function AdminSims() {
  const [sims, setSims] = useState(null);
  const [devices, setDevices] = useState([]);
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);

  async function load() {
    const [s, d, c] = await Promise.all([api.admin.sims(), api.admin.devices(), api.admin.clients("?pageSize=100")]);
    setSims(s.sims);
    setDevices(d.devices);
    setClients(c.items);
  }
  useEffect(() => { load(); }, []);

  async function assign(sim, tenantId) {
    try {
      await api.admin.assignSim(sim.id, tenantId === UNASSIGNED ? null : tenantId);
      toast.success(tenantId === UNASSIGNED ? "SIM unassigned" : "SIM assigned");
      load();
    } catch (err) { toast.error(err.message); }
  }
  async function remove(sim) {
    try { await api.admin.deleteSim(sim.id); toast.success("SIM deleted"); load(); }
    catch (err) { toast.error(err.message); }
  }

  const assigned = sims?.filter((s) => s.tenantId).length || 0;

  return (
    <>
      <PageHeader title="SIM Inventory" description={sims ? `${sims.length} SIMs · ${assigned} assigned · ${sims.length - assigned} in pool` : "Loading…"}>
        <AddSimDialog open={open} setOpen={setOpen} devices={devices} onAdded={load} />
      </PageHeader>

      <Card className="gap-0">
        <CardContent>
          {!sims ? <Loading /> : sims.length === 0 ? (
            <EmptyState icon={Smartphone} title="No SIMs yet" description="Add a SIM card to a device to start." />
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Number</TableHead>
                    <TableHead>Carrier</TableHead>
                    <TableHead className="hidden md:table-cell">Device / Slot</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Assigned to</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sims.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-xs font-medium">{s.phoneNumber}</TableCell>
                      <TableCell>{s.carrier}</TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">{s.deviceName} · SIM {s.slot}</TableCell>
                      <TableCell>
                        <Badge variant={s.status === "active" ? "success" : "secondary"}>{s.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Select value={s.tenantId || UNASSIGNED} onValueChange={(v) => assign(s, v)}>
                          <SelectTrigger size="sm" className="w-44">
                            <SelectValue>
                              {s.tenantId
                                ? <span className="flex items-center gap-1.5"><Link2 className="size-3.5 text-[var(--success)]" />{s.tenantCompany}</span>
                                : <span className="flex items-center gap-1.5 text-muted-foreground"><Link2Off className="size-3.5" />Unassigned</span>}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={UNASSIGNED}>Unassigned (pool)</SelectItem>
                            {clients.filter((c) => c.status === "active").map((c) => (
                              <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="icon-sm" variant="ghost" onClick={() => remove(s)}><Trash2 className="size-4 text-destructive" /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function AddSimDialog({ open, setOpen, devices, onAdded }) {
  const [form, setForm] = useState({ deviceId: "", slot: "1", phoneNumber: "", carrier: "", label: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.admin.createSim({ ...form, slot: Number(form.slot) });
      toast.success("SIM added");
      setForm({ deviceId: "", slot: "1", phoneNumber: "", carrier: "", label: "" });
      setOpen(false);
      onAdded();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus className="size-4" /> Add SIM</Button></DialogTrigger>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader><DialogTitle>Add a SIM</DialogTitle><DialogDescription>Register a client-provided SIM into a device slot.</DialogDescription></DialogHeader>
          <div className="my-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Device</Label>
                <Select value={form.deviceId} onValueChange={(v) => setForm((f) => ({ ...f, deviceId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select device" /></SelectTrigger>
                  <SelectContent>{devices.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Slot</Label>
                <Select value={form.slot} onValueChange={(v) => setForm((f) => ({ ...f, slot: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="1">SIM 1</SelectItem><SelectItem value="2">SIM 2</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Phone number</Label><Input placeholder="+14155552671" value={form.phoneNumber} onChange={set("phoneNumber")} required /></div>
            <div className="space-y-2"><Label>Carrier</Label><Input placeholder="Verizon" value={form.carrier} onChange={set("carrier")} required /></div>
          </div>
          <DialogFooter><Button type="submit" disabled={busy || !form.deviceId}>{busy ? <Loader2 className="size-4 animate-spin" /> : "Add SIM"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

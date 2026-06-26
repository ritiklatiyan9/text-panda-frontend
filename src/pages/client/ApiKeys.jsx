import { useEffect, useState } from "react";
import { KeyRound, Plus, Trash2, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { CodePreview } from "@/components/CodePreview.jsx";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { PageHeader, Loading, EmptyState, CopyButton } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { timeAgo } from "@/lib/utils";

export default function ApiKeys() {
  const [keys, setKeys] = useState(null);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [newSecret, setNewSecret] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  async function load() {
    const res = await api.client.keys();
    setKeys(res.keys);
  }
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.client.createKey(name.trim());
      setNewSecret(res.secret);
      setName("");
      setCreateOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function revoke(id) {
    try {
      await api.client.revokeKey(id);
      toast.success("Key revoked");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <>
      <PageHeader title="API Keys" description="Authenticate API requests with these keys. Keep them secret.">
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild><Button><Plus className="size-4" /> Create key</Button></DialogTrigger>
          <DialogContent>
            <form onSubmit={create}>
              <DialogHeader>
                <DialogTitle>Create API key</DialogTitle>
                <DialogDescription>Give it a name so you can recognise it later.</DialogDescription>
              </DialogHeader>
              <div className="my-4 space-y-2">
                <Label htmlFor="keyname">Key name</Label>
                <Input id="keyname" placeholder="Production server" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={creating}>{creating ? <Loader2 className="size-4 animate-spin" /> : "Create key"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card>
        <CardContent className="px-0">
          {!keys ? <Loading /> : keys.length === 0 ? (
            <EmptyState icon={KeyRound} title="No API keys yet" description="Create your first key to start using the API." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Key</TableHead>
                  <TableHead>Last used</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((k) => (
                  <TableRow key={k.id} className={k.revoked ? "opacity-50" : ""}>
                    <TableCell className="font-medium">{k.name}</TableCell>
                    <TableCell><code className="rounded bg-muted px-2 py-1 font-mono text-xs">{k.masked}</code></TableCell>
                    <TableCell className="text-muted-foreground">{k.lastUsedAt ? timeAgo(k.lastUsedAt) : "Never"}</TableCell>
                    <TableCell className="text-muted-foreground">{timeAgo(k.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      {k.revoked ? (
                        <Badge variant="destructive">Revoked</Badge>
                      ) : (
                        <Button variant="ghost" size="icon-sm" onClick={() => revoke(k.id)}><Trash2 className="size-4 text-destructive" /></Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Quickstart */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Quickstart</h3>
        <CodePreview
          tabs={[
            {
              label: "Send SMS", language: "bash", filename: "send-sms.sh",
              code: `curl ${location.origin}/api/v1/sms/send \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "phoneNumbers": ["+919812345678"],
    "message": "Hello from textPanda!"
  }'`,
            },
            {
              label: "Send OTP", language: "bash", filename: "send-otp.sh",
              code: `curl ${location.origin}/api/v1/otp/send \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "phoneNumber": "+919812345678" }'`,
            },
            {
              label: "Verify OTP", language: "bash", filename: "verify-otp.sh",
              code: `curl ${location.origin}/api/v1/otp/verify \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "phoneNumber": "+919812345678", "code": "482190" }'`,
            },
          ]}
        />
      </div>

      {/* One-time secret reveal */}
      <Dialog open={!!newSecret} onOpenChange={(o) => !o && setNewSecret(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ShieldAlert className="size-5 text-[var(--warning)]" /> Copy your API key</DialogTitle>
            <DialogDescription>This is the only time you'll see the full key. Store it somewhere safe.</DialogDescription>
          </DialogHeader>
          <div className="my-2 flex items-center gap-2 rounded-lg border bg-muted p-3">
            <code className="flex-1 overflow-x-auto font-mono text-sm">{newSecret}</code>
            <CopyButton value={newSecret} />
          </div>
          <DialogFooter>
            <Button onClick={() => { setNewSecret(null); toast.success("Key created"); }}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

import { useEffect, useState } from "react";
import { Loader2, Save, MessageSquare, CheckCircle2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Alert } from "@/components/ui/alert.jsx";
import { PageHeader } from "@/components/common.jsx";
import { api } from "@/lib/api.js";
import { useAuth } from "@/lib/auth.jsx";

export default function ClientSettings() {
  const { session, refresh } = useAuth();
  const u = session.user;
  const [form, setForm] = useState({ name: u.name || "", company: u.company || "" });
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.client.updateProfile(form);
      await refresh();
      toast.success("Profile updated");
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader title="Settings" description="Manage your account and integrations." />

      <Card className="max-w-2xl">
        <CardHeader><CardTitle>Profile</CardTitle><CardDescription>Update your name and company.</CardDescription></CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
              <div className="space-y-2"><Label htmlFor="company">Company</Label><Input id="company" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} /></div>
            </div>
            <div className="space-y-2"><Label>Email</Label><Input value={u.email} disabled /></div>
            <Button type="submit" disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : <><Save className="size-4" /> Save changes</>}</Button>
          </form>
        </CardContent>
      </Card>

      <WhatsAppCard />
    </>
  );
}

function WhatsAppCard() {
  const { session, refresh } = useAuth();
  const [wa, setWa] = useState(session.user?.whatsapp || { enabled: false, configured: false, phoneNumberId: null });
  const [phoneNumberId, setPhoneNumberId] = useState(wa.phoneNumberId || "");
  const [token, setToken] = useState("");
  const [enabled, setEnabled] = useState(wa.enabled);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.client.overview().then((r) => {
      const w = r.summary?.whatsapp;
      if (w) { setWa(w); setPhoneNumberId(w.phoneNumberId || ""); setEnabled(w.enabled); }
    }).catch(() => {});
  }, []);

  async function save() {
    setBusy(true);
    try {
      const body = { phoneNumberId, enabled };
      if (token) body.token = token;
      const r = await api.client.updateWhatsapp(body);
      setWa(r.user.whatsapp);
      setToken("");
      await refresh();
      toast.success("WhatsApp settings saved");
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="size-4 text-[var(--success)]" /> WhatsApp Business API
          {wa.configured ? <Badge variant="success" className="gap-1"><CheckCircle2 className="size-3" /> Configured</Badge> : <Badge variant="secondary">Not set</Badge>}
        </CardTitle>
        <CardDescription>Connect your own Meta WhatsApp Cloud API to send WhatsApp campaigns from your number.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Phone Number ID</Label>
          <Input value={phoneNumberId} onChange={(e) => setPhoneNumberId(e.target.value)} placeholder="e.g. 123456789012345" />
        </div>
        <div className="space-y-2">
          <Label>Access token {wa.configured && <span className="text-muted-foreground">(leave blank to keep current)</span>}</Label>
          <Input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder={wa.configured ? "••••••••••••••••" : "EAAG... permanent token"} />
        </div>
        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <div className="text-sm font-medium">Enable WhatsApp sending</div>
            <div className="text-xs text-muted-foreground">When off, WhatsApp campaigns run in dry-run.</div>
          </div>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
        <Alert tone="info" icon={ExternalLink}>
          Get these from <a className="underline" href="https://developers.facebook.com/apps" target="_blank" rel="noreferrer">developers.facebook.com</a> → your app → WhatsApp → API setup. Use a permanent token. To message users outside the 24-hour window you must use approved message templates.
        </Alert>
        <Button onClick={save} disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : <><Save className="size-4" /> Save WhatsApp settings</>}</Button>
      </CardContent>
    </Card>
  );
}

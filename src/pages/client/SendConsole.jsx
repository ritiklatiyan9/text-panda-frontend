import { useMemo, useState } from "react";
import { Send, ShieldCheck, Loader2, Copy, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/common.jsx";
import { api } from "@/lib/api.js";

export default function SendConsole() {
  return (
    <>
      <PageHeader title="Send Console" description="Test sending SMS and OTP through your assigned SIMs. These count against your usage." />
      <Tabs defaultValue="sms" className="gap-5">
        <TabsList className="w-full max-w-sm">
          <TabsTrigger value="sms"><Send className="size-4" /> SMS</TabsTrigger>
          <TabsTrigger value="otp"><ShieldCheck className="size-4" /> OTP</TabsTrigger>
        </TabsList>
        <TabsContent value="sms"><SmsPanel /></TabsContent>
        <TabsContent value="otp"><OtpPanel /></TabsContent>
      </Tabs>
    </>
  );
}

function SmsPanel() {
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const recipients = useMemo(
    () => to.split(/[\n,;]/).map((s) => s.trim()).filter(Boolean),
    [to],
  );
  const segments = Math.max(1, Math.ceil(message.length / 160));

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const res = await api.client.testSms(recipients, message);
      setResult(res);
      toast.success(`Sent to ${recipients.length} recipient${recipients.length > 1 ? "s" : ""}`);
      setMessage("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader><CardTitle>Compose SMS</CardTitle><CardDescription>One or many recipients in E.164 format.</CardDescription></CardHeader>
        <CardContent>
          <form onSubmit={send} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="to">Recipients</Label>
              <Textarea id="to" rows={3} placeholder="+14155552671, +14155550000" value={to} onChange={(e) => setTo(e.target.value)} required />
              <p className="text-xs text-muted-foreground">{recipients.length} recipient{recipients.length === 1 ? "" : "s"} · comma, semicolon or newline separated</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="msg">Message</Label>
              <Textarea id="msg" rows={5} placeholder="Your message…" value={message} onChange={(e) => setMessage(e.target.value)} required />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span className={message.length > 160 ? "text-[var(--warning)]" : ""}>{message.length} chars</span>
                <span>{segments} segment{segments === 1 ? "" : "s"}</span>
              </div>
            </div>
            <Button type="submit" disabled={busy || recipients.length === 0} className="w-full">
              {busy ? <Loader2 className="size-4 animate-spin" /> : <><Send className="size-4" /> Send SMS</>}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Result</CardTitle><CardDescription>Gateway response</CardDescription></CardHeader>
        <CardContent>
          {!result ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Send a message to see the response.</p>
          ) : (
            <div className="space-y-3 text-sm">
              <Row label="Message ID" value={<span className="font-mono text-xs">{result.id}</span>} />
              <Row label="State" value={<Badge variant={result.state === "Failed" ? "destructive" : "info"}>{result.state}</Badge>} />
              <Row label="Segments" value={result.segments} />
              <Row label="Mode" value={<Badge variant={result.dryRun ? "warning" : "success"}>{result.dryRun ? "Dry-run" : "Live"}</Badge>} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function OtpPanel() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [devCode, setDevCode] = useState(null);
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);

  async function sendOtp(e) {
    e.preventDefault();
    setBusy(true);
    setVerified(false);
    try {
      const res = await api.client.testOtpSend(phone.trim());
      setSent(true);
      setDevCode(res.devCode || null);
      toast.success(`OTP sent · valid ${res.expiresInSeconds}s`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function verify(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.client.testOtpVerify(phone.trim(), code.trim());
      if (res.verified) {
        setVerified(true);
        setSent(false);
        setCode("");
        toast.success("Code verified!");
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>1 · Request a code</CardTitle><CardDescription>Send an OTP to a phone number.</CardDescription></CardHeader>
        <CardContent>
          <form onSubmit={sendOtp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone number</Label>
              <Input id="phone" type="tel" placeholder="+14155552671" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? <Loader2 className="size-4 animate-spin" /> : <><Send className="size-4" /> {sent ? "Resend code" : "Send code"}</>}
            </Button>
          </form>
          {devCode && (
            <div className="mt-4 flex items-center justify-between rounded-lg border border-dashed border-[var(--warning)]/40 bg-[color-mix(in_oklch,var(--warning)_10%,transparent)] p-3">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--warning)]">Dry-run code</div>
                <div className="font-mono text-xl font-bold tracking-widest">{devCode}</div>
              </div>
              <Button size="sm" variant="outline" onClick={() => { setCode(devCode); navigator.clipboard?.writeText(devCode); toast.success("Copied"); }}>
                <Copy className="size-3.5" /> Use
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>2 · Verify</CardTitle><CardDescription>Enter the received code.</CardDescription></CardHeader>
        <CardContent>
          {verified ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="grid size-14 place-items-center rounded-2xl bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]">
                <CheckCircle2 className="size-7" />
              </div>
              <h4 className="mt-3 font-semibold">Code verified</h4>
              <p className="text-sm text-muted-foreground">{phone} confirmed.</p>
            </div>
          ) : !sent ? (
            <div className="flex flex-col items-center py-8 text-center text-muted-foreground">
              <Clock className="size-8" />
              <p className="mt-3 text-sm">Request a code first.</p>
            </div>
          ) : (
            <form onSubmit={verify} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Verification code</Label>
                <Input id="code" inputMode="numeric" placeholder="123456" className="text-center font-mono text-lg tracking-[0.4em]"
                  value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} required />
              </div>
              <Button type="submit" disabled={busy} className="w-full">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <><ShieldCheck className="size-4" /> Verify code</>}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b py-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

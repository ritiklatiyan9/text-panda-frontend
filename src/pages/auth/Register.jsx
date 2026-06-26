import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "./AuthLayout.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api.js";
import { useAuth } from "@/lib/auth.jsx";
import { formatMoney } from "@/lib/utils";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState({
    name: "", company: "", email: "", password: "", planSlug: params.get("plan") || "free",
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.publicPlans().then((r) => setPlans(r.plans)).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await register({ ...form, email: form.email.trim() });
      toast.success("Account created — welcome aboard!");
      navigate("/app", { replace: true });
    } catch (err) {
      toast.error(err.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start sending SMS & OTP in minutes.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={form.name} onChange={set("name")} placeholder="Jane Cooper" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input id="company" value={form.company} onChange={set("company")} placeholder="Acme Corp" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Work email</Label>
          <Input id="email" type="email" value={form.email} onChange={set("email")} placeholder="you@company.com" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={form.password} onChange={set("password")} placeholder="At least 8 characters" required />
        </div>
        <div className="space-y-2">
          <Label>Plan</Label>
          <Select value={form.planSlug} onValueChange={(v) => setForm((f) => ({ ...f, planSlug: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {plans.map((p) => (
                <SelectItem key={p.slug} value={p.slug}>
                  {p.name} — {p.priceCents === 0 ? "Free" : `${formatMoney(p.priceCents)}/mo`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <>Create account <ArrowRight className="size-4" /></>}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-primary hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

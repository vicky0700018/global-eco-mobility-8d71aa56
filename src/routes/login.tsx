import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, DemoNote, Label } from "@/components/kit";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/login")({
  head: () => seo(`Customer Login | ${BRAND}`, "Sign in to your demo customer account to view orders, wishlist and saved addresses."),
  component: LoginPage,
});

function LoginPage() {
  const { state, set, notify } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = state.customers.find((c) => c.email.toLowerCase() === email.trim().toLowerCase() && c.password === password);
    if (!found) {
      notify("Incorrect email or password.", "error");
      return;
    }
    set((s) => ({ ...s, session: { ...s.session, customerId: found.id } }));
    notify(`Welcome back, ${found.name}`);
    void navigate({ to: "/account" });
  };

  return (
    <div className="bg-surface">
      <div className="wrap flex justify-center py-16">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-soft">
          <h1 className="text-3xl font-bold text-navy">Customer Login</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to view your orders and saved details.</p>
          <div className="mt-5 rounded-2xl bg-accent p-4 text-sm text-navy">
            <p className="font-bold">Demo customer account</p>
            <p className="mt-1">Email: customer@demo.test · Password: demo1234</p>
            <button type="button" className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline" onClick={() => { setEmail("customer@demo.test"); setPassword("demo1234"); }}>
              <Icon name="wand" className="h-4 w-4" /> Fill demo details
            </button>
          </div>
          <form onSubmit={submit} className="mt-6 space-y-5">
            <Label label="Email"><input className="field" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Label>
            <Label label="Password">
              <span className="relative block">
                <input className="field pr-11" type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-primary">
                  <Icon name={show ? "eyeOff" : "eye"} className="h-4 w-4" />
                </button>
              </span>
            </Label>
            <button type="submit" className={`${btn.primary} w-full`}>Login</button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here? <Link to="/register" className="font-bold text-primary hover:underline">Create an account</Link>
          </p>
          <div className="mt-6"><DemoNote>Demonstration sign-in only. Accounts are stored in this browser and are not secure.</DemoNote></div>
        </div>
      </div>
    </div>
  );
}

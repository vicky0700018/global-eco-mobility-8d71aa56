import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { BrandMark, Icon } from "@/components/icons";
import { btn, DemoNote, Label } from "@/components/kit";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/admin/login")({
  head: () => seo(`Admin Login | ${BRAND}`, "Sign in to the Global Eco Mobility admin dashboard."),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { state, hydrated, set, notify } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (hydrated && state.session.admin) {
      void navigate({ to: "/admin" });
    }
  }, [hydrated, state.session.admin, navigate]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const okEmail = email.trim().toLowerCase() === state.admin.email.toLowerCase();
    const okPass = password === state.admin.password;
    if (!okEmail || !okPass) {
      notify("Invalid admin email or password.", "error");
      return;
    }
    set((s) => ({ ...s, session: { ...s.session, admin: true } }));
    notify(`Signed in as ${state.admin.name}`);
    void navigate({ to: "/admin" });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-night px-4 py-12">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-eco/20 blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-card p-8 shadow-lift">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandMark className="h-11 w-11 shrink-0" />
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-primary">Admin Console</p>
              <h1 className="text-xl font-bold text-navy">Sign In</h1>
            </div>
          </div>
          <Link to="/" className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-bold text-navy transition hover:border-primary hover:text-primary">
            <Icon name="home" className="h-3.5 w-3.5" /> Website
          </Link>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Manage products, categories, orders, enquiries, gallery, company info, and storefront content.
        </p>

        <div className="mt-5 rounded-2xl border border-primary/20 bg-accent p-4 text-sm text-navy">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-bold">
              <Icon name="lock" className="h-4 w-4 text-primary" />
              <span>Demo Admin Credentials</span>
            </span>
            <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-bold text-primary">Demo</span>
          </div>
          <div className="mt-3 space-y-1.5 rounded-xl bg-card/80 px-3 py-2.5 text-xs">
            <p className="flex items-center justify-between gap-2">
              <span className="font-semibold text-muted-foreground">Email</span>
              <code className="font-mono font-bold text-navy">{state.admin.email}</code>
            </p>
            <p className="flex items-center justify-between gap-2">
              <span className="font-semibold text-muted-foreground">Password</span>
              <code className="font-mono font-bold text-navy">{state.admin.password}</code>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEmail(state.admin.email);
              setPassword(state.admin.password);
              notify("Admin credentials auto-filled", "info");
            }}
            className={`${btn.outline} mt-3 w-full py-2 text-xs`}
          >
            <Icon name="wand" className="h-3.5 w-3.5 text-primary" /> Auto-Fill Credentials
          </button>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-5">
          <Label label="Admin Email">
            <input
              className="field"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@globaleco.com"
              autoComplete="username"
            />
          </Label>

          <Label label="Password">
            <span className="relative block">
              <input
                className="field pr-11"
                type={show ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow((v) => !v)}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-primary"
              >
                <Icon name={show ? "eyeOff" : "eye"} className="h-4 w-4" />
              </button>
            </span>
          </Label>

          <button type="submit" className={`${btn.primary} w-full`}>
            Sign in to Dashboard <Icon name="arrowRight" className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6">
          <DemoNote>Demo authentication only. Credentials and edits persist locally in this browser.</DemoNote>
        </div>
      </div>
    </div>
  );
}

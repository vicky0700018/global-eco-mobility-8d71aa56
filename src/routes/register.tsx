import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { btn, DemoNote, Label } from "@/components/kit";
import { BRAND, seo } from "@/lib/seo";
import { uid, useStore } from "@/store/store";

export const Route = createFileRoute("/register")({
  head: () => seo(`Create Account | ${BRAND}`, "Register a demo customer account to track orders and save your details."),
  component: RegisterPage,
});

function RegisterPage() {
  const { state, set, notify } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const up = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (form.name.trim().length < 2) return notify("Please enter your name.", "error");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return notify("Enter a valid email address.", "error");
    if (!/^\d{10}$/.test(form.phone.trim())) return notify("Enter a 10-digit mobile number.", "error");
    if (form.password.length < 6) return notify("Password needs at least 6 characters.", "error");
    if (state.customers.some((c) => c.email.toLowerCase() === email)) return notify("An account with this email already exists.", "error");
    const id = uid("CUS");
    set((s) => ({
      ...s,
      customers: [...s.customers, { id, name: form.name.trim(), email, phone: form.phone.trim(), password: form.password, addresses: [], createdAt: new Date().toISOString() }],
      session: { ...s.session, customerId: id },
    }));
    notify("Account created. Welcome!");
    void navigate({ to: "/account" });
  };

  return (
    <div className="bg-surface">
      <div className="wrap flex justify-center py-16">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-soft">
          <h1 className="text-3xl font-bold text-navy">Create Account</h1>
          <p className="mt-2 text-sm text-muted-foreground">Register to track demo orders and save your details.</p>
          <form onSubmit={submit} noValidate className="mt-6 space-y-5">
            <Label label="Full Name"><input className="field" value={form.name} onChange={up("name")} autoComplete="name" /></Label>
            <Label label="Email"><input className="field" type="email" value={form.email} onChange={up("email")} autoComplete="email" /></Label>
            <Label label="Mobile Number"><input className="field" inputMode="numeric" value={form.phone} onChange={up("phone")} autoComplete="tel" /></Label>
            <Label label="Password" hint="At least 6 characters."><input className="field" type="password" value={form.password} onChange={up("password")} autoComplete="new-password" /></Label>
            <button type="submit" className={`${btn.primary} w-full`}>Register</button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already registered? <Link to="/login" className="font-bold text-primary hover:underline">Login</Link>
          </p>
          <div className="mt-6"><DemoNote>Demonstration only. Do not use a real password; details are stored in this browser.</DemoNote></div>
        </div>
      </div>
    </div>
  );
}

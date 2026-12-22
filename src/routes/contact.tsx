import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, Label, PageHero } from "@/components/kit";
import { BRAND, seo } from "@/lib/seo";
import { uid, useStore } from "@/store/store";

export const Route = createFileRoute("/contact")({
  head: () => seo(`Contact Us | ${BRAND}`, "Send a general, business or product enquiry to Global Eco Mobility Technologies LLP, Chikhali, Pune."),
  component: ContactPage,
});

const TYPES = ["General Enquiry", "Business Enquiry", "Product Enquiry"] as const;
const blank = { name: "", phone: "", email: "", subject: "", message: "" };

function ContactPage() {
  const { state, set, notify } = useStore();
  const c = state.company;
  const [type, setType] = useState<string>(TYPES[0]);
  const [product, setProduct] = useState("");
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const mapQuery = encodeURIComponent(c.address);
  const up = (k: keyof typeof blank) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (form.name.trim().length < 2) err["name"] = "Please enter your full name.";
    if (!/^\d{10}$/.test(form.phone.trim())) err["phone"] = "Enter a 10-digit mobile number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) err["email"] = "Enter a valid email address.";
    if (form.subject.trim().length < 3) err["subject"] = "Please add a subject.";
    if (form.message.trim().length < 10) err["message"] = "Please write at least 10 characters.";
    setErrors(err);
    if (Object.keys(err).length > 0) return;
    const subject = type === "Product Enquiry" && product ? `${form.subject.trim()} (Product: ${product})` : form.subject.trim();
    set((s) => ({
      ...s,
      enquiries: [{ id: uid("ENQ"), name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), subject, type, message: form.message.trim(), status: "New", createdAt: new Date().toISOString() }, ...s.enquiries],
    }));
    setForm(blank);
    setSent(true);
    notify("Enquiry submitted (demo).");
  };
  const errText = (k: string) => (errors[k] ? <span className="mt-1 block text-xs font-semibold text-destructive">{errors[k]}</span> : null);

  return (
    <>
      <PageHero eyebrow="Contact Us" title="Let's talk about electric mobility" text="Send us a general, business or product enquiry and it will appear in the admin panel of this demo." image="/images/team-meeting.jpg" />
      <section className="py-16">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-5">
            <div className="rounded-3xl bg-night p-8 text-white">
              <h2 className="text-xl font-bold">{c.name}</h2>
              <ul className="mt-6 space-y-5 text-sm">
                <li className="flex gap-3">
                  <Icon name="pin" className="mt-0.5 shrink-0 text-eco" />
                  <span><span className="block text-xs font-bold uppercase tracking-wider text-white/60">Registered Office</span>{c.address}</span>
                </li>
                <li className="flex gap-3">
                  <Icon name="phone" className="mt-0.5 shrink-0 text-eco" />
                  <span><span className="block text-xs font-bold uppercase tracking-wider text-white/60">Phone</span>{c.phone ? <a href={`tel:${c.phone}`} className="hover:underline">{c.phone}</a> : "Not yet provided – to be updated"}</span>
                </li>
                <li className="flex gap-3">
                  <Icon name="mail" className="mt-0.5 shrink-0 text-eco" />
                  <span><span className="block text-xs font-bold uppercase tracking-wider text-white/60">Email</span>{c.email ? <a href={`mailto:${c.email}`} className="hover:underline">{c.email}</a> : "Not yet provided – to be updated"}</span>
                </li>
              </ul>
              <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer" className={`${btn.eco} mt-8`}>
                Open in Google Maps <Icon name="arrowRight" className="h-4 w-4" />
              </a>
            </div>
            <iframe title="Map showing the registered office address" src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" className="h-72 w-full rounded-3xl border border-border" />
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-10">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Enquiry type">
              {TYPES.map((t) => (
                <button key={t} type="button" role="tab" aria-selected={type === t} onClick={() => { setType(t); setSent(false); }} className={`rounded-full px-4 py-2 text-sm font-bold transition ${type === t ? "bg-primary text-primary-foreground" : "border border-input text-navy hover:border-primary hover:text-primary"}`}>
                  {t === "General Enquiry" ? "Contact Form" : `${t} Form`}
                </button>
              ))}
            </div>
            {sent ? (
              <div className="mt-8 rounded-2xl border border-eco/30 bg-eco/10 p-6 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-eco text-white"><Icon name="check" /></span>
                <h2 className="mt-4 text-xl font-bold text-navy">Thank you – your enquiry has been recorded</h2>
                <p className="mt-2 text-sm text-muted-foreground">This is a demonstration form. Nothing is emailed; the enquiry is saved in this browser and shown in the admin panel.</p>
                <button type="button" onClick={() => setSent(false)} className={`${btn.outline} mt-5`}>Send another enquiry</button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
                <Label label="Full Name"><input className="field" value={form.name} onChange={up("name")} autoComplete="name" />{errText("name")}</Label>
                <Label label="Mobile Number"><input className="field" inputMode="numeric" value={form.phone} onChange={up("phone")} autoComplete="tel" />{errText("phone")}</Label>
                <Label label="Email"><input className="field" type="email" value={form.email} onChange={up("email")} autoComplete="email" />{errText("email")}</Label>
                <Label label="Enquiry Type">
                  <select className="field" value={type} onChange={(e) => setType(e.target.value)}>
                    {TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Label>
                {type === "Product Enquiry" ? (
                  <div className="sm:col-span-2">
                    <Label label="Product (optional)">
                      <select className="field" value={product} onChange={(e) => setProduct(e.target.value)}>
                        <option value="">Select a product</option>
                        {state.products.filter((p) => p.published).map((p) => <option key={p.id}>{p.name}</option>)}
                      </select>
                    </Label>
                  </div>
                ) : null}
                <div className="sm:col-span-2"><Label label="Subject"><input className="field" value={form.subject} onChange={up("subject")} />{errText("subject")}</Label></div>
                <div className="sm:col-span-2"><Label label="Message"><textarea className="field min-h-36" value={form.message} onChange={up("message")} />{errText("message")}</Label></div>
                <div className="sm:col-span-2">
                  <button type="submit" className={btn.primary}>Submit Enquiry <Icon name="arrowRight" className="h-4 w-4" /></button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

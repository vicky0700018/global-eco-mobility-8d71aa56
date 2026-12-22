import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Icon, type IconName } from "@/components/icons";
import { btn, SectionHead, SmartImage } from "@/components/kit";
import { ProductCard } from "@/components/site/ProductCard";
import { seed } from "@/data/seed";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: seed.settings.seoTitle },
      { name: "description", content: seed.settings.seoDescription },
      { property: "og:title", content: seed.settings.seoTitle },
      { property: "og:description", content: seed.settings.seoDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const HIGHLIGHT_ICONS: IconName[] = ["bolt", "factory", "leaf", "cpu"];
const WHY_ICONS: IconName[] = ["leaf", "factory", "bolt", "users", "shield", "truck"];

function Home() {
  const { state, hydrated, set, notify } = useStore();
  const { home, company, settings } = state;
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!hydrated) return;
    document.title = settings.seoTitle;
    document.querySelector('meta[name="description"]')?.setAttribute("content", settings.seoDescription);
  }, [hydrated, settings.seoTitle, settings.seoDescription]);

  const categories = state.categories.filter((c) => c.enabled);
  const visible = state.products.filter((p) => p.published && categories.some((c) => c.id === p.categoryId));
  const featured = visible.filter((p) => p.featured).slice(0, 8);
  const galleryItems = state.gallery.slice(0, Math.max(1, home.galleryPreview.count));

  const subscribe = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      notify("Please enter a valid email address.", "error");
      return;
    }
    set((s) => ({ ...s, subscribers: s.subscribers.includes(value) ? s.subscribers : [...s.subscribers, value] }));
    setEmail("");
    notify("Thank you for subscribing (demo – no email is sent).");
  };

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy">
        <SmartImage src={home.hero.image} alt="Modern electric scooter on a city street at dusk" eager className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-navy/80 to-transparent" />
        <div className="wrap flex min-h-[34rem] flex-col justify-center py-20 sm:min-h-[40rem] lg:py-28">
          <p className="inline-flex w-fit animate-fade-up items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
            <Icon name="bolt" className="h-3.5 w-3.5 text-eco" /> Electric Mobility · Pune, India
          </p>
          <h1 className="mt-6 max-w-3xl animate-fade-up text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-6xl">{home.hero.heading}</h1>
          <p className="mt-6 max-w-xl animate-fade-up text-lg leading-relaxed text-white/85 [animation-delay:120ms]">{home.hero.description}</p>
          <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:240ms]">
            <Link to="/products" className={btn.primary}>
              {home.hero.primaryLabel} <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
            <Link to="/about" className={btn.glass}>
              {home.hero.secondaryLabel}
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="relative z-10 bg-surface pb-16">
        <div className="wrap grid -translate-y-10 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {home.highlights.map((h, i) => (
            <div key={h.title + i} className="rounded-2xl border border-border bg-card p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white">
                <Icon name={HIGHLIGHT_ICONS[i % HIGHLIGHT_ICONS.length] ?? "bolt"} className="h-6 w-6" />
              </span>
              <h2 className="mt-5 text-lg font-bold text-navy">{h.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{h.text}</p>
            </div>
          ))}
        </div>

        {/* Featured */}
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHead eyebrow="Shop the range" title={home.featuredHeading} text="An illustrative demo catalogue. Prices and specifications are sample content until verified by the business." />
            <Link to="/products" className={btn.outline}>
              View all products <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {featured.length === 0 ? <p className="mt-8 rounded-2xl border border-dashed border-input p-8 text-center text-sm text-muted-foreground">No featured products yet. Mark products as featured in the admin panel.</p> : null}
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-night py-20">
        <div className="wrap">
          <SectionHead light center eyebrow="Why choose us" title="A business built around cleaner mobility" />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {home.whyChoose.map((w, i) => (
              <div key={w.title + i} className="rounded-2xl border border-white/10 bg-white/5 p-6 transition duration-300 hover:border-eco/60 hover:bg-white/10">
                <Icon name={WHY_ICONS[i % WHY_ICONS.length] ?? "leaf"} className="h-7 w-7 text-eco" />
                <h3 className="mt-4 text-lg font-bold text-white">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Manufacturing */}
      <section className="py-20">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            {home.manufacturingPreview.images.slice(0, 4).map((src, i) => (
              <SmartImage key={src + i} src={src} alt={`Manufacturing visual ${i + 1}`} className={`aspect-[4/3] w-full rounded-2xl object-cover shadow-soft ${i % 2 === 1 ? "translate-y-6" : ""}`} />
            ))}
          </div>
          <div>
            <SectionHead eyebrow="Manufacturing" title={home.manufacturingPreview.title} text={home.manufacturingPreview.text} />
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {state.manufacturing.capabilities.slice(0, 6).map((c) => (
                <li key={c} className="flex items-center gap-2 text-sm font-semibold text-navy">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-eco/15 text-eco">
                    <Icon name="check" className="h-3.5 w-3.5" />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <Link to="/manufacturing" className={`${btn.dark} mt-8`}>
              Explore Manufacturing <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-surface py-20">
        <div className="wrap">
          <SectionHead center eyebrow="Browse by category" title="Product Categories" text="Demo catalogue categories shown for illustration." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Link key={c.id} to="/products" search={{ category: c.id }} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-2xl shadow-soft">
                <SmartImage src={c.image} alt={c.name} className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-navy via-navy/40 to-transparent" />
                <div className="flex w-full items-end justify-between gap-3 p-5">
                  <div>
                    <h3 className="text-xl font-bold text-white">{c.name}</h3>
                    <p className="mt-1 text-sm text-white/75">{c.description}</p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-bold text-navy transition group-hover:bg-eco group-hover:text-white">
                    Explore <Icon name="arrowRight" className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About preview */}
      <section className="py-20">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="About the company" title={home.aboutPreview.title} text={home.aboutPreview.text} />
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              <strong className="text-navy">Our vision:</strong> {company.vision}
            </p>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                ["LLPIN", company.llpin],
                ["Status", company.status],
                ["Incorporated", company.incorporated],
                ["Registered with", company.registeredWith],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-border bg-surface p-4">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-primary">{k}</dt>
                  <dd className="mt-1 text-sm font-bold text-navy">{v}</dd>
                </div>
              ))}
            </dl>
            <Link to="/about" className={`${btn.primary} mt-8`}>
              Know More About Us <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative">
            <SmartImage src="/images/green-city.jpg" alt="Electric scooter riding along a green city avenue" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift" />
            <SmartImage src="/images/design-studio.jpg" alt="Engineers reviewing a vehicle design" className="absolute -bottom-8 -left-4 hidden aspect-[4/3] w-1/2 rounded-2xl border-4 border-background object-cover shadow-lift sm:block" />
          </div>
        </div>
      </section>

      {/* Gallery preview */}
      <section className="bg-surface py-20">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHead eyebrow="Gallery" title={home.galleryPreview.title} text={home.galleryPreview.text} />
            <Link to="/gallery" className={btn.outline}>
              View Full Gallery <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
            {galleryItems.map((g) => (
              <Link key={g.id} to="/gallery" className="group relative overflow-hidden rounded-2xl">
                <SmartImage src={g.image} alt={g.title} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy/90 to-transparent p-4 text-sm font-bold text-white opacity-0 transition group-hover:opacity-100">{g.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="wrap">
          <SectionHead center eyebrow="Testimonials" title="What customers could say" text="These are illustrative demo testimonials, not genuine customer reviews. They will be replaced with real feedback." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {home.testimonials.map((t) => (
              <figure key={t.id} className="relative rounded-2xl border border-border bg-card p-7 shadow-soft">
                <span className="absolute right-5 top-5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">Demo</span>
                <Icon name="quote" className="h-8 w-8 text-eco" />
                <blockquote className="mt-4 text-sm leading-relaxed text-foreground">{t.quote}</blockquote>
                <figcaption className="mt-6 border-t border-border pt-4">
                  <p className="text-sm font-bold text-navy">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="pb-20">
        <div className="wrap">
          <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-12 shadow-lift sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold text-white">{home.newsletter.title}</h2>
              <p className="mt-3 text-white/85">{home.newsletter.text}</p>
            </div>
            <form onSubmit={subscribe} className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row lg:mt-0">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" className="field border-transparent" />
              <button type="submit" className={`${btn.dark} shrink-0`}>
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}

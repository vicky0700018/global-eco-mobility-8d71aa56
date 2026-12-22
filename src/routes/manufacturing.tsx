import { createFileRoute, Link } from "@tanstack/react-router";
import { Icon } from "@/components/icons";
import { btn, DemoNote, PageHero, SectionHead, SmartImage } from "@/components/kit";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/manufacturing")({
  head: () => seo(`Manufacturing | ${BRAND}`, "How Global Eco Mobility Technologies LLP approaches vehicle manufacturing, component work, assembly and quality inspection."),
  component: ManufacturingPage,
});

function ManufacturingPage() {
  const { state } = useStore();
  const m = state.manufacturing;
  return (
    <>
      <PageHero eyebrow="Manufacturing" title={m.heading} text={m.intro} image={m.image} />

      <section className="py-20">
        <div className="wrap">
          <DemoNote>Images and process descriptions on this page are illustrative. No production capacity, certification or facility claims are made.</DemoNote>
          <div className="mt-12 space-y-16">
            {m.sections.map((s, i) => (
              <div key={s.id} className="grid items-center gap-10 lg:grid-cols-2">
                <SmartImage src={s.image} alt={`${s.title} (illustrative image)`} className={`aspect-[4/3] w-full rounded-3xl object-cover shadow-soft ${i % 2 === 1 ? "lg:order-2" : ""}`} />
                <div>
                  <p className="font-display text-5xl font-extrabold text-brand">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-3 text-3xl font-bold text-navy">{s.title}</h2>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-night py-20">
        <div className="wrap">
          <SectionHead light center eyebrow="Assembly process" title="From plan to finished product" />
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {m.process.map((p, i) => (
              <li key={p.title + i} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-extrabold text-white">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-sm text-white/70">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap grid items-start gap-12 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Quality inspection" title={m.quality.title} text={m.quality.text} />
            <ul className="mt-6 space-y-3">
              {m.quality.points.map((pt) => (
                <li key={pt} className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-navy">
                  <Icon name="shield" className="h-5 w-5 text-eco" /> {pt}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHead eyebrow="Capabilities" title="Manufacturing capabilities" />
            <div className="mt-6 flex flex-wrap gap-3">
              {m.capabilities.map((c) => (
                <span key={c} className="rounded-full border border-primary/25 bg-accent px-4 py-2 text-sm font-bold text-navy">
                  {c}
                </span>
              ))}
            </div>
            <Link to="/contact" className={`${btn.primary} mt-8`}>
              Discuss a requirement <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="wrap">
          <SectionHead center eyebrow="Manufacturing gallery" title="Inside the process" text="Illustrative imagery." />
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {m.gallery.map((src, i) => (
              <SmartImage key={src + i} src={src} alt={`Manufacturing gallery image ${i + 1}`} className="aspect-[4/3] w-full rounded-2xl object-cover shadow-soft transition duration-300 hover:scale-[1.02]" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

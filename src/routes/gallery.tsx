import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { Empty, PageHero, SmartImage } from "@/components/kit";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/gallery")({
  head: () => seo(`Gallery | ${BRAND}`, "Photos of electric mobility, vehicle products, manufacturing, components, technology and company activities."),
  component: GalleryPage,
});

function GalleryPage() {
  const { state } = useStore();
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const items = filter === "All" ? state.gallery : state.gallery.filter((g) => g.category === filter);
  const current = open !== null ? items[open] : undefined;
  const step = useCallback((d: number) => setOpen((o) => (o === null || items.length === 0 ? o : (o + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  return (
    <>
      <PageHero eyebrow="Gallery" title="Mobility, products and manufacturing in pictures" text="Illustrative demo imagery. Real photographs can be added from the admin panel." image="/images/dispatch-warehouse.jpg" />
      <section className="py-16">
        <div className="wrap">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Gallery categories">
            {["All", ...state.galleryCategories].map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={filter === c}
                onClick={() => {
                  setFilter(c);
                  setOpen(null);
                }}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${filter === c ? "bg-primary text-primary-foreground shadow-soft" : "border border-input bg-background text-navy hover:border-primary hover:text-primary"}`}
              >
                {c}
              </button>
            ))}
          </div>
          {items.length === 0 ? (
            <div className="mt-12">
              <Empty icon="image" title="No images here yet" text="Images added to this category in the admin panel will appear here." />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
              {items.map((g, i) => (
                <button key={g.id} type="button" onClick={() => setOpen(i)} aria-label={`Open image: ${g.title}`} className="group relative overflow-hidden rounded-2xl text-left shadow-soft">
                  <SmartImage src={g.image} alt={g.title} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-navy/90 via-navy/10 to-transparent p-4 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-eco">{g.category}</span>
                    <span className="text-sm font-bold text-white">{g.title}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {current ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/95 p-4" role="dialog" aria-modal="true" aria-label={current.title} onClick={() => setOpen(null)}>
          <button type="button" aria-label="Close preview" onClick={() => setOpen(null)} className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <Icon name="x" />
          </button>
          <button type="button" aria-label="Previous image" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <Icon name="chevronLeft" />
          </button>
          <figure className="max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img src={current.image} alt={current.title} className="max-h-[78vh] w-auto rounded-2xl object-contain" />
            <figcaption className="mt-4 text-center text-sm text-white">
              <span className="font-bold">{current.title}</span> <span className="text-white/60">· {current.category}</span>
            </figcaption>
          </figure>
          <button type="button" aria-label="Next image" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <Icon name="chevronRight" />
          </button>
        </div>
      ) : null}
    </>
  );
}

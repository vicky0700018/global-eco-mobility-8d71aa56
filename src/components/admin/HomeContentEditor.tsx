import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, Label } from "@/components/kit";
import type { Home } from "@/data/types";
import { uid, useStore } from "@/store/store";
import { ImageField, SectionCard } from "./shared";

export function HomeContentEditor() {
  const { state, set, notify } = useStore();
  const [draft, setDraft] = useState<Home>(() => structuredClone(state.home));

  const save = (e: FormEvent) => {
    e.preventDefault();
    set((s) => ({
      ...s,
      home: {
        ...draft,
        announcements: draft.announcements.map((a) => a.trim()).filter(Boolean),
        galleryPreview: {
          ...draft.galleryPreview,
          count: Math.max(1, Math.min(24, Number(draft.galleryPreview.count) || 6)),
        },
      },
    }));
    notify("Homepage content saved");
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <SectionCard
        title="Announcement Bar & Hero"
        description="Edit the top announcement messages and main homepage hero banner."
        actions={
          <button type="submit" className={`${btn.primary} px-5 py-2 text-xs`}>
            Save Homepage
          </button>
        }
      >
        <div className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-navy">Announcements</span>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, announcements: [...draft.announcements, ""] })}
                className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
              >
                <Icon name="plus" className="h-3.5 w-3.5" /> Add item
              </button>
            </div>
            <div className="space-y-2">
              {draft.announcements.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className="field"
                    value={item}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        announcements: draft.announcements.map((x, idx) => (idx === i ? e.target.value : x)),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove announcement"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        announcements: draft.announcements.filter((_, idx) => idx !== i),
                      })
                    }
                    className={`${btn.icon} text-destructive`}
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label label="Hero Heading">
                <input
                  className="field"
                  value={draft.hero.heading}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, heading: e.target.value } })}
                />
              </Label>
            </div>
            <div className="sm:col-span-2">
              <Label label="Hero Description">
                <textarea
                  className="field min-h-20"
                  value={draft.hero.description}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, description: e.target.value } })}
                />
              </Label>
            </div>
            <Label label="Primary CTA Label">
              <input
                className="field"
                value={draft.hero.primaryLabel}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, primaryLabel: e.target.value } })}
              />
            </Label>
            <Label label="Secondary CTA Label">
              <input
                className="field"
                value={draft.hero.secondaryLabel}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, secondaryLabel: e.target.value } })}
              />
            </Label>
            <div className="sm:col-span-2">
              <ImageField
                label="Hero Background Image"
                value={draft.hero.image}
                onChange={(image) => setDraft({ ...draft, hero: { ...draft.hero, image } })}
              />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Highlight Cards & Sections" description="Edit homepage highlight tiles, section headings and previews.">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {draft.highlights.map((h, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-border bg-surface p-4">
                <Label label={`Highlight ${i + 1} Title`}>
                  <input
                    className="field"
                    value={h.title}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        highlights: draft.highlights.map((x, idx) => (idx === i ? { ...x, title: e.target.value } : x)),
                      })
                    }
                  />
                </Label>
                <Label label="Text">
                  <textarea
                    className="field min-h-16"
                    value={h.text}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        highlights: draft.highlights.map((x, idx) => (idx === i ? { ...x, text: e.target.value } : x)),
                      })
                    }
                  />
                </Label>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Label label="Featured Products Heading">
              <input
                className="field"
                value={draft.featuredHeading}
                onChange={(e) => setDraft({ ...draft, featuredHeading: e.target.value })}
              />
            </Label>
            <Label label="Gallery Preview Item Count">
              <input
                className="field"
                type="number"
                min={1}
                max={24}
                value={draft.galleryPreview.count}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    galleryPreview: { ...draft.galleryPreview, count: Number(e.target.value) || 6 },
                  })
                }
              />
            </Label>
            <Label label="About Preview Title">
              <input
                className="field"
                value={draft.aboutPreview.title}
                onChange={(e) => setDraft({ ...draft, aboutPreview: { ...draft.aboutPreview, title: e.target.value } })}
              />
            </Label>
            <Label label="Gallery Preview Title">
              <input
                className="field"
                value={draft.galleryPreview.title}
                onChange={(e) =>
                  setDraft({ ...draft, galleryPreview: { ...draft.galleryPreview, title: e.target.value } })
                }
              />
            </Label>
            <div className="sm:col-span-2">
              <Label label="About Preview Text">
                <textarea
                  className="field min-h-20"
                  value={draft.aboutPreview.text}
                  onChange={(e) => setDraft({ ...draft, aboutPreview: { ...draft.aboutPreview, text: e.target.value } })}
                />
              </Label>
            </div>
            <Label label="Newsletter Title">
              <input
                className="field"
                value={draft.newsletter.title}
                onChange={(e) => setDraft({ ...draft, newsletter: { ...draft.newsletter, title: e.target.value } })}
              />
            </Label>
            <Label label="Newsletter Description">
              <input
                className="field"
                value={draft.newsletter.text}
                onChange={(e) => setDraft({ ...draft, newsletter: { ...draft.newsletter, text: e.target.value } })}
              />
            </Label>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Testimonials"
        description="Manage sample or verified customer testimonials shown on the homepage."
        actions={
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                testimonials: [
                  ...draft.testimonials,
                  { id: uid("T"), name: "New Customer", role: "Customer", quote: "Enter testimonial text..." },
                ],
              })
            }
            className={`${btn.outline} px-3.5 py-1.5 text-xs`}
          >
            <Icon name="plus" className="h-3.5 w-3.5" /> Add testimonial
          </button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {draft.testimonials.map((t, i) => (
            <div key={t.id} className="space-y-3 rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">Testimonial {i + 1}</span>
                <button
                  type="button"
                  aria-label="Remove testimonial"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      testimonials: draft.testimonials.filter((x) => x.id !== t.id),
                    })
                  }
                  className="text-xs font-bold text-destructive hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Label label="Name">
                  <input
                    className="field"
                    value={t.name}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        testimonials: draft.testimonials.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)),
                      })
                    }
                  />
                </Label>
                <Label label="Role / Label">
                  <input
                    className="field"
                    value={t.role}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        testimonials: draft.testimonials.map((x) => (x.id === t.id ? { ...x, role: e.target.value } : x)),
                      })
                    }
                  />
                </Label>
              </div>
              <Label label="Quote">
                <textarea
                  className="field min-h-20"
                  value={t.quote}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      testimonials: draft.testimonials.map((x) => (x.id === t.id ? { ...x, quote: e.target.value } : x)),
                    })
                  }
                />
              </Label>
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-end">
          <button type="submit" className={btn.primary}>
            Save Homepage Changes
          </button>
        </div>
      </SectionCard>
    </form>
  );
}

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, Label } from "@/components/kit";
import type { Manufacturing } from "@/data/types";
import { uid, useStore } from "@/store/store";
import { ImageField, SectionCard } from "./shared";

export function ManufacturingEditor() {
  const { state, set, notify } = useStore();
  const [draft, setDraft] = useState<Manufacturing>(() => structuredClone(state.manufacturing));
  const [newCap, setNewCap] = useState("");
  const [newPoint, setNewPoint] = useState("");

  const save = (e: FormEvent) => {
    e.preventDefault();
    set((s) => ({ ...s, manufacturing: draft }));
    notify("Manufacturing content saved");
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <SectionCard
        title="Manufacturing Hero & Overview"
        description="Update the Manufacturing page banner heading, introduction and hero photo."
        actions={
          <button type="submit" className={`${btn.primary} px-5 py-2 text-xs`}>
            Save Manufacturing
          </button>
        }
      >
        <div className="space-y-4">
          <Label label="Page Heading">
            <input className="field" value={draft.heading} onChange={(e) => setDraft({ ...draft, heading: e.target.value })} />
          </Label>
          <Label label="Introduction">
            <textarea className="field min-h-24" value={draft.intro} onChange={(e) => setDraft({ ...draft, intro: e.target.value })} />
          </Label>
          <ImageField label="Hero Banner Image" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
        </div>
      </SectionCard>

      <SectionCard
        title="Manufacturing Sections"
        description="Feature blocks displayed with alternating image layout on the Manufacturing page."
        actions={
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                sections: [
                  ...draft.sections,
                  { id: uid("MFG"), title: "New Section", text: "", image: "/images/factory-assembly.jpg" },
                ],
              })
            }
            className={`${btn.outline} px-3.5 py-1.5 text-xs`}
          >
            <Icon name="plus" className="h-3.5 w-3.5" /> Add section
          </button>
        }
      >
        <div className="space-y-4">
          {draft.sections.map((sec, i) => (
            <div key={sec.id} className="space-y-3 rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">Section {i + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      sections: draft.sections.filter((x) => x.id !== sec.id),
                    })
                  }
                  className="text-xs font-bold text-destructive hover:underline"
                >
                  Remove
                </button>
              </div>
              <Label label="Title">
                <input
                  className="field"
                  value={sec.title}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sections: draft.sections.map((x) => (x.id === sec.id ? { ...x, title: e.target.value } : x)),
                    })
                  }
                />
              </Label>
              <Label label="Description">
                <textarea
                  className="field min-h-20"
                  value={sec.text}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sections: draft.sections.map((x) => (x.id === sec.id ? { ...x, text: e.target.value } : x)),
                    })
                  }
                />
              </Label>
              <ImageField
                label="Section Image"
                value={sec.image}
                onChange={(image) =>
                  setDraft({
                    ...draft,
                    sections: draft.sections.map((x) => (x.id === sec.id ? { ...x, image } : x)),
                  })
                }
              />
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Quality Inspection" description="Edit quality section heading and checklist points.">
          <div className="space-y-4">
            <Label label="Quality Title">
              <input
                className="field"
                value={draft.quality.title}
                onChange={(e) => setDraft({ ...draft, quality: { ...draft.quality, title: e.target.value } })}
              />
            </Label>
            <Label label="Quality Summary">
              <textarea
                className="field min-h-20"
                value={draft.quality.text}
                onChange={(e) => setDraft({ ...draft, quality: { ...draft.quality, text: e.target.value } })}
              />
            </Label>
            <div className="space-y-2">
              <span className="block text-xs font-bold uppercase tracking-wide text-navy">Quality Points</span>
              <div className="flex flex-wrap gap-2">
                {draft.quality.points.map((pt, i) => (
                  <span key={pt + i} className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-navy">
                    {pt}
                    <button
                      type="button"
                      aria-label={`Remove ${pt}`}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          quality: {
                            ...draft.quality,
                            points: draft.quality.points.filter((_, idx) => idx !== i),
                          },
                        })
                      }
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Icon name="x" className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  className="field"
                  placeholder="Add quality point"
                  value={newPoint}
                  onChange={(e) => setNewPoint(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newPoint.trim()) return;
                    setDraft({
                      ...draft,
                      quality: { ...draft.quality, points: [...draft.quality.points, newPoint.trim()] },
                    });
                    setNewPoint("");
                  }}
                  className={`${btn.outline} shrink-0 px-4 py-2 text-xs`}
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Capabilities" description="Tags shown on both the Home and Manufacturing pages.">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {draft.capabilities.map((cap, i) => (
                <span key={cap + i} className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-accent px-3.5 py-1.5 text-xs font-bold text-navy">
                  {cap}
                  <button
                    type="button"
                    aria-label={`Remove ${cap}`}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        capabilities: draft.capabilities.filter((_, idx) => idx !== i),
                      })
                    }
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Icon name="x" className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className="field"
                placeholder="Add capability"
                value={newCap}
                onChange={(e) => setNewCap(e.target.value)}
              />
              <button
                type="button"
                onClick={() => {
                  if (!newCap.trim()) return;
                  setDraft({ ...draft, capabilities: [...draft.capabilities, newCap.trim()] });
                  setNewCap("");
                }}
                className={`${btn.outline} shrink-0 px-4 py-2 text-xs`}
              >
                Add
              </button>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="flex justify-end">
        <button type="submit" className={btn.primary}>
          Save Manufacturing Changes
        </button>
      </div>
    </form>
  );
}

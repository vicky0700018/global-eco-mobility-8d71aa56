import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, Confirm, Empty, Label, Modal, SmartImage } from "@/components/kit";
import type { GalleryItem } from "@/data/types";
import { uid, useStore } from "@/store/store";
import { ImageField, SectionCard } from "./shared";

export function GalleryTab() {
  const { state, set, notify } = useStore();
  const [filter, setFilter] = useState("All");
  const [newCategory, setNewCategory] = useState("");
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<GalleryItem | null>(null);

  const items = filter === "All" ? state.gallery : state.gallery.filter((g) => g.category === filter);

  const addCategory = (e: FormEvent) => {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    if (state.galleryCategories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      notify("That gallery category already exists.", "error");
      return;
    }
    set((s) => ({ ...s, galleryCategories: [...s.galleryCategories, name] }));
    setNewCategory("");
    notify("Gallery category added");
  };

  const removeCategory = (cat: string) => {
    if (state.gallery.some((g) => g.category === cat)) {
      notify(`Move or delete images in "${cat}" before removing the category.`, "error");
      return;
    }
    set((s) => ({ ...s, galleryCategories: s.galleryCategories.filter((c) => c !== cat) }));
    if (filter === cat) setFilter("All");
    notify("Gallery category removed", "info");
  };

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: "",
      title: "",
      category: state.galleryCategories[0] ?? "Electric Mobility",
      image: "/images/hero-ev.jpg",
    });
  };

  const openEdit = (item: GalleryItem) => {
    setIsNew(false);
    setEditing({ ...item });
  };

  const saveItem = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const title = editing.title.trim();
    if (title.length < 2) {
      notify("Enter a caption or title.", "error");
      return;
    }
    const record: GalleryItem = {
      id: isNew ? uid("GAL") : editing.id,
      title,
      category: editing.category || state.galleryCategories[0] || "Electric Mobility",
      image: editing.image.trim() || "/images/hero-ev.jpg",
    };
    set((s) => ({
      ...s,
      gallery: isNew ? [record, ...s.gallery] : s.gallery.map((g) => (g.id === record.id ? record : g)),
    }));
    notify(isNew ? "Gallery image added" : "Gallery image updated");
    setEditing(null);
  };

  const deleteItem = () => {
    if (!confirmDelete) return;
    set((s) => ({ ...s, gallery: s.gallery.filter((g) => g.id !== confirmDelete.id) }));
    notify("Gallery image deleted", "info");
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      <SectionCard title="Gallery Categories" description="Organise gallery filters displayed on the public Gallery page.">
        <div className="flex flex-wrap gap-2">
          {state.galleryCategories.map((c) => (
            <span key={c} className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-bold text-navy">
              {c}
              <button type="button" onClick={() => removeCategory(c)} aria-label={`Remove ${c}`} className="text-muted-foreground hover:text-destructive">
                <Icon name="x" className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
        <form onSubmit={addCategory} className="mt-4 flex max-w-md gap-2">
          <input className="field" placeholder="New gallery category name" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
          <button type="submit" className={`${btn.outline} shrink-0 px-4 py-2 text-xs`}>
            Add
          </button>
        </form>
      </SectionCard>

      <SectionCard
        title={`Gallery Images (${items.length})`}
        description="Upload or pick photos shown across the homepage preview and gallery."
        actions={
          <button type="button" onClick={openNew} className={`${btn.primary} px-4 py-2 text-xs`}>
            <Icon name="plus" className="h-4 w-4" /> Add Image
          </button>
        }
      >
        <div className="flex flex-wrap gap-2">
          {["All", ...state.galleryCategories].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filter === c ? "bg-primary text-primary-foreground" : "border border-input bg-background text-navy hover:border-primary"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="mt-6">
            <Empty icon="image" title="No gallery items" text="Add an image to this category." />
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {items.map((g) => (
              <div key={g.id} className="overflow-hidden rounded-2xl border border-border bg-surface">
                <SmartImage src={g.image} alt={g.title} className="aspect-[4/3] w-full object-cover" />
                <div className="p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-primary">{g.category}</p>
                  <p className="mt-0.5 truncate text-sm font-bold text-navy">{g.title}</p>
                  <div className="mt-3 flex justify-end gap-2">
                    <button type="button" onClick={() => openEdit(g)} className={btn.icon} aria-label={`Edit ${g.title}`}>
                      <Icon name="pencil" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(g)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-destructive transition hover:border-destructive"
                      aria-label={`Delete ${g.title}`}
                    >
                      <Icon name="trash" className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={isNew ? "Add Gallery Image" : "Edit Gallery Image"}>
        {editing ? (
          <form onSubmit={saveItem} className="space-y-4">
            <Label label="Caption / Title">
              <input className="field" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Label>
            <Label label="Category">
              <select className="field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {state.galleryCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Label>
            <ImageField label="Image" value={editing.image} onChange={(image) => setEditing({ ...editing, image })} />
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className={btn.outline}>
                Cancel
              </button>
              <button type="submit" className={btn.primary}>
                {isNew ? "Add Image" : "Save Changes"}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Confirm
        open={confirmDelete !== null}
        title="Delete gallery image?"
        text={`Remove "${confirmDelete?.title ?? ""}" from the gallery?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={deleteItem}
      />
    </div>
  );
}

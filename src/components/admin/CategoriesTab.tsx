import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, Confirm, Label, Modal, SmartImage } from "@/components/kit";
import type { Category } from "@/data/types";
import { uid, useStore } from "@/store/store";
import { ImageField, SectionCard } from "./shared";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoriesTab() {
  const { state, set, notify } = useStore();
  const [editing, setEditing] = useState<Category | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);

  const openNew = () => {
    setIsNew(true);
    setEditing({ id: "", name: "", description: "", image: "/images/scooter-sport.jpg", enabled: true });
  };

  const openEdit = (c: Category) => {
    setIsNew(false);
    setEditing({ ...c });
  };

  const toggleEnabled = (id: string) => {
    set((s) => ({
      ...s,
      categories: s.categories.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)),
    }));
  };

  const saveCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const name = editing.name.trim();
    if (name.length < 2) {
      notify("Category name must be at least 2 characters.", "error");
      return;
    }

    const baseId = slugify(name) || uid("cat").toLowerCase();
    const id = isNew
      ? state.categories.some((c) => c.id === baseId)
        ? `${baseId}-${Date.now().toString(36)}`
        : baseId
      : editing.id;

    const record: Category = {
      id,
      name,
      description: editing.description.trim(),
      image: editing.image.trim() || "/images/scooter-sport.jpg",
      enabled: editing.enabled,
    };

    set((s) => ({
      ...s,
      categories: isNew ? [...s.categories, record] : s.categories.map((c) => (c.id === record.id ? record : c)),
    }));
    notify(isNew ? "Category added" : "Category updated");
    setEditing(null);
  };

  const deleteCategory = () => {
    if (!confirmDelete) return;
    const count = state.products.filter((p) => p.categoryId === confirmDelete.id).length;
    if (count > 0) {
      notify(`Reassign or delete the ${count} product(s) in "${confirmDelete.name}" first.`, "error");
      setConfirmDelete(null);
      return;
    }
    set((s) => ({
      ...s,
      categories: s.categories.filter((c) => c.id !== confirmDelete.id),
    }));
    notify("Category deleted", "info");
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title={`Categories (${state.categories.length})`}
        description="Control storefront product categories, artwork and visibility."
        actions={
          <button type="button" onClick={openNew} className={`${btn.primary} px-4 py-2 text-xs`}>
            <Icon name="plus" className="h-4 w-4" /> Add Category
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {state.categories.map((c) => {
            const count = state.products.filter((p) => p.categoryId === c.id).length;
            return (
              <div key={c.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="relative aspect-[16/9] overflow-hidden bg-navy">
                  <SmartImage src={c.image} alt={c.name} className="h-full w-full object-cover" />
                  <span
                    className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      c.enabled ? "bg-eco text-white" : "bg-navy/80 text-white"
                    }`}
                  >
                    {c.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-navy">{c.name}</h3>
                    <span className="shrink-0 rounded-full bg-card px-2.5 py-0.5 text-xs font-bold text-primary">
                      {count} {count === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted-foreground">{c.description || "No description."}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => toggleEnabled(c.id)}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      {c.enabled ? "Disable" : "Enable"}
                    </button>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => openEdit(c)} className={btn.icon} aria-label={`Edit ${c.name}`}>
                        <Icon name="pencil" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(c)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-destructive transition hover:border-destructive"
                        aria-label={`Delete ${c.name}`}
                      >
                        <Icon name="trash" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={isNew ? "Add Category" : "Edit Category"}>
        {editing ? (
          <form onSubmit={saveCategory} className="space-y-4">
            <Label label="Category Name">
              <input className="field" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </Label>
            <Label label="Description">
              <textarea className="field min-h-24" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </Label>
            <ImageField label="Category Image" value={editing.image} onChange={(image) => setEditing({ ...editing, image })} />
            <label className="flex items-center gap-2 text-sm font-bold text-navy">
              <input type="checkbox" className="h-4 w-4 accent-primary" checked={editing.enabled} onChange={(e) => setEditing({ ...editing, enabled: e.target.checked })} />
              Show category on storefront
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className={btn.outline}>
                Cancel
              </button>
              <button type="submit" className={btn.primary}>
                {isNew ? "Create Category" : "Save Changes"}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Confirm
        open={confirmDelete !== null}
        title="Delete category?"
        text={`Delete "${confirmDelete?.name ?? ""}"? Categories with assigned products cannot be deleted until reassigned.`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={deleteCategory}
      />
    </div>
  );
}

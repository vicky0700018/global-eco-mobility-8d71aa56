import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, Confirm, Empty, Label, Modal, SmartImage } from "@/components/kit";
import type { Product, Spec, Stock } from "@/data/types";
import { inr, salePrice } from "@/lib/pricing";
import { uid, useStore } from "@/store/store";
import { ImageField, SectionCard, StockStatusBadge } from "./shared";

type ProductDraft = {
  id: string;
  name: string;
  short: string;
  description: string;
  price: string;
  discountPrice: string;
  categoryId: string;
  images: string[];
  specs: Spec[];
  stock: Stock;
  featured: boolean;
  published: boolean;
};

function makeEmptyDraft(defaultCategoryId: string): ProductDraft {
  return {
    id: "",
    name: "",
    short: "",
    description: "",
    price: "",
    discountPrice: "",
    categoryId: defaultCategoryId,
    images: ["/images/scooter-sport.jpg"],
    specs: [{ label: "Type", value: "" }],
    stock: "in",
    featured: false,
    published: true,
  };
}

function toDraft(p: Product): ProductDraft {
  return {
    id: p.id,
    name: p.name,
    short: p.short,
    description: p.description,
    price: String(p.price),
    discountPrice: p.discountPrice !== null ? String(p.discountPrice) : "",
    categoryId: p.categoryId,
    images: p.images.length > 0 ? [...p.images] : [""],
    specs: p.specs.length > 0 ? p.specs.map((s) => ({ ...s })) : [{ label: "", value: "" }],
    stock: p.stock,
    featured: p.featured,
    published: p.published,
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductsTab() {
  const { state, set, notify } = useStore();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [editing, setEditing] = useState<ProductDraft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const q = query.trim().toLowerCase();
  const list = state.products
    .filter((p) => (!categoryFilter ? true : p.categoryId === categoryFilter))
    .filter((p) => (!stockFilter ? true : p.stock === stockFilter))
    .filter((p) => (!q ? true : `${p.name} ${p.short} ${p.id}`.toLowerCase().includes(q)))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));

  const categoryName = (id: string) => state.categories.find((c) => c.id === id)?.name ?? "Uncategorised";

  const openNew = () => {
    setIsNew(true);
    setEditing(makeEmptyDraft(state.categories[0]?.id ?? ""));
  };

  const openEdit = (p: Product) => {
    setIsNew(false);
    setEditing(toDraft(p));
  };

  const toggleFlag = (id: string, key: "published" | "featured") => {
    set((s) => ({
      ...s,
      products: s.products.map((p) => (p.id === id ? { ...p, [key]: !p[key] } : p)),
    }));
  };

  const saveProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const name = editing.name.trim();
    const price = Number(editing.price);
    const discountRaw = editing.discountPrice.trim();
    const discountPrice = discountRaw ? Number(discountRaw) : null;

    if (name.length < 2) {
      notify("Product name must be at least 2 characters.", "error");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      notify("Enter a valid positive price.", "error");
      return;
    }
    if (discountPrice !== null && (!Number.isFinite(discountPrice) || discountPrice <= 0 || discountPrice >= price)) {
      notify("Discount price must be greater than 0 and less than regular price.", "error");
      return;
    }
    if (!editing.categoryId) {
      notify("Select a category.", "error");
      return;
    }

    const images = editing.images.map((x) => x.trim()).filter(Boolean);
    const specs = editing.specs
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value);

    const baseId = slugify(name) || uid("prod").toLowerCase();
    const uniqueId =
      isNew && state.products.some((p) => p.id === baseId) ? `${baseId}-${Date.now().toString(36)}` : isNew ? baseId : editing.id;

    const record: Product = {
      id: uniqueId,
      name,
      short: editing.short.trim() || name,
      description: editing.description.trim() || editing.short.trim() || name,
      price: Math.round(price),
      discountPrice: discountPrice !== null ? Math.round(discountPrice) : null,
      categoryId: editing.categoryId,
      images: images.length > 0 ? images : ["/images/scooter-sport.jpg"],
      specs,
      stock: editing.stock,
      featured: editing.featured,
      published: editing.published,
      createdAt: isNew
        ? new Date().toISOString()
        : state.products.find((p) => p.id === editing.id)?.createdAt ?? new Date().toISOString(),
    };

    set((s) => ({
      ...s,
      products: isNew ? [record, ...s.products] : s.products.map((p) => (p.id === record.id ? record : p)),
    }));
    notify(isNew ? "Product added" : "Product updated");
    setEditing(null);
  };

  const deleteProduct = () => {
    if (!confirmDelete) return;
    set((s) => ({
      ...s,
      products: s.products.filter((p) => p.id !== confirmDelete.id),
      cart: s.cart.filter((l) => l.productId !== confirmDelete.id),
      wishlist: s.wishlist.filter((id) => id !== confirmDelete.id),
    }));
    notify("Product deleted", "info");
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title={`Products (${list.length})`}
        description="Manage your EV catalogue, pricing, stock levels, images and specifications."
        actions={
          <button type="button" onClick={openNew} className={`${btn.primary} px-4 py-2 text-xs`}>
            <Icon name="plus" className="h-4 w-4" /> Add Product
          </button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              className="field pl-9"
              placeholder="Search products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="field" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by category">
            <option value="">All categories</option>
            {state.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select className="field" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} aria-label="Filter by stock">
            <option value="">All stock statuses</option>
            <option value="in">In Stock</option>
            <option value="low">Limited Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>

        {list.length === 0 ? (
          <div className="mt-6">
            <Empty icon="box" title="No matching products" text="Try clearing filters or add a new product to the catalogue.">
              <button type="button" onClick={openNew} className={btn.primary}>
                Add Product
              </button>
            </Empty>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 pr-4">Product</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Price</th>
                  <th className="pb-3 pr-4">Stock</th>
                  <th className="pb-3 pr-4">Featured</th>
                  <th className="pb-3 pr-4">Published</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {list.map((p) => {
                  const eff = salePrice(p);
                  return (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <SmartImage src={p.images[0] ?? ""} alt={p.name} className="h-12 w-16 shrink-0 rounded-xl object-cover" />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-navy">{p.name}</p>
                            <p className="max-w-xs truncate text-xs text-muted-foreground">{p.short}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold text-muted-foreground">{categoryName(p.categoryId)}</td>
                      <td className="py-3 pr-4">
                        <span className="font-bold text-navy">{inr(eff)}</span>
                        {eff < p.price ? <span className="ml-1.5 text-xs text-muted-foreground line-through">{inr(p.price)}</span> : null}
                      </td>
                      <td className="py-3 pr-4">
                        <StockStatusBadge stock={p.stock} />
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() => toggleFlag(p.id, "featured")}
                          aria-pressed={p.featured}
                          className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${p.featured ? "bg-primary text-white" : "bg-surface text-muted-foreground hover:text-navy"}`}
                        >
                          {p.featured ? "Featured" : "Standard"}
                        </button>
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() => toggleFlag(p.id, "published")}
                          aria-pressed={p.published}
                          className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${p.published ? "bg-eco/15 text-eco" : "bg-surface text-muted-foreground hover:text-navy"}`}
                        >
                          {p.published ? "Live" : "Hidden"}
                        </button>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button type="button" onClick={() => openEdit(p)} className={btn.icon} aria-label={`Edit ${p.name}`}>
                            <Icon name="pencil" className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(p)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-destructive transition hover:border-destructive"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={isNew ? "Add Product" : "Edit Product"} wide>
        {editing ? (
          <form onSubmit={saveProduct} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Label label="Product Name">
                <input className="field" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </Label>
              <Label label="Category">
                <select className="field" value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Label>
              <Label label="Regular Price (INR)">
                <input className="field" type="number" min={1} required value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} />
              </Label>
              <Label label="Sale / Discount Price (optional)">
                <input
                  className="field"
                  type="number"
                  min={1}
                  placeholder="Leave blank for no discount"
                  value={editing.discountPrice}
                  onChange={(e) => setEditing({ ...editing, discountPrice: e.target.value })}
                />
              </Label>
              <Label label="Stock Status">
                <select
                  className="field"
                  value={editing.stock}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === "in" || v === "low" || v === "out") setEditing({ ...editing, stock: v });
                  }}
                >
                  <option value="in">In Stock</option>
                  <option value="low">Limited Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
              </Label>
              <div className="flex flex-wrap items-center gap-5 pt-5">
                <label className="flex items-center gap-2 text-sm font-bold text-navy">
                  <input type="checkbox" className="h-4 w-4 accent-primary" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
                  Published
                </label>
                <label className="flex items-center gap-2 text-sm font-bold text-navy">
                  <input type="checkbox" className="h-4 w-4 accent-primary" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
                  Featured on Home
                </label>
              </div>
            </div>

            <Label label="Short Summary">
              <input className="field" value={editing.short} onChange={(e) => setEditing({ ...editing, short: e.target.value })} />
            </Label>

            <Label label="Full Description">
              <textarea className="field min-h-24" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </Label>

            <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-navy">Product Images</span>
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, images: [...editing.images, ""] })}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  <Icon name="plus" className="h-3.5 w-3.5" /> Add image
                </button>
              </div>
              {editing.images.map((imgSrc, idx) => (
                <div key={idx} className="rounded-xl border border-border bg-card p-3">
                  <ImageField
                    label={`Image ${idx + 1}`}
                    value={imgSrc}
                    onChange={(next) =>
                      setEditing({
                        ...editing,
                        images: editing.images.map((item, i) => (i === idx ? next : item)),
                      })
                    }
                  />
                  {editing.images.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          images: editing.images.filter((_, i) => i !== idx),
                        })
                      }
                      className="mt-2 text-xs font-bold text-destructive hover:underline"
                    >
                      Remove image {idx + 1}
                    </button>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-navy">Specifications</span>
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, specs: [...editing.specs, { label: "", value: "" }] })}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  <Icon name="plus" className="h-3.5 w-3.5" /> Add spec
                </button>
              </div>
              {editing.specs.map((spec, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
                  <input
                    className="field"
                    placeholder="Label (e.g. Motor)"
                    value={spec.label}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        specs: editing.specs.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                      })
                    }
                  />
                  <input
                    className="field"
                    placeholder="Value (e.g. BLDC Hub)"
                    value={spec.value}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        specs: editing.specs.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove specification"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        specs: editing.specs.filter((_, i) => i !== idx),
                      })
                    }
                    className={`${btn.icon} text-destructive`}
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className={btn.outline}>
                Cancel
              </button>
              <button type="submit" className={btn.primary}>
                {isNew ? "Create Product" : "Save Changes"}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Confirm
        open={confirmDelete !== null}
        title="Delete product?"
        text={`Remove "${confirmDelete?.name ?? ""}" from the catalogue, carts and wishlists?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={deleteProduct}
      />
    </div>
  );
}

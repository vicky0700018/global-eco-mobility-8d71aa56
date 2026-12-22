import type { Product } from "@/data/types";

/** Demo shipping rule: free when empty, ₹250 under ₹10,000, ₹750 under ₹1,00,000, else ₹2,500. */
export function shippingFor(subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (subtotal < 10000) return 250;
  if (subtotal < 100000) return 750;
  return 2500;
}
export const salePrice = (p: Pick<Product, "price" | "discountPrice">) =>
  p.discountPrice !== null && p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price;
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
};
export const stockLabel = { in: "In Stock", low: "Limited Stock", out: "Out of Stock" } as const;

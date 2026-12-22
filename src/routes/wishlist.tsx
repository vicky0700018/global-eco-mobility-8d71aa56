import { createFileRoute, Link } from "@tanstack/react-router";
import { btn, Empty } from "@/components/kit";
import { ProductCard } from "@/components/site/ProductCard";
import { BRAND, seo } from "@/lib/seo";
import { useStore } from "@/store/store";

export const Route = createFileRoute("/wishlist")({
  head: () => seo(`Wishlist | ${BRAND}`, "Products you have saved for later from the Global Eco Mobility demo catalogue."),
  component: WishlistPage,
});

function WishlistPage() {
  const { state } = useStore();
  const items = state.products.filter((p) => p.published && state.wishlist.includes(p.id));
  return (
    <div className="bg-surface">
      <div className="wrap py-12">
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">Wishlist</h1>
        {items.length === 0 ? (
          <div className="py-14">
            <Empty icon="heart" title="No saved products yet" text="Tap the heart on any product to save it here.">
              <Link to="/products" className={btn.primary}>Browse Products</Link>
            </Empty>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}

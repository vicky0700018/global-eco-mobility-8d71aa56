import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { seed } from "@/data/seed";
import type { State } from "@/data/types";

const KEY = "gem-demo-store-v1";
type Toast = { id: number; kind: "success" | "error" | "info"; text: string };
type Ctx = {
  state: State;
  hydrated: boolean;
  set: (fn: (s: State) => State) => void;
  reset: () => void;
  notify: (text: string, kind?: Toast["kind"]) => void;
  addToCart: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  toggleWishlist: (productId: string) => void;
};
const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(seed);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setState({ ...seed, ...(JSON.parse(raw) as Partial<State>) });
    } catch {
      /* ignore unreadable saved data */
    }
    setHydrated(true);
  }, []);

  const notify = useCallback<Ctx["notify"]>((text, kind = "success") => {
    counter.current += 1;
    const id = counter.current;
    setToasts((t) => [...t.slice(-3), { id, kind, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      notify("Browser storage is full. Remove some uploaded images to keep changes saved.", "error");
    }
  }, [state, hydrated, notify]);

  const set = useCallback<Ctx["set"]>((fn) => setState((s) => fn(s)), []);
  const reset = useCallback(() => setState({ ...seed, session: { customerId: null, admin: true } }), []);

  const addToCart = useCallback<Ctx["addToCart"]>(
    (productId, qty = 1) => {
      setState((s) => {
        const found = s.cart.find((l) => l.productId === productId);
        const cart = found
          ? s.cart.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty } : l))
          : [...s.cart, { productId, qty }];
        return { ...s, cart };
      });
      notify("Added to cart");
    },
    [notify],
  );
  const setQty = useCallback<Ctx["setQty"]>((productId, qty) => {
    setState((s) => ({
      ...s,
      cart: qty <= 0 ? s.cart.filter((l) => l.productId !== productId) : s.cart.map((l) => (l.productId === productId ? { ...l, qty } : l)),
    }));
  }, []);
  const toggleWishlist = useCallback<Ctx["toggleWishlist"]>(
    (productId) => {
      setState((s) => {
        const has = s.wishlist.includes(productId);
        notify(has ? "Removed from wishlist" : "Saved to wishlist", "info");
        return { ...s, wishlist: has ? s.wishlist.filter((i) => i !== productId) : [...s.wishlist, productId] };
      });
    },
    [notify],
  );

  const value = useMemo(
    () => ({ state, hydrated, set, reset, notify, addToCart, setQty, toggleWishlist }),
    [state, hydrated, set, reset, notify, addToCart, setQty, toggleWishlist],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-fade-up rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lift ${
              t.kind === "error" ? "bg-destructive" : t.kind === "info" ? "bg-navy" : "bg-eco"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): Ctx {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`.toUpperCase();

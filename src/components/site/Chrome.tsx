import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { useStore } from "@/store/store";
import { BrandMark, Icon, type IconName } from "../icons";
import { btn } from "../kit";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/products", label: "Products" },
  { to: "/manufacturing", label: "Manufacturing" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact Us" },
] as const;

export function Logo({ light = false }: { light?: boolean }) {
  const { state } = useStore();
  const words = state.company.name.split(" ");
  const first = words.slice(0, 3).join(" ");
  const rest = words.slice(3).join(" ");
  return (
    <Link to="/" className="flex min-w-0 items-center gap-3" aria-label={`${state.company.name} home`}>
      {state.settings.logo ? (
        <img src={state.settings.logo} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
      ) : (
        <BrandMark className="h-10 w-10 shrink-0" />
      )}
      <span className="min-w-0 leading-tight">
        <span className={`block truncate font-display text-sm font-extrabold tracking-wide sm:text-base ${light ? "text-white" : "text-navy"}`}>{first}</span>
        {rest ? <span className={`block truncate text-[10px] font-bold uppercase tracking-[0.2em] ${light ? "text-eco" : "text-primary"}`}>{rest}</span> : null}
      </span>
    </Link>
  );
}

function Header() {
  const { state } = useStore();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");
  const cartCount = state.cart.reduce((n, l) => n + l.qty, 0);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSearching(false);
    setMenu(false);
    void navigate({ to: "/products", search: q.trim() ? { q: q.trim() } : {} });
  };
  const iconLink = "relative flex h-10 w-10 items-center justify-center rounded-full text-navy transition hover:bg-accent hover:text-primary";
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="wrap flex h-18 items-center justify-between gap-3 py-3">
        <Logo />
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-navy/80 transition hover:bg-accent hover:text-primary"
              activeProps={{ className: "bg-accent text-primary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-0.5">
          <button type="button" className={iconLink} aria-label="Search products" aria-expanded={searching} onClick={() => setSearching((s) => !s)}>
            <Icon name="search" />
          </button>
          <Link to={state.session.customerId ? "/account" : "/login"} className={`${iconLink} hidden sm:flex`} aria-label="My account">
            <Icon name="user" />
          </Link>
          <Link to="/wishlist" className={`${iconLink} hidden sm:flex`} aria-label={`Wishlist, ${state.wishlist.length} items`}>
            <Icon name="heart" />
            {state.wishlist.length > 0 ? <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-eco px-1 text-[10px] font-bold text-white">{state.wishlist.length}</span> : null}
          </Link>
          <Link to="/cart" className={iconLink} aria-label={`Cart, ${cartCount} items`}>
            <Icon name="cart" />
            {cartCount > 0 ? <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">{cartCount}</span> : null}
          </Link>
          <Link to="/products" className={`${btn.primary} ml-2 hidden px-5 py-2.5 md:inline-flex`}>
            Shop Now
          </Link>
          <button type="button" className={`${iconLink} xl:hidden`} aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <Icon name={menu ? "x" : "menu"} />
          </button>
        </div>
      </div>
      {searching ? (
        <form onSubmit={submit} className="border-t border-border bg-surface">
          <div className="wrap flex gap-2 py-3">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, e.g. scooter, battery…" aria-label="Search products" className="field" />
            <button type="submit" className={`${btn.primary} px-5 py-2.5`}>
              Search
            </button>
          </div>
        </form>
      ) : null}
      {menu ? (
        <nav className="border-t border-border bg-background xl:hidden" aria-label="Mobile">
          <div className="wrap flex flex-col gap-1 py-4">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                onClick={() => setMenu(false)}
                className="rounded-xl px-4 py-3 text-sm font-bold text-navy hover:bg-accent"
                activeProps={{ className: "bg-accent text-primary" }}
              >
                {n.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link to={state.session.customerId ? "/account" : "/login"} onClick={() => setMenu(false)} className={btn.outline}>
                <Icon name="user" className="h-4 w-4" /> Account
              </Link>
              <Link to="/wishlist" onClick={() => setMenu(false)} className={btn.outline}>
                <Icon name="heart" className="h-4 w-4" /> Wishlist
              </Link>
            </div>
            <Link to="/products" onClick={() => setMenu(false)} className={`${btn.primary} mt-2`}>
              Shop Now
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function AnnouncementBar() {
  const { state } = useStore();
  const items = state.home.announcements.filter(Boolean);
  if (items.length === 0) return null;
  return (
    <div className="bg-night text-white">
      <div className="wrap flex items-center justify-center gap-x-6 gap-y-1 py-2 text-xs font-semibold">
        {items.map((a, i) => (
          <span key={a + i} className={`items-center gap-2 ${i === 0 ? "flex" : "hidden md:flex"}`}>
            <Icon name={i % 2 === 0 ? "leaf" : "bolt"} className="h-3.5 w-3.5 text-eco" />
            {i === items.length - 1 ? (
              <Link to="/products" className="underline-offset-4 hover:underline">
                {a}
              </Link>
            ) : (
              a
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

function Footer() {
  const { state, notify } = useStore();
  const { company, settings } = state;
  const socials: { key: keyof typeof company.social; icon: IconName; label: string }[] = [
    { key: "instagram", icon: "instagram", label: "Instagram" },
    { key: "facebook", icon: "facebook", label: "Facebook" },
    { key: "linkedin", icon: "linkedin", label: "LinkedIn" },
    { key: "whatsapp", icon: "whatsapp", label: "WhatsApp" },
  ];
  const head = "text-sm font-bold uppercase tracking-widest text-white";
  const link = "text-sm text-white/70 transition hover:text-eco";
  return (
    <footer className="bg-night text-white">
      <div className="wrap grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">{settings.footerText}</p>
          <div className="mt-6 flex gap-2">
            {socials.map((s) => {
              const href = company.social[s.key];
              const cls = "flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-eco hover:bg-eco hover:text-white";
              return href ? (
                <a key={s.key} href={s.key === "whatsapp" ? `https://wa.me/${href.replace(/\D/g, "")}` : href} target="_blank" rel="noreferrer" aria-label={s.label} className={cls}>
                  <Icon name={s.icon} className="h-4 w-4" />
                </a>
              ) : (
                <button key={s.key} type="button" aria-label={`${s.label} (demo placeholder)`} className={cls} onClick={() => notify(`${s.label} link is a demo placeholder. Add it in Admin > Company Info.`, "info")}>
                  <Icon name={s.icon} className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <h2 className={head}>Quick Links</h2>
          <ul className="mt-5 space-y-3">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className={link}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={head}>Product Categories</h2>
          <ul className="mt-5 space-y-3">
            {state.categories
              .filter((c) => c.enabled)
              .map((c) => (
                <li key={c.id}>
                  <Link to="/products" search={{ category: c.id }} className={link}>
                    {c.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
        <div>
          <h2 className={head}>Customer Support</h2>
          <ul className="mt-5 space-y-3">
            <li><Link to="/contact" className={link}>Contact &amp; Enquiries</Link></li>
            <li><Link to="/account" className={link}>My Account &amp; Orders</Link></li>
            <li><Link to="/cart" className={link}>Shopping Cart</Link></li>
            <li><Link to="/admin/login" className={link}>Admin Login</Link></li>
          </ul>
          <h2 className={`${head} mt-8`}>Registered Office</h2>
          <address className="mt-4 space-y-2 text-sm not-italic text-white/70">
            <p className="flex gap-2"><Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-eco" />{company.address}</p>
            <p className="flex gap-2"><Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-eco" />{company.phone || "Phone: to be updated"}</p>
            <p className="flex gap-2"><Icon name="mail" className="mt-0.5 h-4 w-4 shrink-0 text-eco" />{company.email || "Email: to be updated"}</p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col items-center justify-between gap-2 py-6 text-center text-xs text-white/60 sm:flex-row sm:text-left">
          <p>© {company.name}. LLPIN {company.llpin}. Demo website with illustrative content.</p>
          <p className="font-semibold text-white">Designed and development by SOSynch Ai Tech</p>
        </div>
      </div>
    </footer>
  );
}

function FloatingButtons() {
  const { state, notify } = useStore();
  const { social, phone } = state.company;
  const items = [
    { label: "Instagram", icon: "instagram" as const, href: social.instagram, cls: "bg-linear-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af]" },
    { label: "WhatsApp", icon: "whatsapp" as const, href: social.whatsapp ? `https://wa.me/${social.whatsapp.replace(/\D/g, "")}` : "", cls: "bg-[#25d366]" },
    { label: "Call", icon: "phone" as const, href: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "", cls: "bg-primary" },
  ];
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2.5 sm:bottom-6 sm:right-6">
      {items.map((it) => {
        const cls = `group relative flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lift transition duration-200 hover:scale-110 sm:h-12 sm:w-12 ${it.cls}`;
        const tip = (
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-navy px-2.5 py-1.5 text-xs font-bold text-white group-hover:block group-focus-visible:block">
            {it.label}
            {it.href ? "" : " (demo placeholder)"}
          </span>
        );
        return it.href ? (
          <a key={it.label} href={it.href} target={it.label === "Call" ? undefined : "_blank"} rel="noreferrer" aria-label={it.label} className={cls}>
            <Icon name={it.icon} />
            {tip}
          </a>
        ) : (
          <button key={it.label} type="button" aria-label={`${it.label} (demo placeholder)`} className={cls} onClick={() => notify(`${it.label} details are not set yet. Add them in Admin > Company Info.`, "info")}>
            <Icon name={it.icon} />
            {tip}
          </button>
        );
      })}
    </div>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingButtons />
    </div>
  );
}

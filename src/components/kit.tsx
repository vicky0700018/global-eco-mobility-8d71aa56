import { useEffect, useRef, useState, type ReactNode } from "react";
import { FALLBACK_IMAGE } from "@/data/seed";
import { Icon } from "./icons";

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0",
  eco: "inline-flex items-center justify-center gap-2 rounded-full bg-eco px-6 py-3 text-sm font-bold text-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift",
  dark: "inline-flex items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:shadow-lift",
  outline:
    "inline-flex items-center justify-center gap-2 rounded-full border border-input bg-background px-6 py-3 text-sm font-bold text-navy transition duration-200 hover:border-primary hover:text-primary",
  glass:
    "inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition duration-200 hover:bg-white hover:text-navy",
  icon: "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-navy transition hover:border-primary hover:text-primary",
};

export function SmartImage({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    setFailed(false);
    const el = ref.current;
    if (el?.complete) {
      if (el.naturalWidth > 0) setLoaded(true);
      else setFailed(true);
    }
  }, [src]);
  return (
    <img
      ref={ref}
      src={failed || !src ? FALLBACK_IMAGE : src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} ${loaded || failed ? "" : "skeleton"}`}
    />
  );
}

export function SectionHead({ eyebrow, title, text, center = false, light = false }: { eyebrow: string; title: string; text?: string; center?: boolean; light?: boolean }) {
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <p className={`text-xs font-extrabold uppercase tracking-[0.22em] ${light ? "text-eco" : "text-primary"}`}>{eyebrow}</p>
      <h2 className={`mt-3 text-3xl font-bold leading-tight sm:text-4xl ${light ? "text-white" : "text-navy"}`}>{title}</h2>
      {text ? <p className={`mt-4 text-base leading-relaxed ${light ? "text-white/75" : "text-muted-foreground"}`}>{text}</p> : null}
    </div>
  );
}

export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text: string; image: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <SmartImage src={image} alt="" eager className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/85 to-navy/40" />
      <div className="wrap py-20 sm:py-28">
        <p className="animate-fade-up text-xs font-extrabold uppercase tracking-[0.22em] text-eco">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl animate-fade-up text-4xl font-bold leading-tight text-white sm:text-5xl">{title}</h1>
        <p className="mt-5 max-w-2xl animate-fade-up text-lg leading-relaxed text-white/80">{text}</p>
      </div>
    </section>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-start gap-2 rounded-xl border border-primary/20 bg-accent px-3 py-2 text-xs font-semibold text-navy">
      <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <span>{children}</span>
    </p>
  );
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-navy/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-card shadow-lift sm:rounded-2xl ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-lg font-bold text-navy">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className={btn.icon}>
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Confirm({ open, title, text, onCancel, onConfirm }: { open: boolean; title: string; text: string; onCancel: () => void; onConfirm: () => void }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-sm text-muted-foreground">{text}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className={btn.outline}>
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className="inline-flex items-center justify-center rounded-full bg-destructive px-6 py-3 text-sm font-bold text-destructive-foreground">
          Delete
        </button>
      </div>
    </Modal>
  );
}

export function Empty({ icon = "box", title, text, children }: { icon?: Parameters<typeof Icon>[0]["name"]; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-input bg-surface px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-navy">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
      {children ? <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div> : null}
    </div>
  );
}

export function Label({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

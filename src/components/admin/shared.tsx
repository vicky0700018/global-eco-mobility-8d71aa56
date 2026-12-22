import { useState, type ChangeEvent, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { btn, SmartImage } from "@/components/kit";
import type { EnquiryStatus, OrderStatus, Stock } from "@/data/types";

export const PRESET_IMAGES = [
  "/images/hero-ev.jpg",
  "/images/scooter-urban.jpg",
  "/images/scooter-sport.jpg",
  "/images/ebike-commuter.jpg",
  "/images/e-rickshaw.jpg",
  "/images/e-loader.jpg",
  "/images/cargo-truck.jpg",
  "/images/cargo-van.jpg",
  "/images/motor-hub.jpg",
  "/images/controller.jpg",
  "/images/battery-pack.jpg",
  "/images/charger.jpg",
  "/images/helmet.jpg",
  "/images/charging-station.jpg",
  "/images/ev-components.jpg",
  "/images/ev-dashboard.jpg",
  "/images/factory-assembly.jpg",
  "/images/chassis-welding.jpg",
  "/images/component-machining.jpg",
  "/images/quality-inspection.jpg",
  "/images/design-studio.jpg",
  "/images/team-meeting.jpg",
  "/images/dispatch-warehouse.jpg",
  "/images/green-city.jpg",
];

export function SectionCard({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-bold text-navy">{title}</h2>
          {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
  onClick,
}: {
  label: string;
  value: string;
  hint: string;
  icon: IconName;
  tone?: "primary" | "eco" | "navy" | "amber";
  onClick?: () => void;
}) {
  const toneCls =
    tone === "eco"
      ? "bg-eco/15 text-eco"
      : tone === "navy"
        ? "bg-navy text-white"
        : tone === "amber"
          ? "bg-amber-500/15 text-amber-700"
          : "bg-accent text-primary";

  const body = (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="mt-2 truncate font-display text-2xl font-extrabold text-navy sm:text-3xl">{value}</p>
        <p className="mt-1 text-xs font-medium text-muted-foreground">{hint}</p>
      </div>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${toneCls}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full rounded-2xl border border-border bg-card p-5 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift"
      >
        {body}
      </button>
    );
  }
  return <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">{body}</div>;
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const cls =
    status === "Delivered"
      ? "bg-eco/15 text-eco"
      : status === "Cancelled"
        ? "bg-destructive/15 text-destructive"
        : status === "Shipped" || status === "Confirmed"
          ? "bg-primary/15 text-primary"
          : status === "Processing"
            ? "bg-amber-500/15 text-amber-700"
            : "bg-accent text-navy";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${cls}`}>{status}</span>;
}

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const cls =
    status === "Resolved"
      ? "bg-eco/15 text-eco"
      : status === "In Progress"
        ? "bg-amber-500/15 text-amber-700"
        : "bg-primary/15 text-primary";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${cls}`}>{status}</span>;
}

export function StockStatusBadge({ stock }: { stock: Stock }) {
  const map: Record<Stock, { label: string; cls: string }> = {
    in: { label: "In Stock", cls: "bg-eco/15 text-eco" },
    low: { label: "Limited", cls: "bg-amber-500/15 text-amber-700" },
    out: { label: "Out of Stock", cls: "bg-destructive/15 text-destructive" },
  };
  const info = map[stock];
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${info.cls}`}>{info.label}</span>;
}

export function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  hint?: string;
}) {
  const [showPresets, setShowPresets] = useState(false);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onChange(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-2">
      <span className="block text-xs font-bold uppercase tracking-wide text-navy">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SmartImage src={value} alt={label} className="h-16 w-24 shrink-0 rounded-xl border border-border object-cover bg-surface" />
        <div className="flex-1 space-y-2">
          <input
            className="field"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/scooter-sport.jpg or https://..."
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className={`${btn.outline} cursor-pointer px-3 py-1.5 text-xs`}>
              <Icon name="upload" className="h-3.5 w-3.5" /> Upload
              <input type="file" accept="image/*" className="sr-only" onChange={onFile} />
            </label>
            <button
              type="button"
              onClick={() => setShowPresets((v) => !v)}
              className={`${btn.outline} px-3 py-1.5 text-xs`}
            >
              <Icon name="image" className="h-3.5 w-3.5" /> {showPresets ? "Hide presets" : "Choose demo image"}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-xs font-bold text-destructive hover:underline"
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      </div>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {showPresets ? (
        <div className="grid max-h-48 grid-cols-4 gap-2 overflow-y-auto rounded-xl border border-border bg-surface p-2 sm:grid-cols-6">
          {PRESET_IMAGES.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => {
                onChange(src);
                setShowPresets(false);
              }}
              className={`overflow-hidden rounded-lg border-2 transition ${value === src ? "border-primary" : "border-transparent hover:border-primary/50"}`}
              title={src}
            >
              <img src={src} alt={src} className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

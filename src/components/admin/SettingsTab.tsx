import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { btn, DemoNote, Label, Modal } from "@/components/kit";
import { seed } from "@/data/seed";
import type { Admin, Settings } from "@/data/types";
import { useStore } from "@/store/store";
import { ImageField, SectionCard } from "./shared";

export function SettingsTab() {
  const { state, set, reset, notify } = useStore();
  const [settings, setSettings] = useState<Settings>(() => ({ ...state.settings }));
  const [admin, setAdmin] = useState<Admin>(() => ({ ...state.admin }));
  const [showPass, setShowPass] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const saveSettings = (e: FormEvent) => {
    e.preventDefault();
    set((s) => ({ ...s, settings }));
    notify("Site settings saved");
  };

  const saveAdmin = (e: FormEvent) => {
    e.preventDefault();
    if (!admin.name.trim() || !admin.email.trim() || admin.password.length < 6) {
      notify("Enter a valid admin name, email and password (min 6 characters).", "error");
      return;
    }
    set((s) => ({
      ...s,
      admin: { name: admin.name.trim(), email: admin.email.trim(), password: admin.password },
    }));
    notify("Admin credentials updated");
  };

  const handleReset = () => {
    reset();
    setSettings({ ...seed.settings });
    setAdmin({ ...seed.admin });
    setConfirmReset(false);
    notify("Demo data restored to factory defaults", "info");
  };

  return (
    <div className="space-y-6">
      <form onSubmit={saveSettings}>
        <SectionCard
          title="Branding, Theme & SEO"
          description="Changes apply live to the storefront theme variables, header logo, favicon and metadata."
          actions={
            <button type="submit" className={`${btn.primary} px-5 py-2 text-xs`}>
              Save Settings
            </button>
          }
        >
          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-2">
              <ImageField label="Custom Logo" value={settings.logo} onChange={(logo) => setSettings({ ...settings, logo })} hint="Leave empty to use the built-in BrandMark icon." />
              <ImageField label="Custom Favicon" value={settings.favicon} onChange={(favicon) => setSettings({ ...settings, favicon })} hint="Leave empty to use /favicon.svg." />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Label label="Primary Theme Color" hint="Accepts any valid CSS color (hex or oklch). Leave empty for default.">
                <div className="flex gap-2">
                  <input
                    className="field"
                    placeholder="Default (#1677ff / oklch)"
                    value={settings.primaryColor}
                    onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  />
                  {settings.primaryColor ? (
                    <button type="button" onClick={() => setSettings({ ...settings, primaryColor: "" })} className={`${btn.outline} shrink-0 px-3 py-2 text-xs`}>
                      Reset
                    </button>
                  ) : null}
                </div>
              </Label>

              <Label label="Accent / Eco Color" hint="Accepts any valid CSS color (hex or oklch). Leave empty for default.">
                <div className="flex gap-2">
                  <input
                    className="field"
                    placeholder="Default (#10b981 / oklch)"
                    value={settings.accentColor}
                    onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                  />
                  {settings.accentColor ? (
                    <button type="button" onClick={() => setSettings({ ...settings, accentColor: "" })} className={`${btn.outline} shrink-0 px-3 py-2 text-xs`}>
                      Reset
                    </button>
                  ) : null}
                </div>
              </Label>
            </div>

            <Label label="Footer Summary Text">
              <textarea className="field min-h-20" value={settings.footerText} onChange={(e) => setSettings({ ...settings, footerText: e.target.value })} />
            </Label>

            <div className="grid gap-4 sm:grid-cols-2">
              <Label label="SEO Title">
                <input className="field" value={settings.seoTitle} onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })} />
              </Label>
              <Label label="SEO Meta Description">
                <input className="field" value={settings.seoDescription} onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })} />
              </Label>
            </div>
          </div>
        </SectionCard>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveAdmin}>
          <SectionCard title="Admin Credentials" description="Update the demo admin account used on /admin/login.">
            <div className="space-y-4">
              <Label label="Display Name">
                <input className="field" required value={admin.name} onChange={(e) => setAdmin({ ...admin, name: e.target.value })} />
              </Label>
              <Label label="Admin Email">
                <input className="field" type="email" required value={admin.email} onChange={(e) => setAdmin({ ...admin, email: e.target.value })} />
              </Label>
              <Label label="Password">
                <span className="relative block">
                  <input
                    className="field pr-11"
                    type={showPass ? "text" : "password"}
                    required
                    value={admin.password}
                    onChange={(e) => setAdmin({ ...admin, password: e.target.value })}
                  />
                  <button
                    type="button"
                    aria-label={showPass ? "Hide password" : "Show password"}
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-primary"
                  >
                    <Icon name={showPass ? "eyeOff" : "eye"} className="h-4 w-4" />
                  </button>
                </span>
              </Label>
              <button type="submit" className={btn.primary}>
                Update Credentials
              </button>
            </div>
          </SectionCard>
        </form>

        <SectionCard title="Demo Storage & Reset" description="All admin changes persist in browser localStorage.">
          <div className="space-y-4">
            <DemoNote>
              Resetting restores all products, categories, orders, enquiries, gallery items, company details, and settings back to the initial seed state while keeping your admin session active.
            </DemoNote>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-full border border-destructive px-5 py-2.5 text-sm font-bold text-destructive transition hover:bg-destructive hover:text-white"
            >
              <Icon name="trash" className="h-4 w-4" /> Reset All Demo Data
            </button>
          </div>
        </SectionCard>
      </div>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?">
        <p className="text-sm text-muted-foreground">
          This will discard all custom products, orders, enquiries, gallery uploads, and site edits stored in this browser.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setConfirmReset(false)} className={btn.outline}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center rounded-full bg-destructive px-6 py-3 text-sm font-bold text-destructive-foreground"
          >
            Reset Demo Data
          </button>
        </div>
      </Modal>
    </div>
  );
}

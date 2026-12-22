import { useState, type FormEvent } from "react";
import { btn, Label } from "@/components/kit";
import type { Company } from "@/data/types";
import { useStore } from "@/store/store";
import { SectionCard } from "./shared";

export function CompanyTab() {
  const { state, set, notify } = useStore();
  const [draft, setDraft] = useState<Company>(() => structuredClone(state.company));

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (draft.name.trim().length < 2) {
      notify("Company name cannot be empty.", "error");
      return;
    }
    set((s) => ({ ...s, company: draft }));
    notify("Company information saved");
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <SectionCard
        title="Business Profile & Contact"
        description="Updates header/footer branding, About Us page and Contact Us office details."
        actions={
          <button type="submit" className={`${btn.primary} px-5 py-2 text-xs`}>
            Save Company Info
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label label="Company Legal Name">
              <input className="field" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Label>
          </div>
          <Label label="Contact Phone">
            <input className="field" placeholder="+91 ..." value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
          </Label>
          <Label label="Contact Email">
            <input className="field" type="email" placeholder="info@globaleco.com" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
          </Label>
          <div className="sm:col-span-2">
            <Label label="Registered Office Address">
              <textarea className="field min-h-20" value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
            </Label>
          </div>
          <div className="sm:col-span-2">
            <Label label="Short Description">
              <input className="field" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </Label>
          </div>
          <div className="sm:col-span-2">
            <Label label="Company Overview">
              <textarea className="field min-h-24" value={draft.overview} onChange={(e) => setDraft({ ...draft, overview: e.target.value })} />
            </Label>
          </div>
          <Label label="Our Vision">
            <textarea className="field min-h-24" value={draft.vision} onChange={(e) => setDraft({ ...draft, vision: e.target.value })} />
          </Label>
          <Label label="Our Mission">
            <textarea className="field min-h-24" value={draft.mission} onChange={(e) => setDraft({ ...draft, mission: e.target.value })} />
          </Label>
        </div>
      </SectionCard>

      <SectionCard title="Registration Details" description="LLP compliance details shown on the About Us page and footer.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Label label="LLPIN">
            <input className="field" value={draft.llpin} onChange={(e) => setDraft({ ...draft, llpin: e.target.value })} />
          </Label>
          <Label label="Company Status">
            <input className="field" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} />
          </Label>
          <Label label="Date of Incorporation">
            <input className="field" value={draft.incorporated} onChange={(e) => setDraft({ ...draft, incorporated: e.target.value })} />
          </Label>
          <Label label="Registered With">
            <input className="field" value={draft.registeredWith} onChange={(e) => setDraft({ ...draft, registeredWith: e.target.value })} />
          </Label>
          <Label label="Capital Contribution">
            <input className="field" value={draft.capital} onChange={(e) => setDraft({ ...draft, capital: e.target.value })} />
          </Label>
          <div className="sm:col-span-2 lg:col-span-3">
            <Label label="Primary Business Activity">
              <textarea className="field min-h-20" value={draft.activity} onChange={(e) => setDraft({ ...draft, activity: e.target.value })} />
            </Label>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Social & Messaging Links" description="Used in the footer social icons and floating quick-action buttons.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Label label="Instagram URL">
            <input
              className="field"
              placeholder="https://instagram.com/..."
              value={draft.social.instagram}
              onChange={(e) => setDraft({ ...draft, social: { ...draft.social, instagram: e.target.value } })}
            />
          </Label>
          <Label label="WhatsApp Number">
            <input
              className="field"
              placeholder="919876543210"
              value={draft.social.whatsapp}
              onChange={(e) => setDraft({ ...draft, social: { ...draft.social, whatsapp: e.target.value } })}
            />
          </Label>
          <Label label="Facebook URL">
            <input
              className="field"
              placeholder="https://facebook.com/..."
              value={draft.social.facebook}
              onChange={(e) => setDraft({ ...draft, social: { ...draft.social, facebook: e.target.value } })}
            />
          </Label>
          <Label label="LinkedIn URL">
            <input
              className="field"
              placeholder="https://linkedin.com/company/..."
              value={draft.social.linkedin}
              onChange={(e) => setDraft({ ...draft, social: { ...draft.social, linkedin: e.target.value } })}
            />
          </Label>
        </div>
        <div className="mt-5 flex justify-end">
          <button type="submit" className={btn.primary}>
            Save Company Info
          </button>
        </div>
      </SectionCard>
    </form>
  );
}

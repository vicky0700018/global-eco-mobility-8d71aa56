import { useState } from "react";
import { Icon } from "@/components/icons";
import { btn, Confirm, Empty, Modal } from "@/components/kit";
import { ENQUIRY_STATUSES, type Enquiry, type EnquiryStatus } from "@/data/types";
import { fmtDate } from "@/lib/pricing";
import { useStore } from "@/store/store";
import { EnquiryStatusBadge, SectionCard } from "./shared";

function parseEnquiryStatus(value: string): EnquiryStatus | null {
  return ENQUIRY_STATUSES.find((s) => s === value) ?? null;
}

export function EnquiriesTab() {
  const { state, set, notify } = useStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Enquiry | null>(null);

  const q = query.trim().toLowerCase();
  const list = state.enquiries
    .filter((e) => (!statusFilter ? true : e.status === statusFilter))
    .filter((e) => (!q ? true : `${e.name} ${e.email} ${e.subject} ${e.type} ${e.message}`.toLowerCase().includes(q)))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));

  const updateStatus = (id: string, next: EnquiryStatus) => {
    set((s) => ({
      ...s,
      enquiries: s.enquiries.map((e) => (e.id === id ? { ...e, status: next } : e)),
    }));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, status: next } : prev));
    notify(`Enquiry marked as ${next}`);
  };

  const deleteEnquiry = () => {
    if (!confirmDelete) return;
    set((s) => ({ ...s, enquiries: s.enquiries.filter((e) => e.id !== confirmDelete.id) }));
    notify("Enquiry deleted", "info");
    if (selected?.id === confirmDelete.id) setSelected(null);
    setConfirmDelete(null);
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title={`Enquiries Inbox (${list.length})`}
        description="Messages submitted from the Contact Us, Business Enquiry and Product Enquiry forms."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              className="field pl-9"
              placeholder="Search name, subject, email or message..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="field" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter enquiries by status">
            <option value="">All statuses</option>
            {ENQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {list.length === 0 ? (
          <div className="mt-6">
            <Empty icon="inbox" title="No enquiries found" text="Submitted enquiries from the Contact Us page will appear here." />
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 pr-4">Sender</th>
                  <th className="pb-3 pr-4">Type & Subject</th>
                  <th className="pb-3 pr-4">Received</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {list.map((enq) => (
                  <tr key={enq.id}>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-navy">{enq.name}</p>
                      <p className="text-xs text-muted-foreground">{enq.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="inline-block rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-primary">
                        {enq.type}
                      </span>
                      <p className="mt-1 max-w-md truncate font-semibold text-navy">{enq.subject}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{fmtDate(enq.createdAt)}</td>
                    <td className="py-3 pr-4">
                      <select
                        aria-label={`Status for enquiry ${enq.id}`}
                        className="field py-1.5 text-xs font-bold"
                        value={enq.status}
                        onChange={(e) => {
                          const parsed = parseEnquiryStatus(e.target.value);
                          if (parsed) updateStatus(enq.id, parsed);
                        }}
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => setSelected(enq)} className={btn.icon} aria-label={`Read enquiry from ${enq.name}`}>
                          <Icon name="eye" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(enq)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-destructive transition hover:border-destructive"
                          aria-label={`Delete enquiry from ${enq.name}`}
                        >
                          <Icon name="trash" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected?.subject ?? "Enquiry"}>
        {selected ? (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface p-3">
              <span className="text-xs font-bold text-primary">{selected.type}</span>
              <EnquiryStatusBadge status={selected.status} />
            </div>
            <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
              <p>
                <strong className="text-navy">From:</strong> {selected.name}
              </p>
              <p>
                <strong className="text-navy">Date:</strong> {fmtDate(selected.createdAt)}
              </p>
              <p>
                <strong className="text-navy">Email:</strong> {selected.email}
              </p>
              <p>
                <strong className="text-navy">Phone:</strong> {selected.phone || "Not provided"}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4 leading-relaxed text-foreground">
              {selected.message}
            </div>
            <div className="flex items-center justify-between pt-2">
              <select
                aria-label="Update enquiry status"
                className="field w-auto py-1.5 text-xs font-bold"
                value={selected.status}
                onChange={(e) => {
                  const parsed = parseEnquiryStatus(e.target.value);
                  if (parsed) updateStatus(selected.id, parsed);
                }}
              >
                {ENQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => setSelected(null)} className={btn.outline}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Confirm
        open={confirmDelete !== null}
        title="Delete enquiry?"
        text={`Delete the enquiry "${confirmDelete?.subject ?? ""}"?`}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={deleteEnquiry}
      />
    </div>
  );
}

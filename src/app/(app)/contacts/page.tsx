"use client";

import { useMemo, useState } from "react";
import { Download, MessageCircle, MoreHorizontal, Plus, Search, Trash2, Upload, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/shell/topbar";
import { Avatar } from "@/components/ui/avatar";
import { LabelBadge } from "@/components/ui/badge";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { EmptyState } from "@/components/ui/empty";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/lib/store";
import type { Contact } from "@/lib/types";
import { formatPhone, formatRelativeTime, uid } from "@/lib/utils";

export default function ContactsPage() {
  const router = useRouter();
  const contacts = useStore((s) => s.contacts);
  const labels = useStore((s) => s.labels);
  const chats = useStore((s) => s.chats);
  const upsertContact = useStore((s) => s.upsertContact);
  const deleteContact = useStore((s) => s.deleteContact);
  const setActiveChat = useStore((s) => s.setActiveChat);

  const [q, setQ] = useState("");
  const [labelFilter, setLabelFilter] = useState<string | null>(null);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return contacts
      .filter((c) => {
        if (labelFilter && !c.labelIds.includes(labelFilter)) return false;
        if (!term) return true;
        const hay = `${c.name} ${c.phone} ${c.email ?? ""} ${c.company ?? ""}`.toLowerCase();
        return hay.includes(term);
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [contacts, q, labelFilter]);

  return (
    <>
      <Topbar
        title="Contacts"
        subtitle={`${contacts.length} contacts across your team`}
        actions={
          <div className="flex items-center gap-2">
            <button className="btn-secondary">
              <Upload className="h-4 w-4" /> Import
            </button>
            <button className="btn-secondary">
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button className="btn-primary" onClick={() => setShowCreate(true)}>
              <UserPlus className="h-4 w-4" /> Add contact
            </button>
          </div>
        }
      />
      <div className="flex flex-1 flex-col overflow-hidden p-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, phone, email, company…"
              className="input pl-8"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setLabelFilter(null)}
              className={`chip cursor-pointer ${!labelFilter ? "bg-brand-600 text-white" : ""}`}
            >
              All
            </button>
            {labels.map((l) => (
              <button
                key={l.id}
                onClick={() => setLabelFilter(labelFilter === l.id ? null : l.id)}
                className="cursor-pointer"
              >
                <LabelBadge
                  name={l.name}
                  color={l.color}
                  className={labelFilter === l.id ? "ring-2 ring-brand-400 ring-offset-1" : ""}
                />
              </button>
            ))}
          </div>
        </div>
        <div className="card flex-1 overflow-hidden">
          <div className="h-full overflow-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-ink-50/80 backdrop-blur">
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-ink-500">
                  <th className="px-4 py-2.5">Name</th>
                  <th className="px-4 py-2.5">Phone</th>
                  <th className="px-4 py-2.5">Company</th>
                  <th className="px-4 py-2.5">Labels</th>
                  <th className="px-4 py-2.5">Added</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        title="No contacts found"
                        body="Try a different search or add a new contact."
                      />
                    </td>
                  </tr>
                )}
                {filtered.map((c) => {
                  const contactLabels = c.labelIds
                    .map((id) => labels.find((l) => l.id === id))
                    .filter(Boolean);
                  return (
                    <tr
                      key={c.id}
                      className="border-t border-ink-100 hover:bg-ink-50/60"
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={c.name} src={c.avatar} size="sm" />
                          <div>
                            <p className="font-medium text-ink-900">{c.name}</p>
                            {c.email && <p className="text-xs text-ink-500">{c.email}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-ink-700">
                        {formatPhone(c.phone)}
                      </td>
                      <td className="px-4 py-2.5 text-ink-700">{c.company ?? "—"}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {contactLabels.map(
                            (l) => l && <LabelBadge key={l.id} name={l.name} color={l.color} />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-ink-500">
                        {formatRelativeTime(c.createdAt)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Dropdown
                          trigger={() => (
                            <button className="btn-ghost h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          )}
                        >
                          {(close) => (
                            <>
                              <DropdownItem
                                icon={<MessageCircle className="h-4 w-4" />}
                                onSelect={() => {
                                  const chat = chats.find((ch) => ch.contactId === c.id);
                                  if (chat) {
                                    setActiveChat(chat.id);
                                    router.push("/inbox");
                                  }
                                  close();
                                }}
                              >
                                Open chat
                              </DropdownItem>
                              <DropdownItem
                                onSelect={() => {
                                  setEditing(c);
                                  close();
                                }}
                              >
                                Edit contact
                              </DropdownItem>
                              <DropdownItem
                                icon={<Trash2 className="h-4 w-4" />}
                                destructive
                                onSelect={() => {
                                  if (confirm(`Delete ${c.name}?`)) deleteContact(c.id);
                                  close();
                                }}
                              >
                                Delete
                              </DropdownItem>
                            </>
                          )}
                        </Dropdown>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {(showCreate || editing) && (
        <ContactEditor
          contact={editing}
          onClose={() => {
            setShowCreate(false);
            setEditing(null);
          }}
          onSave={(c) => {
            upsertContact({ ...c, id: editing?.id });
            setShowCreate(false);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function ContactEditor({
  contact,
  onSave,
  onClose,
}: {
  contact: Contact | null;
  onSave: (c: Omit<Contact, "createdAt" | "id"> & { id?: string }) => void;
  onClose: () => void;
}) {
  const labels = useStore((s) => s.labels);
  const [name, setName] = useState(contact?.name ?? "");
  const [phone, setPhone] = useState(contact?.phone ?? "+91");
  const [email, setEmail] = useState(contact?.email ?? "");
  const [company, setCompany] = useState(contact?.company ?? "");
  const [notes, setNotes] = useState(contact?.notes ?? "");
  const [labelIds, setLabelIds] = useState<string[]>(contact?.labelIds ?? []);

  return (
    <Modal
      open
      onClose={onClose}
      title={contact ? "Edit contact" : "Add contact"}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={!name.trim() || !phone.trim()}
            onClick={() =>
              onSave({
                id: contact?.id ?? uid("c"),
                name: name.trim(),
                phone: phone.trim(),
                email: email.trim() || undefined,
                company: company.trim() || undefined,
                notes: notes.trim() || undefined,
                labelIds,
              })
            }
          >
            {contact ? "Save changes" : "Add contact"}
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <label className="label">Full name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input mt-1"
            autoFocus
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Phone (with country code) *</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input mt-1 font-mono"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input mt-1"
              type="email"
            />
          </div>
        </div>
        <div>
          <label className="label">Company</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="input mt-1"
          />
        </div>
        <div>
          <label className="label">Labels</label>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {labels.map((l) => {
              const on = labelIds.includes(l.id);
              return (
                <button
                  key={l.id}
                  onClick={() =>
                    setLabelIds(on ? labelIds.filter((x) => x !== l.id) : [...labelIds, l.id])
                  }
                  className={`cursor-pointer transition ${on ? "" : "opacity-50"}`}
                >
                  <LabelBadge name={l.name} color={l.color} />
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label className="label">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="input mt-1"
          />
        </div>
      </div>
    </Modal>
  );
}

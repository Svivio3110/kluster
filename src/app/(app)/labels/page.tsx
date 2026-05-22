"use client";

import { useState } from "react";
import { Plus, Tag as TagIcon, Trash2 } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { LabelBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/lib/store";
import type { Label } from "@/lib/types";
import { cn, labelColor } from "@/lib/utils";

const COLORS = ["emerald", "sky", "rose", "amber", "violet", "slate", "fuchsia", "teal"];

export default function LabelsPage() {
  const labels = useStore((s) => s.labels);
  const contacts = useStore((s) => s.contacts);
  const chats = useStore((s) => s.chats);
  const upsertLabel = useStore((s) => s.upsertLabel);
  const deleteLabel = useStore((s) => s.deleteLabel);
  const [editing, setEditing] = useState<Label | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  return (
    <>
      <Topbar
        title="Labels"
        subtitle="Organize contacts and chats with colored labels"
        actions={
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> New label
          </button>
        }
      />
      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {labels.map((l) => {
            const contactCount = contacts.filter((c) => c.labelIds.includes(l.id)).length;
            const chatCount = chats.filter((c) => c.labelIds.includes(l.id)).length;
            return (
              <div key={l.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <LabelBadge name={l.name} color={l.color} className="text-sm" />
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditing(l)}
                      className="btn-secondary py-1.5"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            `Delete label "${l.name}"? It will be removed from ${
                              contactCount + chatCount
                            } items.`
                          )
                        )
                          deleteLabel(l.id);
                      }}
                      className="btn-ghost h-8 w-8 p-0 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-4 text-xs text-ink-500">
                  <span>
                    <strong className="text-ink-900">{contactCount}</strong> contacts
                  </span>
                  <span>
                    <strong className="text-ink-900">{chatCount}</strong> chats
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {(showCreate || editing) && (
        <LabelEditor
          label={editing}
          onSave={(l) => {
            upsertLabel(l);
            setShowCreate(false);
            setEditing(null);
          }}
          onClose={() => {
            setShowCreate(false);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function LabelEditor({
  label,
  onSave,
  onClose,
}: {
  label: Label | null;
  onSave: (l: Partial<Label> & { name: string }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(label?.name ?? "");
  const [color, setColor] = useState(label?.color ?? "emerald");
  return (
    <Modal
      open
      onClose={onClose}
      title={label ? "Edit label" : "New label"}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={!name.trim()}
            onClick={() =>
              onSave({ id: label?.id, name: name.trim(), color })
            }
          >
            {label ? "Save changes" : "Create label"}
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <label className="label">Label name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input mt-1"
            autoFocus
          />
        </div>
        <div>
          <label className="label">Color</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLORS.map((c) => {
              const lc = labelColor(c);
              const active = color === c;
              return (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-9 w-9 rounded-full border-2 transition",
                    lc.dot,
                    active ? "border-ink-900 ring-2 ring-brand-200" : "border-transparent"
                  )}
                />
              );
            })}
          </div>
        </div>
        {name.trim() && (
          <div>
            <label className="label">Preview</label>
            <div className="mt-1">
              <LabelBadge name={name.trim()} color={color} className="text-sm" />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

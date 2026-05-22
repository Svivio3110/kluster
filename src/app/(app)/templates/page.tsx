"use client";

import { useMemo, useState } from "react";
import { FileText, Plus, Trash2 } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty";
import { useStore } from "@/lib/store";
import type { Template } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

const categoryStyles = {
  marketing: "bg-violet-50 text-violet-700",
  utility: "bg-sky-50 text-sky-700",
  authentication: "bg-amber-50 text-amber-700",
};
const statusStyles = {
  approved: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-rose-50 text-rose-700",
};

export default function TemplatesPage() {
  const templates = useStore((s) => s.templates);
  const upsertTemplate = useStore((s) => s.upsertTemplate);
  const deleteTemplate = useStore((s) => s.deleteTemplate);
  const [editing, setEditing] = useState<Template | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter] = useState<"all" | Template["category"]>("all");

  const filtered = useMemo(
    () =>
      templates
        .filter((t) => filter === "all" || t.category === filter)
        .sort((a, b) => b.createdAt - a.createdAt),
    [templates, filter]
  );

  return (
    <>
      <Topbar
        title="Templates"
        subtitle="Pre-approved WhatsApp templates with variables"
        actions={
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" /> New template
          </button>
        }
      />
      <div className="flex-1 overflow-auto p-6">
        <div className="mb-4 flex flex-wrap gap-1.5">
          {(["all", "marketing", "utility", "authentication"] as const).map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`chip cursor-pointer capitalize ${
                filter === c ? "bg-brand-600 text-white" : ""
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="No templates yet"
            body="Create your first WhatsApp template to broadcast to contacts."
            action={
              <button onClick={() => setShowCreate(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> New template
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((t) => (
              <div key={t.id} className="card flex flex-col">
                <div className="border-b border-ink-100 px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-medium text-ink-900">{t.name}</h3>
                    <span className={`badge ${categoryStyles[t.category]}`}>{t.category}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className={`badge ${statusStyles[t.status]}`}>{t.status}</span>
                    <span className="text-xs text-ink-500">{t.language.toUpperCase()}</span>
                    <span className="text-xs text-ink-400">
                      · {formatRelativeTime(t.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="flex-1 px-4 py-3">
                  <div className="whitespace-pre-wrap rounded-md bg-whatsapp-bubbleOut/40 px-3 py-2 text-sm text-ink-900">
                    {t.body}
                  </div>
                  {t.variables.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[10px] uppercase tracking-wide text-ink-400">
                        Variables
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {t.variables.map((v) => (
                          <span key={v} className="chip font-mono">
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 border-t border-ink-100 px-4 py-2">
                  <button
                    onClick={() => setEditing(t)}
                    className="btn-secondary flex-1"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete template "${t.name}"?`)) deleteTemplate(t.id);
                    }}
                    className="btn-ghost h-9 w-9 p-0 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {(showCreate || editing) && (
        <TemplateEditor
          template={editing}
          onClose={() => {
            setShowCreate(false);
            setEditing(null);
          }}
          onSave={(t) => {
            upsertTemplate(t);
            setShowCreate(false);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function TemplateEditor({
  template,
  onSave,
  onClose,
}: {
  template: Template | null;
  onSave: (t: Partial<Template> & { name: string; body: string }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(template?.name ?? "");
  const [body, setBody] = useState(template?.body ?? "");
  const [category, setCategory] = useState<Template["category"]>(template?.category ?? "marketing");
  const [language, setLanguage] = useState<Template["language"]>(template?.language ?? "en");

  return (
    <Modal
      open
      onClose={onClose}
      title={template ? "Edit template" : "New template"}
      size="lg"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={!name.trim() || !body.trim()}
            onClick={() =>
              onSave({
                id: template?.id,
                name: name.trim().replace(/\s+/g, "_").toLowerCase(),
                body: body.trim(),
                category,
                language,
              })
            }
          >
            {template ? "Save changes" : "Submit for approval"}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label">Template name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. order_confirmation"
            className="input mt-1 font-mono"
            autoFocus
          />
          <p className="mt-1 text-[11px] text-ink-500">Lowercase with underscores. No spaces.</p>
        </div>
        <div>
          <label className="label">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Template["category"])}
            className="input mt-1"
          >
            <option value="marketing">Marketing</option>
            <option value="utility">Utility</option>
            <option value="authentication">Authentication</option>
          </select>
        </div>
        <div>
          <label className="label">Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Template["language"])}
            className="input mt-1"
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="es">Spanish</option>
          </select>
        </div>
        <div className="col-span-2">
          <label className="label">Body *</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={"Hi {{1}}, your order #{{2}} has been confirmed."}
            rows={6}
            className="input mt-1"
          />
          <p className="mt-1 text-[11px] text-ink-500">
            Use {"{{1}}, {{2}}…"} for variables. Variables are auto-detected.
          </p>
        </div>
        {body.trim() && (
          <div className="col-span-2">
            <label className="label">Preview</label>
            <div className="mt-1 rounded-lg chat-bg p-3">
              <div className="bubble bubble-in">{body}</div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

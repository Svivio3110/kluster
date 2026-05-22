"use client";

import { useState } from "react";
import {
  ArrowRight,
  CircleDot,
  Clock,
  KeyRound,
  MessageSquare,
  Plus,
  Tag as TagIcon,
  Trash2,
  UserCheck,
  Zap,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/lib/store";
import type {
  Automation,
  AutomationAction,
  AutomationTrigger,
  Label,
  Template,
  User,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const triggerInfo: Record<AutomationTrigger, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  new_message: { label: "New message", icon: MessageSquare },
  keyword: { label: "Keyword match", icon: KeyRound },
  chat_assigned: { label: "Chat assigned", icon: UserCheck },
  chat_resolved: { label: "Chat resolved", icon: CircleDot },
  business_hours_off: { label: "Outside business hours", icon: Clock },
};

export default function AutomationsPage() {
  const automations = useStore((s) => s.automations);
  const templates = useStore((s) => s.templates);
  const users = useStore((s) => s.users);
  const labels = useStore((s) => s.labels);
  const upsertAutomation = useStore((s) => s.upsertAutomation);
  const toggleAutomation = useStore((s) => s.toggleAutomation);
  const deleteAutomation = useStore((s) => s.deleteAutomation);

  const [editing, setEditing] = useState<Automation | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  return (
    <>
      <Topbar
        title="Automations"
        subtitle="Workflow rules that route, reply, and label chats automatically"
        actions={
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" /> New automation
          </button>
        }
      />
      <div className="flex-1 overflow-auto p-6">
        {automations.length === 0 ? (
          <EmptyState
            icon={<Zap className="h-5 w-5" />}
            title="No automations yet"
            body="Set up rules to auto-reply, assign chats by keyword, or tag conversations."
            action={
              <button onClick={() => setShowCreate(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> New automation
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {automations.map((a) => {
              const TriggerIcon = triggerInfo[a.trigger].icon;
              return (
                <div key={a.id} className="card">
                  <div className="flex items-start justify-between gap-2 border-b border-ink-100 px-4 py-3">
                    <div>
                      <h3 className="font-medium text-ink-900">{a.name}</h3>
                      <p className="mt-0.5 text-xs text-ink-500">
                        Ran {a.runs.toLocaleString()} times
                      </p>
                    </div>
                    <Toggle
                      enabled={a.enabled}
                      onToggle={() => toggleAutomation(a.id)}
                    />
                  </div>
                  <div className="space-y-3 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="badge bg-sky-50 text-sky-700">
                        <TriggerIcon className="h-3 w-3" />
                        {triggerInfo[a.trigger].label}
                      </span>
                      {a.keyword && (
                        <span className="chip font-mono text-[11px]">
                          {a.keyword}
                        </span>
                      )}
                    </div>
                    <ArrowRight className="h-3 w-3 text-ink-300" />
                    <div className="text-sm">
                      <ActionDescription
                        action={a.action}
                        templates={templates}
                        users={users}
                        labels={labels}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1 border-t border-ink-100 px-4 py-2">
                    <button
                      onClick={() => setEditing(a)}
                      className="btn-secondary py-1.5"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete automation "${a.name}"?`))
                          deleteAutomation(a.id);
                      }}
                      className="btn-ghost h-8 w-8 p-0 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {(showCreate || editing) && (
        <AutomationEditor
          automation={editing}
          onClose={() => {
            setShowCreate(false);
            setEditing(null);
          }}
          onSave={(a) => {
            upsertAutomation(a);
            setShowCreate(false);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={enabled}
      onClick={onToggle}
      className={cn(
        "relative h-6 w-10 shrink-0 rounded-full transition",
        enabled ? "bg-brand-500" : "bg-ink-200"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition",
          enabled ? "left-[18px]" : "left-0.5"
        )}
      />
    </button>
  );
}

function ActionDescription({
  action,
  templates,
  users,
  labels,
}: {
  action: AutomationAction;
  templates: Template[];
  users: User[];
  labels: Label[];
}) {
  if (action.kind === "auto_reply") {
    return (
      <div className="rounded-md bg-whatsapp-bubbleOut/40 px-3 py-2 text-sm text-ink-800">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-500">
          Auto-reply
        </p>
        <p className="mt-1 whitespace-pre-wrap">{action.text}</p>
      </div>
    );
  }
  if (action.kind === "send_template") {
    const tpl = templates.find((t) => t.id === action.templateId);
    return (
      <div className="rounded-md bg-violet-50 px-3 py-2 text-sm text-violet-900">
        <p className="text-[10px] font-semibold uppercase tracking-wide">Send template</p>
        <p className="mt-1 font-mono">{tpl?.name ?? "—"}</p>
      </div>
    );
  }
  if (action.kind === "assign_to") {
    const u = users.find((x) => x.id === action.userId);
    return (
      <div className="flex items-center gap-2 rounded-md bg-sky-50 px-3 py-2 text-sm text-sky-900">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-700">
          Assign to
        </p>
        {u && <Avatar name={u.name} src={u.avatar} size="xs" />}
        <p>{u?.name ?? "Unknown"}</p>
      </div>
    );
  }
  if (action.kind === "add_label") {
    const l = labels.find((x) => x.id === action.labelId);
    return (
      <div className="flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
        <TagIcon className="h-3 w-3" />
        <p className="text-[10px] font-semibold uppercase tracking-wide">Add label</p>
        <p>{l?.name ?? "—"}</p>
      </div>
    );
  }
  return null;
}

function AutomationEditor({
  automation,
  onSave,
  onClose,
}: {
  automation: Automation | null;
  onSave: (a: Partial<Automation> & { name: string }) => void;
  onClose: () => void;
}) {
  const templates = useStore((s) => s.templates);
  const users = useStore((s) => s.users);
  const labels = useStore((s) => s.labels);
  const [name, setName] = useState(automation?.name ?? "");
  const [trigger, setTrigger] = useState<AutomationTrigger>(
    automation?.trigger ?? "new_message"
  );
  const [keyword, setKeyword] = useState(automation?.keyword ?? "");
  const [actionKind, setActionKind] = useState<AutomationAction["kind"]>(
    automation?.action.kind ?? "auto_reply"
  );
  const [autoReply, setAutoReply] = useState(
    automation?.action.kind === "auto_reply" ? automation.action.text : ""
  );
  const [templateId, setTemplateId] = useState(
    automation?.action.kind === "send_template" ? automation.action.templateId : templates[0]?.id ?? ""
  );
  const [userId, setUserId] = useState(
    automation?.action.kind === "assign_to" ? automation.action.userId : users[0]?.id ?? ""
  );
  const [labelId, setLabelId] = useState(
    automation?.action.kind === "add_label" ? automation.action.labelId : labels[0]?.id ?? ""
  );

  const buildAction = (): AutomationAction => {
    if (actionKind === "auto_reply") return { kind: "auto_reply", text: autoReply };
    if (actionKind === "send_template") return { kind: "send_template", templateId };
    if (actionKind === "assign_to") return { kind: "assign_to", userId };
    return { kind: "add_label", labelId };
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={automation ? "Edit automation" : "New automation"}
      size="lg"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={!name.trim()}
            onClick={() =>
              onSave({
                id: automation?.id,
                name: name.trim(),
                trigger,
                keyword: trigger === "keyword" ? keyword : undefined,
                action: buildAction(),
                enabled: automation?.enabled ?? true,
              })
            }
          >
            {automation ? "Save changes" : "Create automation"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="label">Automation name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input mt-1"
            placeholder="e.g. Route billing keywords"
            autoFocus
          />
        </div>
        <div>
          <label className="label">When (trigger)</label>
          <div className="mt-1 grid grid-cols-2 gap-2 md:grid-cols-3">
            {(Object.keys(triggerInfo) as AutomationTrigger[]).map((t) => {
              const Info = triggerInfo[t];
              const Icon = Info.icon;
              return (
                <button
                  key={t}
                  onClick={() => setTrigger(t)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition",
                    trigger === t
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-ink-200 hover:bg-ink-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {Info.label}
                </button>
              );
            })}
          </div>
          {trigger === "keyword" && (
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="invoice, refund, billing"
              className="input mt-2 font-mono"
            />
          )}
        </div>
        <div>
          <label className="label">Then (action)</label>
          <div className="mt-1 grid grid-cols-2 gap-2 md:grid-cols-4">
            {(["auto_reply", "send_template", "assign_to", "add_label"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setActionKind(k)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left text-sm transition",
                  actionKind === k
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-ink-200 hover:bg-ink-50"
                )}
              >
                {k.replace("_", " ")}
              </button>
            ))}
          </div>
          <div className="mt-3">
            {actionKind === "auto_reply" && (
              <textarea
                value={autoReply}
                onChange={(e) => setAutoReply(e.target.value)}
                className="input"
                rows={4}
                placeholder="The text reply to send automatically…"
              />
            )}
            {actionKind === "send_template" && (
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="input"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            )}
            {actionKind === "assign_to" && (
              <select
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="input"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            )}
            {actionKind === "add_label" && (
              <select
                value={labelId}
                onChange={(e) => setLabelId(e.target.value)}
                className="input"
              >
                {labels.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

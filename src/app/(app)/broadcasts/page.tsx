"use client";

import { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Megaphone, Play, Plus, Send, Trash2, XCircle } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { LabelBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/lib/store";
import { toast } from "@/components/ui/toast";
import type { Broadcast } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";

const statusStyles = {
  draft: "bg-ink-100 text-ink-700",
  scheduled: "bg-sky-50 text-sky-700",
  sending: "bg-amber-50 text-amber-700",
  sent: "bg-emerald-50 text-emerald-700",
  failed: "bg-rose-50 text-rose-700",
} satisfies Record<Broadcast["status"], string>;

export default function BroadcastsPage() {
  const broadcasts = useStore((s) => s.broadcasts);
  const templates = useStore((s) => s.templates);
  const labels = useStore((s) => s.labels);
  const contacts = useStore((s) => s.contacts);
  const upsertBroadcast = useStore((s) => s.upsertBroadcast);
  const deleteBroadcast = useStore((s) => s.deleteBroadcast);
  const sendBroadcastNow = useStore((s) => s.sendBroadcastNow);

  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<Broadcast | null>(null);

  const sorted = useMemo(
    () => [...broadcasts].sort((a, b) => b.createdAt - a.createdAt),
    [broadcasts]
  );

  return (
    <>
      <Topbar
        title="Broadcasts"
        subtitle="Send templates to audience segments at scale"
        actions={
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" /> New broadcast
          </button>
        }
      />
      <div className="flex-1 overflow-auto p-6">
        {sorted.length === 0 ? (
          <EmptyState
            icon={<Megaphone className="h-5 w-5" />}
            title="No broadcasts yet"
            body="Send your first WhatsApp broadcast to a labeled audience segment."
            action={
              <button onClick={() => setShowCreate(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> New broadcast
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {sorted.map((b) => {
              const tpl = templates.find((t) => t.id === b.templateId);
              const audienceLabels = b.audienceLabelIds
                .map((id) => labels.find((l) => l.id === id))
                .filter(Boolean);
              const deliveredPct = b.stats.sent
                ? Math.round((b.stats.delivered / b.stats.sent) * 100)
                : 0;
              const readPct = b.stats.delivered
                ? Math.round((b.stats.read / b.stats.delivered) * 100)
                : 0;
              const replyPct = b.stats.read
                ? Math.round((b.stats.replied / b.stats.read) * 100)
                : 0;
              return (
                <div key={b.id} className="card">
                  <div className="border-b border-ink-100 px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-ink-900">{b.name}</h3>
                        <p className="mt-0.5 text-xs text-ink-500">
                          Template: <span className="font-mono">{tpl?.name ?? "—"}</span>
                        </p>
                      </div>
                      <span className={cn("badge", statusStyles[b.status])}>
                        {b.status === "sent" && <CheckCircle2 className="h-3 w-3" />}
                        {b.status === "scheduled" && <CalendarClock className="h-3 w-3" />}
                        {b.status === "failed" && <XCircle className="h-3 w-3" />}
                        {b.status}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {audienceLabels.map(
                        (l) => l && <LabelBadge key={l.id} name={l.name} color={l.color} />
                      )}
                      {audienceLabels.length === 0 && (
                        <span className="chip">All contacts</span>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-3 px-4 py-3">
                    <Stat label="Audience" value={b.stats.audience} />
                    <Stat label="Delivered" value={b.stats.delivered} suffix={`${deliveredPct}%`} />
                    <Stat label="Read" value={b.stats.read} suffix={`${readPct}%`} />
                    <Stat label="Replied" value={b.stats.replied} suffix={`${replyPct}%`} />
                  </div>
                  {b.status === "sending" && (
                    <div className="px-4 pb-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
                        <div
                          className="h-full bg-brand-500 transition-all"
                          style={{
                            width: `${b.stats.audience ? (b.stats.sent / b.stats.audience) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-2 border-t border-ink-100 px-4 py-2 text-xs text-ink-500">
                    <span>
                      {b.sentAt
                        ? `Sent ${formatRelativeTime(b.sentAt)} ago`
                        : b.scheduledAt
                          ? `Scheduled in ${formatRelativeTime(b.scheduledAt)}`
                          : `Created ${formatRelativeTime(b.createdAt)} ago`}
                    </span>
                    <div className="ml-auto flex items-center gap-1">
                      {(b.status === "draft" || b.status === "scheduled") && (
                        <button
                          onClick={() => {
                            sendBroadcastNow(b.id);
                            toast({
                              title: "Broadcast sending",
                              description: `${b.name} is being delivered to ${b.stats.audience} contacts.`,
                              variant: "success",
                            });
                          }}
                          className="btn-primary py-1.5"
                        >
                          <Send className="h-3.5 w-3.5" /> Send now
                        </button>
                      )}
                      {b.status === "draft" && (
                        <button
                          onClick={() => setEditing(b)}
                          className="btn-secondary py-1.5"
                        >
                          <Play className="h-3.5 w-3.5" /> Edit
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (confirm(`Delete broadcast "${b.name}"?`)) deleteBroadcast(b.id);
                        }}
                        className="btn-ghost h-7 w-7 p-0 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {(showCreate || editing) && (
        <BroadcastEditor
          broadcast={editing}
          onClose={() => {
            setShowCreate(false);
            setEditing(null);
          }}
          onSave={(b) => {
            const saved = upsertBroadcast(b);
            setShowCreate(false);
            setEditing(null);
            if (b.status === "sending") sendBroadcastNow(saved.id);
          }}
        />
      )}
    </>
  );
}

function Stat({ label, value, suffix }: { label: string; value: number; suffix?: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wide text-ink-400">{label}</p>
      <p className="mt-0.5 text-lg font-semibold text-ink-900">
        {value.toLocaleString()}
        {suffix && <span className="ml-1 text-xs font-normal text-ink-500">{suffix}</span>}
      </p>
    </div>
  );
}

function BroadcastEditor({
  broadcast,
  onSave,
  onClose,
}: {
  broadcast: Broadcast | null;
  onSave: (b: Partial<Broadcast> & { name: string; templateId: string }) => void;
  onClose: () => void;
}) {
  const templates = useStore((s) => s.templates).filter((t) => t.status === "approved");
  const labels = useStore((s) => s.labels);
  const contacts = useStore((s) => s.contacts);

  const [name, setName] = useState(broadcast?.name ?? "");
  const [templateId, setTemplateId] = useState(broadcast?.templateId ?? templates[0]?.id ?? "");
  const [audienceLabelIds, setAudienceLabelIds] = useState<string[]>(
    broadcast?.audienceLabelIds ?? []
  );
  const [schedule, setSchedule] = useState<"now" | "later">(broadcast?.scheduledAt ? "later" : "now");
  const [when, setWhen] = useState<string>(
    broadcast?.scheduledAt
      ? new Date(broadcast.scheduledAt).toISOString().slice(0, 16)
      : ""
  );

  const audience = audienceLabelIds.length
    ? contacts.filter((c) => audienceLabelIds.some((l) => c.labelIds.includes(l))).length
    : contacts.length;

  const selectedTpl = templates.find((t) => t.id === templateId);

  return (
    <Modal
      open
      onClose={onClose}
      title={broadcast ? "Edit broadcast" : "New broadcast"}
      size="lg"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          {schedule === "now" ? (
            <button
              className="btn-primary"
              disabled={!name.trim() || !templateId}
              onClick={() =>
                onSave({
                  id: broadcast?.id,
                  name: name.trim(),
                  templateId,
                  audienceLabelIds,
                  status: "sending",
                  sentAt: Date.now(),
                })
              }
            >
              <Send className="h-4 w-4" /> Send now
            </button>
          ) : (
            <button
              className="btn-primary"
              disabled={!name.trim() || !templateId || !when}
              onClick={() =>
                onSave({
                  id: broadcast?.id,
                  name: name.trim(),
                  templateId,
                  audienceLabelIds,
                  status: "scheduled",
                  scheduledAt: new Date(when).getTime(),
                })
              }
            >
              <CalendarClock className="h-4 w-4" /> Schedule
            </button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="label">Broadcast name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input mt-1"
            placeholder="e.g. Q3 Renewal Outreach"
            autoFocus
          />
        </div>
        <div>
          <label className="label">Template *</label>
          <select
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value)}
            className="input mt-1"
          >
            {templates.length === 0 && <option value="">No approved templates</option>}
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.category})
              </option>
            ))}
          </select>
          {selectedTpl && (
            <div className="mt-2 rounded-lg chat-bg p-3">
              <div className="bubble bubble-in">{selectedTpl.body}</div>
            </div>
          )}
        </div>
        <div>
          <label className="label">Audience</label>
          <p className="mt-0.5 text-[11px] text-ink-500">
            Send to contacts with any of these labels. Empty = all contacts.
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {labels.map((l) => {
              const on = audienceLabelIds.includes(l.id);
              return (
                <button
                  key={l.id}
                  onClick={() =>
                    setAudienceLabelIds(
                      on
                        ? audienceLabelIds.filter((x) => x !== l.id)
                        : [...audienceLabelIds, l.id]
                    )
                  }
                  className={cn("cursor-pointer transition", on ? "" : "opacity-50")}
                >
                  <LabelBadge name={l.name} color={l.color} />
                </button>
              );
            })}
          </div>
          <p className="mt-2 rounded-md bg-brand-50 px-3 py-2 text-xs text-brand-800">
            🎯 This broadcast will be sent to <strong>{audience}</strong> contact
            {audience === 1 ? "" : "s"}.
          </p>
        </div>
        <div>
          <label className="label">Schedule</label>
          <div className="mt-1 flex gap-2">
            <button
              onClick={() => setSchedule("now")}
              className={cn(
                "flex-1 rounded-lg border px-3 py-2 text-left text-sm transition",
                schedule === "now"
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-ink-200 hover:bg-ink-50"
              )}
            >
              <p className="font-medium">Send immediately</p>
              <p className="text-xs text-ink-500">Start delivery right after creation.</p>
            </button>
            <button
              onClick={() => setSchedule("later")}
              className={cn(
                "flex-1 rounded-lg border px-3 py-2 text-left text-sm transition",
                schedule === "later"
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-ink-200 hover:bg-ink-50"
              )}
            >
              <p className="font-medium">Schedule for later</p>
              <p className="text-xs text-ink-500">Pick a date and time.</p>
            </button>
          </div>
          {schedule === "later" && (
            <input
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              className="input mt-2"
            />
          )}
        </div>
      </div>
    </Modal>
  );
}

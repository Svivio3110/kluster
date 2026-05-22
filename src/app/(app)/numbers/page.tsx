"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Phone,
  Plus,
  PowerOff,
  RefreshCw,
  Smartphone,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { Modal } from "@/components/ui/modal";
import { QrCode } from "@/components/auth/qr-code";
import { toast } from "@/components/ui/toast";
import { useStore } from "@/lib/store";
import { randomToken } from "@/lib/qr";
import { cn, formatPhone, formatRelativeTime, labelColor } from "@/lib/utils";
import type { WhatsappNumber } from "@/lib/types";

const COLOR_OPTIONS = ["emerald", "sky", "amber", "rose", "violet", "teal", "fuchsia", "slate"];

export default function NumbersPage() {
  const numbers = useStore((s) => s.numbers);
  const chats = useStore((s) => s.chats);
  const connectNumber = useStore((s) => s.connectNumber);
  const disconnectNumber = useStore((s) => s.disconnectNumber);
  const removeNumber = useStore((s) => s.removeNumber);

  const [showConnect, setShowConnect] = useState(false);

  return (
    <>
      <Topbar
        title="Numbers"
        subtitle={`${numbers.filter((n) => n.status === "connected").length} connected · ${numbers.length} total`}
        actions={
          <button onClick={() => setShowConnect(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Connect number
          </button>
        }
      />
      <div className="flex-1 overflow-auto p-6">
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            icon={<Wifi className="h-4 w-4" />}
            label="Connected"
            value={numbers.filter((n) => n.status === "connected").length}
            tone="emerald"
          />
          <StatCard
            icon={<WifiOff className="h-4 w-4" />}
            label="Disconnected"
            value={numbers.filter((n) => n.status === "disconnected").length}
            tone="slate"
          />
          <StatCard
            icon={<MessageCircle className="h-4 w-4" />}
            label="Active chats"
            value={chats.length}
            tone="sky"
          />
          <StatCard
            icon={<AlertTriangle className="h-4 w-4" />}
            label="Need attention"
            value={numbers.filter((n) => n.qualityRating === "low").length}
            tone="amber"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {numbers.map((n) => {
            const chatCount = chats.filter((c) => c.numberId === n.id).length;
            const unread = chats
              .filter((c) => c.numberId === n.id)
              .reduce((acc, c) => acc + c.unread, 0);
            const c = labelColor(n.color);
            return (
              <div key={n.id} className="card overflow-hidden">
                <div
                  className={cn(
                    "flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-ink-800",
                    c.bg
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg text-white", c.dot)}>
                      <MessageCircle className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900 dark:text-white">{n.label}</p>
                      <p className="text-xs text-ink-500 dark:text-ink-400">{n.displayName}</p>
                    </div>
                  </div>
                  <StatusPill status={n.status} />
                </div>
                <div className="space-y-2 px-4 py-3 text-sm">
                  <Row icon={<Phone className="h-3.5 w-3.5" />} label="Phone" value={formatPhone(n.phone)} mono />
                  <Row
                    icon={<MessageCircle className="h-3.5 w-3.5" />}
                    label="Active chats"
                    value={`${chatCount}${unread ? ` · ${unread} unread` : ""}`}
                  />
                  <Row
                    icon={<RefreshCw className="h-3.5 w-3.5" />}
                    label="Quality"
                    value={n.qualityRating ?? "—"}
                    valueClass={
                      n.qualityRating === "high"
                        ? "text-emerald-600"
                        : n.qualityRating === "medium"
                          ? "text-amber-600"
                          : "text-rose-600"
                    }
                  />
                  {n.connectedAt && (
                    <Row
                      icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      label="Connected"
                      value={`${formatRelativeTime(n.connectedAt)} ago`}
                    />
                  )}
                </div>
                <div className="flex items-center gap-1 border-t border-ink-100 px-3 py-2 dark:border-ink-800">
                  {n.status === "connected" ? (
                    <button
                      onClick={() => {
                        disconnectNumber(n.id);
                        toast({ title: "Number disconnected", description: n.label, variant: "warning" });
                      }}
                      className="btn-secondary flex-1 py-1.5"
                    >
                      <PowerOff className="h-3.5 w-3.5" /> Disconnect
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowConnect(true)}
                      className="btn-primary flex-1 py-1.5"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Reconnect
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (confirm(`Remove ${n.label} permanently?`)) {
                        removeNumber(n.id);
                        toast({ title: "Number removed", description: n.label });
                      }
                    }}
                    className="btn-ghost h-8 w-8 p-0 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          <button
            onClick={() => setShowConnect(true)}
            className="card flex flex-col items-center justify-center gap-2 border-2 border-dashed border-ink-200 bg-white/50 px-6 py-12 text-ink-500 transition hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-700 dark:border-ink-700 dark:bg-ink-900/40 dark:hover:border-brand-700 dark:hover:bg-brand-900/30"
          >
            <div className="rounded-full bg-brand-100 p-3 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400">
              <Plus className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium">Connect a new number</p>
            <p className="text-xs text-ink-400">Pair via QR · takes 30 seconds</p>
          </button>
        </div>
      </div>
      {showConnect && (
        <ConnectModal onClose={() => setShowConnect(false)} onConnect={connectNumber} />
      )}
    </>
  );
}

type Stage = "scanning" | "paired" | "linking" | "connected" | "details";

function ConnectModal({
  onClose,
  onConnect,
}: {
  onClose: () => void;
  onConnect: (n: Partial<WhatsappNumber> & { label: string; phone: string }) => WhatsappNumber;
}) {
  const [token, setToken] = useState(randomToken());
  const [stage, setStage] = useState<Stage>("scanning");
  const [tick, setTick] = useState(60);
  const [label, setLabel] = useState("");
  const [phone, setPhone] = useState("+91");
  const [color, setColor] = useState("emerald");
  const [displayName, setDisplayName] = useState("");

  // Rotate QR token
  useEffect(() => {
    if (stage !== "scanning") return;
    const id = setInterval(() => {
      setTick((t) => {
        if (t <= 1) {
          setToken(randomToken());
          return 60;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  const simulateScan = () => {
    setStage("paired");
    setTimeout(() => setStage("linking"), 800);
    setTimeout(() => setStage("details"), 2000);
  };

  const handleSave = () => {
    if (!label.trim() || !phone.trim()) return;
    onConnect({
      label: label.trim(),
      phone: phone.trim(),
      displayName: displayName.trim() || label.trim(),
      color,
      status: "connected",
      qualityRating: "high",
      wabaId: `100${Math.floor(Math.random() * 1e12)}`,
      phoneNumberId: `900${Math.floor(Math.random() * 1e12)}`,
    });
    toast({
      title: "Number connected ✓",
      description: `${label} is now receiving messages.`,
      variant: "success",
    });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Connect a WhatsApp number"
      size="lg"
      footer={
        stage === "details" ? (
          <>
            <button className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn-primary"
              disabled={!label.trim() || !phone.trim()}
              onClick={handleSave}
            >
              <CheckCircle2 className="h-4 w-4" /> Finish connecting
            </button>
          </>
        ) : (
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
        )
      }
    >
      {stage !== "details" ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[260px_1fr]">
          <div className="flex flex-col items-center">
            <div className="relative rounded-2xl border border-ink-200 bg-white p-3 shadow-sm dark:border-ink-700 dark:bg-ink-800">
              <QrCode text={`KLUSTER-${token}`} size={224} fg="#0f573e" />
              {stage !== "scanning" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white/95 backdrop-blur-sm dark:bg-ink-800/95">
                  {stage === "paired" && (
                    <>
                      <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
                      <p className="mt-2 text-sm font-medium">Phone paired…</p>
                    </>
                  )}
                  {stage === "linking" && (
                    <>
                      <Smartphone className="h-7 w-7 animate-pulse text-brand-600" />
                      <p className="mt-2 text-sm font-medium">Syncing chats…</p>
                    </>
                  )}
                </div>
              )}
            </div>
            {stage === "scanning" && (
              <div className="mt-3 flex items-center gap-2 text-xs text-ink-500">
                <RefreshCw className="h-3 w-3" /> Refreshes in {tick}s
              </div>
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink-900 dark:text-white">
              Scan this code with your phone
            </h3>
            <ol className="mt-3 space-y-3 text-sm text-ink-700 dark:text-ink-300">
              <Step n={1}>
                Open <strong>WhatsApp Business</strong> on the phone you want to connect.
              </Step>
              <Step n={2}>
                Tap <Kbd>⋮</Kbd> (Android) or <Kbd>Settings</Kbd> (iPhone) →{" "}
                <strong>Linked devices</strong>.
              </Step>
              <Step n={3}>
                Tap <strong>Link a device</strong> and aim the camera at this QR code.
              </Step>
            </ol>
            <div className="mt-5 rounded-lg border border-dashed border-brand-300 bg-brand-50 p-3 dark:border-brand-700 dark:bg-brand-900/30">
              <p className="text-xs font-semibold text-brand-800 dark:text-brand-200">
                Demo mode
              </p>
              <p className="mt-0.5 text-xs text-brand-700 dark:text-brand-300">
                Click below to simulate a successful WhatsApp scan and finish wiring up the
                number.
              </p>
              <button
                onClick={simulateScan}
                disabled={stage !== "scanning"}
                className="btn-primary mt-3 w-full"
              >
                {stage === "scanning" ? (
                  <>
                    <Smartphone className="h-4 w-4" /> Simulate scan
                  </>
                ) : (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Connecting…
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200">
            <CheckCircle2 className="h-5 w-5" />
            <div>
              <p className="font-semibold">Paired successfully</p>
              <p className="text-xs">
                Now add a label and phone so your team can identify this line.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label">Label *</label>
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Sales, Support, India team…"
                className="input mt-1"
                autoFocus
              />
            </div>
            <div>
              <label className="label">Phone number *</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input mt-1 font-mono"
              />
            </div>
            <div>
              <label className="label">Display name (optional)</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={label || "Will use the label"}
                className="input mt-1"
              />
            </div>
            <div className="col-span-2">
              <label className="label">Color</label>
              <div className="mt-1 flex flex-wrap gap-2">
                {COLOR_OPTIONS.map((c) => {
                  const lc = labelColor(c);
                  const on = color === c;
                  return (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={cn(
                        "h-9 w-9 rounded-full border-2 transition",
                        lc.dot,
                        on ? "border-ink-900 ring-2 ring-brand-200 dark:border-white" : "border-transparent"
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

function Row({
  icon,
  label,
  value,
  mono,
  valueClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="inline-flex items-center gap-1.5 text-ink-500 dark:text-ink-400">
        {icon} {label}
      </span>
      <span
        className={cn(
          "font-medium capitalize text-ink-800 dark:text-ink-200",
          mono && "font-mono",
          valueClass
        )}
      >
        {value}
      </span>
    </div>
  );
}

function StatusPill({ status }: { status: WhatsappNumber["status"] }) {
  const map = {
    connected: { bg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300", label: "Connected" },
    connecting: { bg: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300", label: "Connecting" },
    disconnected: { bg: "bg-ink-200 text-ink-700 dark:bg-ink-700 dark:text-ink-300", label: "Disconnected" },
    expired: { bg: "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300", label: "Session expired" },
  } as const;
  const m = map[status];
  return <span className={cn("badge", m.bg)}>{m.label}</span>;
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: string;
}) {
  const c = labelColor(tone);
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-500 dark:text-ink-400">{label}</p>
        <span className={cn("rounded-md p-1.5", c.bg, c.text)}>{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold text-ink-900 dark:text-white">{value}</p>
    </div>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800 dark:bg-brand-900/40 dark:text-brand-300">
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 items-center rounded border border-ink-200 bg-ink-50 px-1.5 text-[10px] font-mono text-ink-700 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300">
      {children}
    </kbd>
  );
}

"use client";

import { useState } from "react";
import { AlertTriangle, Globe, MessageSquare, RotateCcw, ShieldCheck, Webhook } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Tab = "workspace" | "whatsapp" | "webhooks" | "security" | "danger";

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("workspace");
  const resetToSeed = useStore((s) => s.resetToSeed);

  const tabs: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "workspace", label: "Workspace", icon: Globe },
    { key: "whatsapp", label: "WhatsApp", icon: MessageSquare },
    { key: "webhooks", label: "Webhooks", icon: Webhook },
    { key: "security", label: "Security", icon: ShieldCheck },
    { key: "danger", label: "Danger zone", icon: AlertTriangle },
  ];

  return (
    <>
      <Topbar title="Settings" subtitle="Configure your Kluster workspace" />
      <div className="flex flex-1 overflow-hidden">
        <nav className="w-56 shrink-0 space-y-0.5 border-r border-ink-100 bg-white p-3">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(tab === t.key ? "nav-item-active" : "nav-item")}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </nav>
        <div className="flex-1 overflow-auto p-6">
          {tab === "workspace" && <Workspace />}
          {tab === "whatsapp" && <WhatsAppCard />}
          {tab === "webhooks" && <WebhooksCard />}
          {tab === "security" && <SecurityCard />}
          {tab === "danger" && (
            <Card title="Reset demo data" tone="danger">
              <p className="text-sm text-ink-700">
                Reset all chats, contacts, broadcasts, automations and templates to the
                bundled demo data. Your local edits will be lost.
              </p>
              <button
                onClick={() => {
                  if (confirm("Reset Kluster demo data?")) resetToSeed();
                }}
                className="btn-danger mt-3"
              >
                <RotateCcw className="h-4 w-4" /> Reset demo data
              </button>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

function Workspace() {
  const [name, setName] = useState("Kluster by rviv");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [bizStart, setBizStart] = useState("10:00");
  const [bizEnd, setBizEnd] = useState("19:00");
  return (
    <Card title="Workspace settings">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label">Workspace name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input mt-1" />
        </div>
        <div>
          <label className="label">Timezone</label>
          <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="input mt-1">
            <option>Asia/Kolkata</option>
            <option>America/New_York</option>
            <option>Europe/London</option>
            <option>Asia/Singapore</option>
            <option>UTC</option>
          </select>
        </div>
        <div>
          <label className="label">Business hours</label>
          <div className="mt-1 flex items-center gap-2">
            <input type="time" value={bizStart} onChange={(e) => setBizStart(e.target.value)} className="input" />
            <span className="text-xs text-ink-500">to</span>
            <input type="time" value={bizEnd} onChange={(e) => setBizEnd(e.target.value)} className="input" />
          </div>
        </div>
      </div>
      <button className="btn-primary mt-4">Save changes</button>
    </Card>
  );
}

function WhatsAppCard() {
  return (
    <Card title="WhatsApp Business connection">
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
        ✅ Connected — <span className="font-mono">+91 98765 43210</span> · Verified business
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label="Display name" value="Kluster by rviv" />
        <Field label="WABA ID" value="123456789012345" mono />
        <Field label="Phone Number ID" value="987654321012345" mono />
        <Field label="Quality rating" value="High" />
      </div>
      <p className="mt-4 text-xs text-ink-500">
        Connection runs through Meta Cloud API. Disconnect from your Meta Business Manager to stop messages.
      </p>
    </Card>
  );
}

function WebhooksCard() {
  return (
    <Card title="Webhooks">
      <p className="text-sm text-ink-700">
        Forward incoming messages and status events to your own services.
      </p>
      <div className="mt-3 space-y-2">
        <Field
          label="Webhook URL"
          value="https://api.your-app.com/kluster/events"
          mono
        />
        <Field label="Signing secret" value="••••••••••••••••••••••••" mono />
      </div>
      <div className="mt-4 flex gap-2">
        <button className="btn-primary">Save webhook</button>
        <button className="btn-secondary">Send test event</button>
      </div>
    </Card>
  );
}

function SecurityCard() {
  return (
    <Card title="Security">
      <ul className="space-y-3 text-sm">
        <li className="flex items-center justify-between rounded-lg border border-ink-100 px-3 py-2">
          <div>
            <p className="font-medium">Two-factor authentication</p>
            <p className="text-xs text-ink-500">Add a second factor for all owners and admins.</p>
          </div>
          <button className="btn-primary py-1.5">Enable</button>
        </li>
        <li className="flex items-center justify-between rounded-lg border border-ink-100 px-3 py-2">
          <div>
            <p className="font-medium">Session timeout</p>
            <p className="text-xs text-ink-500">Sign agents out after inactivity.</p>
          </div>
          <select className="input w-32">
            <option>30 minutes</option>
            <option>1 hour</option>
            <option>4 hours</option>
            <option>1 day</option>
          </select>
        </li>
        <li className="flex items-center justify-between rounded-lg border border-ink-100 px-3 py-2">
          <div>
            <p className="font-medium">IP allow-list</p>
            <p className="text-xs text-ink-500">Restrict access to known networks.</p>
          </div>
          <button className="btn-secondary py-1.5">Configure</button>
        </li>
      </ul>
    </Card>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className={cn("mt-1 rounded-md border border-ink-200 bg-ink-50 px-3 py-2 text-sm", mono && "font-mono")}>
        {value}
      </div>
    </div>
  );
}

function Card({
  title,
  children,
  tone,
}: {
  title: string;
  children: React.ReactNode;
  tone?: "danger";
}) {
  return (
    <div
      className={cn(
        "card max-w-3xl p-5",
        tone === "danger" && "border-rose-200 bg-rose-50/30"
      )}
    >
      <h3 className={cn("text-base font-semibold", tone === "danger" ? "text-rose-700" : "text-ink-900")}>
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

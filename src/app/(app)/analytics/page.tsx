"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  MessageCircle,
  PercentDiamond,
  Users,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { Avatar } from "@/components/ui/avatar";
import { useStore } from "@/lib/store";
import type { Chat, Message, User } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function AnalyticsPage() {
  const chats = useStore((s) => s.chats);
  const messages = useStore((s) => s.messages);
  const users = useStore((s) => s.users);

  const data = useMemo(() => buildAnalytics(chats, messages, users), [chats, messages, users]);

  return (
    <>
      <Topbar
        title="Analytics"
        subtitle="Performance of your WhatsApp inbox, broadcasts and team — last 7 days"
        actions={
          <div className="flex items-center gap-2">
            <select className="input w-40">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>This quarter</option>
            </select>
          </div>
        }
      />
      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Kpi
            label="Conversations"
            value={data.totals.conversations}
            delta={+18}
            icon={<MessageCircle className="h-4 w-4" />}
          />
          <Kpi
            label="New contacts"
            value={data.totals.newContacts}
            delta={+9}
            icon={<Users className="h-4 w-4" />}
          />
          <Kpi
            label="Avg response time"
            value={`${data.totals.avgResponse}m`}
            delta={-12}
            inverse
            icon={<Clock className="h-4 w-4" />}
          />
          <Kpi
            label="Resolution rate"
            value={`${data.totals.resolution}%`}
            delta={+4}
            icon={<PercentDiamond className="h-4 w-4" />}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="card xl:col-span-2">
            <div className="border-b border-ink-100 px-4 py-3">
              <h3 className="font-medium text-ink-900">Message volume</h3>
              <p className="text-xs text-ink-500">Incoming vs outgoing per day</p>
            </div>
            <div className="h-64 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.volume} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="g-in" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="g-out" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eef0f3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#6d6e7a" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6d6e7a" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="incoming" stroke="#10b981" fill="url(#g-in)" />
                  <Area type="monotone" dataKey="outgoing" stroke="#0ea5e9" fill="url(#g-out)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="border-b border-ink-100 px-4 py-3">
              <h3 className="font-medium text-ink-900">Status mix</h3>
              <p className="text-xs text-ink-500">Open vs pending vs resolved</p>
            </div>
            <div className="h-64 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.statusMix}
                    dataKey="value"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {data.statusMix.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="card">
            <div className="border-b border-ink-100 px-4 py-3">
              <h3 className="font-medium text-ink-900">Response time by hour</h3>
              <p className="text-xs text-ink-500">Minutes to first reply (Mon–Sun avg)</p>
            </div>
            <div className="h-64 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.responseHours} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#eef0f3" vertical={false} />
                  <XAxis dataKey="hour" tick={{ fontSize: 11, fill: "#6d6e7a" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6d6e7a" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Line type="monotone" dataKey="mins" stroke="#138a5e" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="border-b border-ink-100 px-4 py-3">
              <h3 className="font-medium text-ink-900">Broadcast funnel</h3>
              <p className="text-xs text-ink-500">Across last 30 days of broadcasts</p>
            </div>
            <div className="h-64 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.funnel} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#eef0f3" vertical={false} />
                  <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "#6d6e7a" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#6d6e7a" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {data.funnel.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-6 card">
          <div className="border-b border-ink-100 px-4 py-3">
            <h3 className="font-medium text-ink-900">Agent performance</h3>
            <p className="text-xs text-ink-500">Top performers this week</p>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-2.5">Agent</th>
                <th className="px-4 py-2.5">Chats</th>
                <th className="px-4 py-2.5">Replies</th>
                <th className="px-4 py-2.5">Avg response</th>
                <th className="px-4 py-2.5">Resolution</th>
              </tr>
            </thead>
            <tbody>
              {data.agentRows.map((row: (typeof data.agentRows)[number]) => (
                <tr key={row.id} className="border-t border-ink-100">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <Avatar name={row.name} src={row.avatar} size="sm" status={row.status} />
                      <div>
                        <p className="font-medium text-ink-900">{row.name}</p>
                        <p className="text-xs text-ink-500">{row.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-ink-700">{row.chats}</td>
                  <td className="px-4 py-2.5 text-ink-700">{row.replies}</td>
                  <td className="px-4 py-2.5 text-ink-700">{row.avgResp}m</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 rounded-full bg-ink-100">
                        <div
                          className="h-full rounded-full bg-brand-500"
                          style={{ width: `${row.resolution}%` }}
                        />
                      </div>
                      <span className="text-xs text-ink-700">{row.resolution}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function Kpi({
  label,
  value,
  delta,
  icon,
  inverse,
}: {
  label: string;
  value: string | number;
  delta: number;
  icon: React.ReactNode;
  inverse?: boolean;
}) {
  const positive = inverse ? delta < 0 : delta > 0;
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-500">{label}</p>
        <span className="rounded-md bg-brand-50 p-1.5 text-brand-700">{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold text-ink-900">{value}</p>
      <p className={cn("mt-1 inline-flex items-center gap-1 text-xs", positive ? "text-emerald-600" : "text-rose-600")}>
        {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
        {Math.abs(delta)}% vs prev period
      </p>
    </div>
  );
}

function buildAnalytics(chats: Chat[], messages: Message[], users: User[]) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const volume = days.map((d, i) => ({
    day: d,
    incoming: 80 + Math.round(50 * Math.sin(i + 1)) + i * 12,
    outgoing: 60 + Math.round(40 * Math.cos(i + 1)) + i * 10,
  }));

  const statusMix = [
    { name: "Open", value: chats.filter((c) => c.status === "open").length, color: "#10b981" },
    { name: "Pending", value: chats.filter((c) => c.status === "pending").length, color: "#f59e0b" },
    { name: "Resolved", value: chats.filter((c) => c.status === "resolved").length, color: "#9ca3af" },
  ];

  const responseHours = Array.from({ length: 12 }, (_, i) => ({
    hour: `${i * 2}:00`,
    mins: Math.round(3 + 6 * Math.abs(Math.sin(i * 0.7))),
  }));

  const funnel = [
    { stage: "Sent", count: 568, color: "#0ea5e9" },
    { stage: "Delivered", count: 553, color: "#10b981" },
    { stage: "Read", count: 405, color: "#8b5cf6" },
    { stage: "Replied", count: 86, color: "#f59e0b" },
  ];

  const agentRows = users.slice(0, 4).map((u, i) => ({
    id: u.id,
    name: u.name,
    role: u.role,
    avatar: u.avatar,
    status: u.status,
    chats: 38 - i * 6,
    replies: 124 - i * 18,
    avgResp: 3 + i,
    resolution: 92 - i * 7,
  }));

  return {
    totals: {
      conversations: chats.length * 27 + 412,
      newContacts: 184,
      avgResponse: 4.2,
      resolution: 87,
    },
    volume,
    statusMix,
    responseHours,
    funnel,
    agentRows,
  };
}

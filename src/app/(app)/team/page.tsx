"use client";

import { useState } from "react";
import { Crown, Plus, Shield, Trash2, UserPlus, UserRound } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { Avatar } from "@/components/ui/avatar";
import { Modal } from "@/components/ui/modal";
import { useStore } from "@/lib/store";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

const roleIcons = {
  owner: Crown,
  admin: Shield,
  agent: UserRound,
};

const roleStyles = {
  owner: "bg-amber-50 text-amber-700",
  admin: "bg-violet-50 text-violet-700",
  agent: "bg-sky-50 text-sky-700",
};

export default function TeamPage() {
  const users = useStore((s) => s.users);
  const upsertUser = useStore((s) => s.upsertUser);
  const deleteUser = useStore((s) => s.deleteUser);
  const currentUser = useStore((s) => s.currentUser);
  const [showInvite, setShowInvite] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);

  return (
    <>
      <Topbar
        title="Team"
        subtitle={`${users.length} teammates`}
        actions={
          <button onClick={() => setShowInvite(true)} className="btn-primary">
            <UserPlus className="h-4 w-4" /> Invite member
          </button>
        }
      />
      <div className="flex-1 overflow-auto p-6">
        <div className="card">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const RoleIcon = roleIcons[u.role];
                return (
                  <tr key={u.id} className="border-t border-ink-100">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} src={u.avatar} size="sm" status={u.status} />
                        <div>
                          <p className="font-medium text-ink-900">
                            {u.name}
                            {u.id === currentUser?.id && (
                              <span className="ml-2 chip text-[10px]">You</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-ink-700">{u.email}</td>
                    <td className="px-4 py-2.5">
                      <span className={cn("badge capitalize", roleStyles[u.role])}>
                        <RoleIcon className="h-3 w-3" /> {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 capitalize text-ink-700">{u.status}</td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => setEditing(u)}
                          className="btn-secondary py-1.5"
                        >
                          Edit
                        </button>
                        {u.role !== "owner" && (
                          <button
                            onClick={() => {
                              if (confirm(`Remove ${u.name}?`)) deleteUser(u.id);
                            }}
                            className="btn-ghost h-8 w-8 p-0 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {(showInvite || editing) && (
        <UserEditor
          user={editing}
          onClose={() => {
            setShowInvite(false);
            setEditing(null);
          }}
          onSave={(u) => {
            upsertUser(u);
            setShowInvite(false);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function UserEditor({
  user,
  onSave,
  onClose,
}: {
  user: User | null;
  onSave: (u: Partial<User> & { name: string; email: string }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [role, setRole] = useState<User["role"]>(user?.role ?? "agent");
  return (
    <Modal
      open
      onClose={onClose}
      title={user ? "Edit member" : "Invite teammate"}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={!name.trim() || !email.trim()}
            onClick={() =>
              onSave({
                id: user?.id,
                name: name.trim(),
                email: email.trim(),
                role,
                status: user?.status ?? "offline",
              })
            }
          >
            {user ? "Save changes" : "Send invite"}
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <div>
          <label className="label">Name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input mt-1"
            autoFocus
          />
        </div>
        <div>
          <label className="label">Email *</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input mt-1"
          />
        </div>
        <div>
          <label className="label">Role</label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {(["owner", "admin", "agent"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm capitalize transition",
                  role === r
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-ink-200 hover:bg-ink-50"
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

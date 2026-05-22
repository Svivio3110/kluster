"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Automation,
  Broadcast,
  Chat,
  Contact,
  CurrentUser,
  Label,
  Message,
  Template,
  User,
  WhatsappNumber,
} from "./types";
import {
  seedAutomations,
  seedBroadcasts,
  seedChats,
  seedContacts,
  seedLabels,
  seedMessages,
  seedNumbers,
  seedTemplates,
  seedUsers,
} from "./seed";
import { uid } from "./utils";

type State = {
  hydrated: boolean;
  currentUser: CurrentUser | null;
  users: User[];
  labels: Label[];
  numbers: WhatsappNumber[];
  activeNumberId: string | null; // null = "All numbers"
  contacts: Contact[];
  chats: Chat[];
  messages: Message[];
  templates: Template[];
  broadcasts: Broadcast[];
  automations: Automation[];
  activeChatId: string | null;
};

type Actions = {
  hydrate: () => void;
  signIn: (email: string) => void;
  signOut: () => void;

  setActiveNumber: (id: string | null) => void;
  connectNumber: (n: Partial<WhatsappNumber> & { label: string; phone: string }) => WhatsappNumber;
  disconnectNumber: (id: string) => void;
  removeNumber: (id: string) => void;

  setActiveChat: (id: string | null) => void;
  markChatRead: (id: string) => void;
  sendMessage: (chatId: string, text: string, isInternalNote?: boolean) => void;
  setChatStatus: (chatId: string, status: Chat["status"]) => void;
  assignChat: (chatId: string, assigneeId: string | undefined) => void;
  toggleChatLabel: (chatId: string, labelId: string) => void;
  togglePinned: (chatId: string) => void;

  upsertContact: (c: Partial<Contact> & { id?: string; name: string; phone: string }) => Contact;
  deleteContact: (id: string) => void;
  toggleContactLabel: (id: string, labelId: string) => void;

  upsertTemplate: (t: Partial<Template> & { name: string; body: string }) => Template;
  deleteTemplate: (id: string) => void;

  upsertBroadcast: (b: Partial<Broadcast> & { name: string; templateId: string }) => Broadcast;
  deleteBroadcast: (id: string) => void;
  sendBroadcastNow: (id: string) => void;

  upsertAutomation: (a: Partial<Automation> & { name: string }) => Automation;
  toggleAutomation: (id: string) => void;
  deleteAutomation: (id: string) => void;

  upsertLabel: (l: Partial<Label> & { name: string }) => Label;
  deleteLabel: (id: string) => void;

  upsertUser: (u: Partial<User> & { name: string; email: string }) => User;
  deleteUser: (id: string) => void;

  resetToSeed: () => void;
};

export type Store = State & Actions;

const initialState: State = {
  hydrated: false,
  currentUser: null,
  users: seedUsers,
  labels: seedLabels,
  numbers: seedNumbers,
  activeNumberId: null,
  contacts: seedContacts,
  chats: seedChats,
  messages: seedMessages,
  templates: seedTemplates,
  broadcasts: seedBroadcasts,
  automations: seedAutomations,
  activeChatId: null,
};

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...initialState,

      hydrate: () => set({ hydrated: true }),

      signIn: (email: string) => {
        const existing = get().users.find((u) => u.email === email);
        const user = existing ?? get().users[0];
        set({ currentUser: { ...user, status: "online" } });
      },
      signOut: () => set({ currentUser: null }),

      setActiveNumber: (id) => set({ activeNumberId: id }),
      connectNumber: (n) => {
        const existing = n.id ? get().numbers.find((x) => x.id === n.id) : undefined;
        const next: WhatsappNumber = {
          id: existing?.id ?? uid("n"),
          label: n.label,
          phone: n.phone,
          displayName: n.displayName ?? existing?.displayName ?? n.label,
          color: n.color ?? existing?.color ?? "emerald",
          status: n.status ?? "connected",
          qualityRating: n.qualityRating ?? existing?.qualityRating ?? "high",
          wabaId: n.wabaId ?? existing?.wabaId,
          phoneNumberId: n.phoneNumberId ?? existing?.phoneNumberId,
          connectedAt: existing?.connectedAt ?? Date.now(),
        };
        const numbers = existing
          ? get().numbers.map((x) => (x.id === next.id ? next : x))
          : [...get().numbers, next];
        set({ numbers });
        return next;
      },
      disconnectNumber: (id) => {
        set({
          numbers: get().numbers.map((n) =>
            n.id === id ? { ...n, status: "disconnected" } : n
          ),
        });
      },
      removeNumber: (id) => {
        set({
          numbers: get().numbers.filter((n) => n.id !== id),
          activeNumberId: get().activeNumberId === id ? null : get().activeNumberId,
          // Reassign chats from removed number to first remaining number
          chats: get().chats.map((c) =>
            c.numberId === id
              ? { ...c, numberId: get().numbers.find((n) => n.id !== id)?.id ?? id }
              : c
          ),
        });
      },

      setActiveChat: (id) => {
        set({ activeChatId: id });
        if (id) get().markChatRead(id);
      },
      markChatRead: (id) => {
        set({
          chats: get().chats.map((c) => (c.id === id ? { ...c, unread: 0 } : c)),
        });
      },
      sendMessage: (chatId, text, isInternalNote) => {
        const current = get().currentUser;
        const msg: Message = {
          id: uid("msg"),
          chatId,
          fromMe: !isInternalNote ? true : true,
          authorId: current?.id ?? "u_owner",
          text,
          status: isInternalNote ? "sent" : "sending",
          createdAt: Date.now(),
          type: isInternalNote ? "note" : "text",
          isInternalNote: !!isInternalNote,
        };
        set({
          messages: [...get().messages, msg],
          chats: get().chats.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  lastMessageAt: msg.createdAt,
                  lastMessagePreview: isInternalNote ? `📝 ${text}` : text,
                }
              : c
          ),
        });
        if (!isInternalNote) {
          // Simulate delivery → read progression
          setTimeout(() => {
            set({
              messages: get().messages.map((m) =>
                m.id === msg.id ? { ...m, status: "sent" } : m
              ),
            });
          }, 400);
          setTimeout(() => {
            set({
              messages: get().messages.map((m) =>
                m.id === msg.id ? { ...m, status: "delivered" } : m
              ),
            });
          }, 1100);
          setTimeout(() => {
            set({
              messages: get().messages.map((m) =>
                m.id === msg.id ? { ...m, status: "read" } : m
              ),
            });
          }, 2400);
        }
      },
      setChatStatus: (chatId, status) => {
        set({
          chats: get().chats.map((c) => (c.id === chatId ? { ...c, status } : c)),
        });
      },
      assignChat: (chatId, assigneeId) => {
        set({
          chats: get().chats.map((c) =>
            c.id === chatId ? { ...c, assigneeId } : c
          ),
        });
      },
      toggleChatLabel: (chatId, labelId) => {
        set({
          chats: get().chats.map((c) => {
            if (c.id !== chatId) return c;
            const has = c.labelIds.includes(labelId);
            return {
              ...c,
              labelIds: has ? c.labelIds.filter((l) => l !== labelId) : [...c.labelIds, labelId],
            };
          }),
        });
      },
      togglePinned: (chatId) => {
        set({
          chats: get().chats.map((c) =>
            c.id === chatId ? { ...c, pinned: !c.pinned } : c
          ),
        });
      },

      upsertContact: (c) => {
        const existing = c.id ? get().contacts.find((x) => x.id === c.id) : undefined;
        const next: Contact = {
          id: existing?.id ?? uid("c"),
          name: c.name,
          phone: c.phone,
          email: c.email ?? existing?.email,
          company: c.company ?? existing?.company,
          avatar: c.avatar ?? existing?.avatar,
          labelIds: c.labelIds ?? existing?.labelIds ?? [],
          notes: c.notes ?? existing?.notes,
          attributes: c.attributes ?? existing?.attributes,
          createdAt: existing?.createdAt ?? Date.now(),
          lastSeen: existing?.lastSeen,
        };
        const contacts = existing
          ? get().contacts.map((x) => (x.id === next.id ? next : x))
          : [next, ...get().contacts];
        set({ contacts });
        return next;
      },
      deleteContact: (id) => {
        set({
          contacts: get().contacts.filter((c) => c.id !== id),
          chats: get().chats.filter((ch) => ch.contactId !== id),
          messages: get().messages.filter(
            (m) => !get().chats.some((ch) => ch.contactId === id && ch.id === m.chatId)
          ),
        });
      },
      toggleContactLabel: (id, labelId) => {
        set({
          contacts: get().contacts.map((c) => {
            if (c.id !== id) return c;
            const has = c.labelIds.includes(labelId);
            return {
              ...c,
              labelIds: has ? c.labelIds.filter((l) => l !== labelId) : [...c.labelIds, labelId],
            };
          }),
        });
      },

      upsertTemplate: (t) => {
        const existing = t.id ? get().templates.find((x) => x.id === t.id) : undefined;
        const next: Template = {
          id: existing?.id ?? uid("t"),
          name: t.name,
          body: t.body,
          category: t.category ?? existing?.category ?? "utility",
          language: t.language ?? existing?.language ?? "en",
          variables: t.variables ?? existing?.variables ?? extractVariables(t.body),
          status: t.status ?? existing?.status ?? "pending",
          createdAt: existing?.createdAt ?? Date.now(),
        };
        const templates = existing
          ? get().templates.map((x) => (x.id === next.id ? next : x))
          : [next, ...get().templates];
        set({ templates });
        return next;
      },
      deleteTemplate: (id) =>
        set({ templates: get().templates.filter((t) => t.id !== id) }),

      upsertBroadcast: (b) => {
        const existing = b.id ? get().broadcasts.find((x) => x.id === b.id) : undefined;
        const audienceCount = computeAudience(get().contacts, b.audienceLabelIds ?? existing?.audienceLabelIds ?? []);
        const next: Broadcast = {
          id: existing?.id ?? uid("b"),
          name: b.name,
          templateId: b.templateId,
          audienceLabelIds: b.audienceLabelIds ?? existing?.audienceLabelIds ?? [],
          scheduledAt: b.scheduledAt ?? existing?.scheduledAt,
          sentAt: b.sentAt ?? existing?.sentAt,
          status: b.status ?? existing?.status ?? (b.scheduledAt ? "scheduled" : "draft"),
          stats: b.stats ?? existing?.stats ?? {
            audience: audienceCount,
            sent: 0,
            delivered: 0,
            read: 0,
            replied: 0,
            failed: 0,
          },
          createdAt: existing?.createdAt ?? Date.now(),
        };
        const broadcasts = existing
          ? get().broadcasts.map((x) => (x.id === next.id ? next : x))
          : [next, ...get().broadcasts];
        set({ broadcasts });
        return next;
      },
      deleteBroadcast: (id) =>
        set({ broadcasts: get().broadcasts.filter((b) => b.id !== id) }),
      sendBroadcastNow: (id) => {
        const b = get().broadcasts.find((x) => x.id === id);
        if (!b) return;
        const audience = computeAudience(get().contacts, b.audienceLabelIds);
        // Mark as sending then progress stats
        set({
          broadcasts: get().broadcasts.map((x) =>
            x.id === id
              ? {
                  ...x,
                  status: "sending",
                  sentAt: Date.now(),
                  stats: { ...x.stats, audience, sent: 0, delivered: 0, read: 0, replied: 0, failed: 0 },
                }
              : x
          ),
        });
        const totalSteps = 6;
        let step = 0;
        const tick = () => {
          step += 1;
          const ratio = step / totalSteps;
          set({
            broadcasts: get().broadcasts.map((x) => {
              if (x.id !== id) return x;
              const sent = Math.round(audience * ratio);
              const delivered = Math.round(sent * 0.97);
              const read = Math.round(delivered * 0.72);
              const replied = Math.round(read * 0.18);
              const failed = sent - delivered;
              return {
                ...x,
                status: step === totalSteps ? "sent" : "sending",
                stats: { audience, sent, delivered, read, replied, failed },
              };
            }),
          });
          if (step < totalSteps) setTimeout(tick, 600);
        };
        setTimeout(tick, 400);
      },

      upsertAutomation: (a) => {
        const existing = a.id ? get().automations.find((x) => x.id === a.id) : undefined;
        const next: Automation = {
          id: existing?.id ?? uid("a"),
          name: a.name,
          enabled: a.enabled ?? existing?.enabled ?? true,
          trigger: a.trigger ?? existing?.trigger ?? "new_message",
          keyword: a.keyword ?? existing?.keyword,
          action: a.action ?? existing?.action ?? { kind: "auto_reply", text: "Thanks!" },
          runs: existing?.runs ?? 0,
          createdAt: existing?.createdAt ?? Date.now(),
        };
        const automations = existing
          ? get().automations.map((x) => (x.id === next.id ? next : x))
          : [next, ...get().automations];
        set({ automations });
        return next;
      },
      toggleAutomation: (id) => {
        set({
          automations: get().automations.map((a) =>
            a.id === id ? { ...a, enabled: !a.enabled } : a
          ),
        });
      },
      deleteAutomation: (id) =>
        set({ automations: get().automations.filter((a) => a.id !== id) }),

      upsertLabel: (l) => {
        const existing = l.id ? get().labels.find((x) => x.id === l.id) : undefined;
        const next: Label = {
          id: existing?.id ?? uid("l"),
          name: l.name,
          color: l.color ?? existing?.color ?? "slate",
        };
        const labels = existing
          ? get().labels.map((x) => (x.id === next.id ? next : x))
          : [...get().labels, next];
        set({ labels });
        return next;
      },
      deleteLabel: (id) => {
        set({
          labels: get().labels.filter((l) => l.id !== id),
          contacts: get().contacts.map((c) => ({
            ...c,
            labelIds: c.labelIds.filter((x) => x !== id),
          })),
          chats: get().chats.map((c) => ({
            ...c,
            labelIds: c.labelIds.filter((x) => x !== id),
          })),
        });
      },

      upsertUser: (u) => {
        const existing = u.id ? get().users.find((x) => x.id === u.id) : undefined;
        const next: User = {
          id: existing?.id ?? uid("u"),
          name: u.name,
          email: u.email,
          avatar:
            u.avatar ??
            existing?.avatar ??
            `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=10ab74&color=fff&bold=true`,
          role: u.role ?? existing?.role ?? "agent",
          status: u.status ?? existing?.status ?? "offline",
        };
        const users = existing
          ? get().users.map((x) => (x.id === next.id ? next : x))
          : [...get().users, next];
        set({ users });
        return next;
      },
      deleteUser: (id) => set({ users: get().users.filter((u) => u.id !== id) }),

      resetToSeed: () => set({ ...initialState, hydrated: true, currentUser: get().currentUser }),
    }),
    {
      name: "kluster-store-v2",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : (undefined as any))),
      partialize: (s) => ({
        currentUser: s.currentUser,
        users: s.users,
        labels: s.labels,
        numbers: s.numbers,
        activeNumberId: s.activeNumberId,
        contacts: s.contacts,
        chats: s.chats,
        messages: s.messages,
        templates: s.templates,
        broadcasts: s.broadcasts,
        automations: s.automations,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    }
  )
);

function extractVariables(body: string): string[] {
  const matches = body.match(/\{\{\s*\d+\s*\}\}/g);
  return matches ? Array.from(new Set(matches)) : [];
}

function computeAudience(contacts: Contact[], labelIds: string[]): number {
  if (!labelIds.length) return contacts.length;
  return contacts.filter((c) => labelIds.some((l) => c.labelIds.includes(l))).length;
}

// Server-safe selectors
export function useContact(id: string | undefined) {
  return useStore((s) => (id ? s.contacts.find((c) => c.id === id) : undefined));
}
export function useChat(id: string | undefined) {
  return useStore((s) => (id ? s.chats.find((c) => c.id === id) : undefined));
}
export function useUser(id: string | undefined) {
  return useStore((s) => (id ? s.users.find((u) => u.id === id) : undefined));
}
export function useLabel(id: string | undefined) {
  return useStore((s) => (id ? s.labels.find((l) => l.id === id) : undefined));
}

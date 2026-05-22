export type ID = string;

export type User = {
  id: ID;
  name: string;
  email: string;
  avatar: string;
  role: "owner" | "admin" | "agent";
  status: "online" | "away" | "offline";
};

export type WhatsappNumber = {
  id: ID;
  label: string; // e.g. "Sales", "Support"
  phone: string;
  displayName: string; // WhatsApp business display name
  color: string; // tailwind color token
  status: "connected" | "connecting" | "disconnected" | "expired";
  qualityRating?: "high" | "medium" | "low";
  wabaId?: string;
  phoneNumberId?: string;
  connectedAt?: number;
  unreadCount?: number;
};

export type Label = {
  id: ID;
  name: string;
  color: string; // tailwind color token e.g. "emerald", "rose"
};

export type Contact = {
  id: ID;
  name: string;
  phone: string;
  avatar?: string;
  email?: string;
  company?: string;
  labelIds: ID[];
  notes?: string;
  attributes?: Record<string, string>;
  createdAt: number;
  lastSeen?: number;
};

export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed";

export type Message = {
  id: ID;
  chatId: ID;
  fromMe: boolean;
  authorId?: ID; // for fromMe=true → which agent
  text: string;
  status: MessageStatus;
  createdAt: number;
  type?: "text" | "image" | "doc" | "note";
  // internal notes are not sent to contact
  isInternalNote?: boolean;
  replyToId?: ID;
};

export type Chat = {
  id: ID;
  contactId: ID;
  numberId: ID; // which WhatsApp number received this chat
  assigneeId?: ID;
  status: "open" | "pending" | "resolved";
  unread: number;
  pinned?: boolean;
  labelIds: ID[];
  lastMessageAt: number;
  lastMessagePreview: string;
};

export type Template = {
  id: ID;
  name: string;
  category: "marketing" | "utility" | "authentication";
  language: "en" | "hi" | "es";
  body: string;
  variables: string[]; // e.g. ["{{1}}", "{{2}}"]
  status: "approved" | "pending" | "rejected";
  createdAt: number;
};

export type Broadcast = {
  id: ID;
  name: string;
  templateId: ID;
  audienceLabelIds: ID[];
  scheduledAt?: number;
  sentAt?: number;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
  stats: {
    audience: number;
    sent: number;
    delivered: number;
    read: number;
    replied: number;
    failed: number;
  };
  createdAt: number;
};

export type AutomationTrigger =
  | "new_message"
  | "keyword"
  | "chat_assigned"
  | "chat_resolved"
  | "business_hours_off";

export type AutomationAction =
  | { kind: "auto_reply"; text: string }
  | { kind: "assign_to"; userId: ID }
  | { kind: "add_label"; labelId: ID }
  | { kind: "send_template"; templateId: ID };

export type Automation = {
  id: ID;
  name: string;
  enabled: boolean;
  trigger: AutomationTrigger;
  keyword?: string;
  action: AutomationAction;
  runs: number;
  createdAt: number;
};

export type CurrentUser = User;

import type {
  Automation,
  Broadcast,
  Chat,
  Contact,
  Label,
  Message,
  Template,
  User,
  WhatsappNumber,
} from "./types";

const HOUR = 1000 * 60 * 60;
const MIN = 1000 * 60;
const now = Date.now();

export const seedNumbers: WhatsappNumber[] = [
  {
    id: "n_sales",
    label: "Sales",
    phone: "+919876543210",
    displayName: "Kluster Sales",
    color: "emerald",
    status: "connected",
    qualityRating: "high",
    wabaId: "123456789012345",
    phoneNumberId: "987654321012345",
    connectedAt: now - HOUR * 24 * 90,
  },
  {
    id: "n_support",
    label: "Support",
    phone: "+919876543211",
    displayName: "Kluster Support",
    color: "sky",
    status: "connected",
    qualityRating: "high",
    wabaId: "123456789012346",
    phoneNumberId: "987654321012346",
    connectedAt: now - HOUR * 24 * 60,
  },
  {
    id: "n_billing",
    label: "Billing",
    phone: "+919876543212",
    displayName: "Kluster Billing",
    color: "amber",
    status: "connected",
    qualityRating: "medium",
    wabaId: "123456789012347",
    phoneNumberId: "987654321012347",
    connectedAt: now - HOUR * 24 * 30,
  },
];

export const seedUsers: User[] = [
  {
    id: "u_owner",
    name: "Rviv Singh",
    email: "rviv@kluster.app",
    avatar: "https://ui-avatars.com/api/?name=Rviv+Singh&background=10ab74&color=fff&bold=true",
    role: "owner",
    status: "online",
  },
  {
    id: "u_priya",
    name: "Priya Sharma",
    email: "priya@kluster.app",
    avatar: "https://ui-avatars.com/api/?name=Priya+Sharma&background=8b5cf6&color=fff&bold=true",
    role: "admin",
    status: "online",
  },
  {
    id: "u_arjun",
    name: "Arjun Mehta",
    email: "arjun@kluster.app",
    avatar: "https://ui-avatars.com/api/?name=Arjun+Mehta&background=0ea5e9&color=fff&bold=true",
    role: "agent",
    status: "away",
  },
  {
    id: "u_meena",
    name: "Meena Iyer",
    email: "meena@kluster.app",
    avatar: "https://ui-avatars.com/api/?name=Meena+Iyer&background=f43f5e&color=fff&bold=true",
    role: "agent",
    status: "offline",
  },
];

export const seedLabels: Label[] = [
  { id: "l_lead", name: "Lead", color: "emerald" },
  { id: "l_vip", name: "VIP", color: "amber" },
  { id: "l_support", name: "Support", color: "sky" },
  { id: "l_billing", name: "Billing", color: "rose" },
  { id: "l_demo", name: "Demo Booked", color: "violet" },
  { id: "l_followup", name: "Follow-up", color: "teal" },
  { id: "l_lost", name: "Lost", color: "slate" },
];

const contactPool: Omit<Contact, "createdAt" | "lastSeen">[] = [
  {
    id: "c_aarav",
    name: "Aarav Kapoor",
    phone: "+919876543210",
    email: "aarav@brightlabs.io",
    company: "Bright Labs",
    labelIds: ["l_lead", "l_demo"],
    notes: "Interested in the Pro plan, evaluating against competitors.",
  },
  {
    id: "c_sara",
    name: "Sara Khan",
    phone: "+14155550133",
    email: "sara.khan@northwind.com",
    company: "Northwind Co",
    labelIds: ["l_vip", "l_support"],
    notes: "VIP customer. Annual contract renewal in Q3.",
  },
  {
    id: "c_diego",
    name: "Diego Alvarez",
    phone: "+34911223344",
    email: "diego@madridworks.es",
    company: "Madrid Works",
    labelIds: ["l_lead"],
  },
  {
    id: "c_neha",
    name: "Neha Reddy",
    phone: "+919812345699",
    email: "neha@vyom.co",
    company: "Vyom Studio",
    labelIds: ["l_billing"],
    notes: "Reported payment failure last week. Refund pending.",
  },
  {
    id: "c_omar",
    name: "Omar Haddad",
    phone: "+971501234567",
    email: "omar@dunesoft.ae",
    company: "Dune Soft",
    labelIds: ["l_lead", "l_followup"],
  },
  {
    id: "c_lila",
    name: "Lila Tran",
    phone: "+85291234567",
    email: "lila@brewhk.com",
    company: "Brew HK",
    labelIds: ["l_demo", "l_followup"],
  },
  {
    id: "c_marco",
    name: "Marco Ricci",
    phone: "+393331122334",
    email: "marco@ricci.it",
    company: "Ricci & Co",
    labelIds: ["l_vip"],
  },
  {
    id: "c_jess",
    name: "Jessica Brooks",
    phone: "+447700900111",
    email: "jess@brookstone.uk",
    company: "Brookstone",
    labelIds: ["l_support"],
  },
  {
    id: "c_kenji",
    name: "Kenji Watanabe",
    phone: "+819012345678",
    email: "kenji@tokyobyte.jp",
    company: "TokyoByte",
    labelIds: ["l_lead"],
  },
  {
    id: "c_aisha",
    name: "Aisha Mwangi",
    phone: "+254712345678",
    email: "aisha@nairobi.shop",
    company: "Nairobi Shop",
    labelIds: ["l_billing", "l_followup"],
  },
  {
    id: "c_pablo",
    name: "Pablo Mendoza",
    phone: "+525555012345",
    email: "pablo@mxstudio.com",
    company: "MX Studio",
    labelIds: ["l_lost"],
  },
  {
    id: "c_chloe",
    name: "Chloé Dubois",
    phone: "+33612345678",
    email: "chloe@parisco.fr",
    company: "Paris Co",
    labelIds: ["l_demo"],
  },
];

export const seedContacts: Contact[] = contactPool.map((c, i) => ({
  ...c,
  createdAt: now - (i + 2) * HOUR * 24,
  lastSeen: now - i * HOUR * 3,
}));

type ChatSpec = {
  chatId: string;
  contactId: string;
  numberId: string;
  assigneeId?: string;
  status: Chat["status"];
  labels: string[];
  pinned?: boolean;
  unread: number;
  conversation: { fromMe: boolean; text: string; minsAgo: number; note?: boolean; status?: Message["status"] }[];
};

const chatSpecs: ChatSpec[] = [
  {
    chatId: "ch_aarav",
    contactId: "c_aarav",
    numberId: "n_sales",
    assigneeId: "u_priya",
    status: "open",
    labels: ["l_lead", "l_demo"],
    pinned: true,
    unread: 2,
    conversation: [
      { fromMe: false, text: "Hi! I saw the Kluster demo last week. Can you share pricing?", minsAgo: 60 },
      { fromMe: true, text: "Hey Aarav! Sure, sending it across now.", minsAgo: 58, status: "read" },
      { fromMe: true, text: "Our Pro plan is ₹4,999/mo for up to 5 agents, includes broadcasts, automations and analytics.", minsAgo: 57, status: "read" },
      { fromMe: false, text: "Got it. Does it include shared inbox?", minsAgo: 45 },
      { fromMe: true, text: "Yes — multi-agent inbox is standard on every plan.", minsAgo: 44, status: "read" },
      { fromMe: false, text: "Perfect. Can we get on a call tomorrow at 4pm?", minsAgo: 6 },
      { fromMe: false, text: "Also — does it support template approvals via Meta?", minsAgo: 5 },
    ],
  },
  {
    chatId: "ch_sara",
    contactId: "c_sara",
    numberId: "n_support",
    assigneeId: "u_owner",
    status: "open",
    labels: ["l_vip", "l_support"],
    unread: 0,
    conversation: [
      { fromMe: false, text: "The dashboard isn't loading for me this morning.", minsAgo: 240 },
      { fromMe: true, text: "Sorry about that, Sara! Looking into it now.", minsAgo: 235, status: "read" },
      { fromMe: false, text: "Thanks. Annual renewal also coming up — let's chat next week?", minsAgo: 230 },
      { fromMe: true, text: "Of course — I'll send a few times across tomorrow.", minsAgo: 225, status: "read" },
      { fromMe: true, text: "Internal: flagged to CS team for proactive renewal outreach.", minsAgo: 224, note: true },
    ],
  },
  {
    chatId: "ch_diego",
    contactId: "c_diego",
    numberId: "n_sales",
    assigneeId: "u_arjun",
    status: "pending",
    labels: ["l_lead"],
    unread: 1,
    conversation: [
      { fromMe: false, text: "Hola, interested in your service for our agency.", minsAgo: 30 },
      { fromMe: true, text: "Hi Diego! Happy to help. Are you on WhatsApp Business already?", minsAgo: 29, status: "delivered" },
      { fromMe: false, text: "Yes, with 3 agents currently.", minsAgo: 14 },
    ],
  },
  {
    chatId: "ch_neha",
    contactId: "c_neha",
    numberId: "n_billing",
    assigneeId: "u_meena",
    status: "open",
    labels: ["l_billing"],
    unread: 0,
    conversation: [
      { fromMe: false, text: "My payment failed but I was still charged?", minsAgo: 600 },
      { fromMe: true, text: "Apologies Neha — I'll check the transaction right away.", minsAgo: 590, status: "read" },
      { fromMe: true, text: "Confirmed — refund initiated. 3–5 working days.", minsAgo: 580, status: "read" },
      { fromMe: false, text: "Thank you so much!", minsAgo: 570 },
    ],
  },
  {
    chatId: "ch_omar",
    contactId: "c_omar",
    numberId: "n_sales",
    assigneeId: "u_priya",
    status: "open",
    labels: ["l_lead", "l_followup"],
    unread: 3,
    conversation: [
      { fromMe: true, text: "Hi Omar — circling back on our chat last week.", minsAgo: 1440, status: "read" },
      { fromMe: false, text: "Hey! Sorry, was traveling.", minsAgo: 120 },
      { fromMe: false, text: "We've shortlisted Kluster + 2 others.", minsAgo: 119 },
      { fromMe: false, text: "Can you share a comparison?", minsAgo: 118 },
    ],
  },
  {
    chatId: "ch_lila",
    contactId: "c_lila",
    numberId: "n_sales",
    assigneeId: "u_arjun",
    status: "resolved",
    labels: ["l_demo"],
    unread: 0,
    conversation: [
      { fromMe: false, text: "Loved the demo, signed up for the trial!", minsAgo: 2880 },
      { fromMe: true, text: "Amazing — let us know if you hit any snag.", minsAgo: 2870, status: "read" },
    ],
  },
  {
    chatId: "ch_marco",
    contactId: "c_marco",
    numberId: "n_support",
    assigneeId: "u_owner",
    status: "open",
    labels: ["l_vip"],
    unread: 0,
    conversation: [
      { fromMe: false, text: "Ciao Rviv — need a custom report for Q1.", minsAgo: 360 },
      { fromMe: true, text: "Sure Marco, I'll have one ready by Friday.", minsAgo: 355, status: "read" },
    ],
  },
  {
    chatId: "ch_jess",
    contactId: "c_jess",
    numberId: "n_support",
    assigneeId: "u_meena",
    status: "open",
    labels: ["l_support"],
    unread: 0,
    conversation: [
      { fromMe: false, text: "Hi, how do I export contacts?", minsAgo: 90 },
      { fromMe: true, text: "Go to Contacts → top right → Export CSV. Let me know if you need a hand.", minsAgo: 85, status: "read" },
      { fromMe: false, text: "Got it, thanks!", minsAgo: 80 },
    ],
  },
  {
    chatId: "ch_kenji",
    contactId: "c_kenji",
    numberId: "n_sales",
    assigneeId: undefined,
    status: "pending",
    labels: ["l_lead"],
    unread: 1,
    conversation: [
      { fromMe: false, text: "Konnichiwa! Saw you on LinkedIn — interested in your platform.", minsAgo: 12 },
    ],
  },
  {
    chatId: "ch_aisha",
    contactId: "c_aisha",
    numberId: "n_billing",
    assigneeId: "u_meena",
    status: "open",
    labels: ["l_billing", "l_followup"],
    unread: 0,
    conversation: [
      { fromMe: false, text: "Invoice for March has wrong tax.", minsAgo: 720 },
      { fromMe: true, text: "Fixed and resent. Apologies for the slip!", minsAgo: 700, status: "read" },
    ],
  },
  {
    chatId: "ch_pablo",
    contactId: "c_pablo",
    numberId: "n_sales",
    assigneeId: "u_arjun",
    status: "resolved",
    labels: ["l_lost"],
    unread: 0,
    conversation: [
      { fromMe: false, text: "Going with another vendor for now.", minsAgo: 4320 },
      { fromMe: true, text: "Understood — we'll be here when you're ready.", minsAgo: 4315, status: "read" },
    ],
  },
  {
    chatId: "ch_chloe",
    contactId: "c_chloe",
    numberId: "n_sales",
    assigneeId: "u_priya",
    status: "open",
    labels: ["l_demo"],
    unread: 0,
    conversation: [
      { fromMe: false, text: "Bonjour! Demo this Friday confirmed?", minsAgo: 180 },
      { fromMe: true, text: "Oui — Friday 3pm CET, calendar invite sent.", minsAgo: 175, status: "read" },
    ],
  },
];

export const seedChats: Chat[] = chatSpecs.map((s) => {
  const last = s.conversation[s.conversation.length - 1];
  return {
    id: s.chatId,
    contactId: s.contactId,
    numberId: s.numberId,
    assigneeId: s.assigneeId,
    status: s.status,
    unread: s.unread,
    pinned: s.pinned,
    labelIds: s.labels,
    lastMessageAt: now - last.minsAgo * MIN,
    lastMessagePreview: last.text,
  };
});

export const seedMessages: Message[] = chatSpecs.flatMap((s) =>
  s.conversation.map((m, idx) => ({
    id: `${s.chatId}_m${idx}`,
    chatId: s.chatId,
    fromMe: m.fromMe,
    authorId: m.fromMe ? (s.assigneeId ?? "u_owner") : undefined,
    text: m.text,
    status: m.status ?? (m.fromMe ? "read" : "delivered"),
    createdAt: now - m.minsAgo * MIN,
    type: m.note ? "note" : "text",
    isInternalNote: m.note,
  }))
);

export const seedTemplates: Template[] = [
  {
    id: "t_welcome",
    name: "welcome_message",
    category: "utility",
    language: "en",
    body: "Hi {{1}} 👋\n\nWelcome to Kluster! We're excited to have you. Reply with any question and a human will help shortly.",
    variables: ["{{1}}"],
    status: "approved",
    createdAt: now - HOUR * 24 * 30,
  },
  {
    id: "t_demo_invite",
    name: "demo_invite",
    category: "marketing",
    language: "en",
    body: "Hi {{1}}, this is {{2}} from Kluster. Free for a quick 20-min demo on {{3}}? Reply YES and we'll send a calendar invite.",
    variables: ["{{1}}", "{{2}}", "{{3}}"],
    status: "approved",
    createdAt: now - HOUR * 24 * 14,
  },
  {
    id: "t_otp",
    name: "login_otp",
    category: "authentication",
    language: "en",
    body: "Your Kluster verification code is {{1}}. It expires in 10 minutes. Do not share this code.",
    variables: ["{{1}}"],
    status: "approved",
    createdAt: now - HOUR * 24 * 60,
  },
  {
    id: "t_followup",
    name: "post_demo_followup",
    category: "marketing",
    language: "en",
    body: "Hey {{1}}, thanks for joining our demo! Here's the recording and pricing deck: {{2}}. Happy to answer questions any time.",
    variables: ["{{1}}", "{{2}}"],
    status: "approved",
    createdAt: now - HOUR * 24 * 7,
  },
  {
    id: "t_invoice",
    name: "invoice_reminder",
    category: "utility",
    language: "en",
    body: "Hi {{1}}, gentle reminder that invoice #{{2}} for ₹{{3}} is due on {{4}}. Pay here: {{5}}",
    variables: ["{{1}}", "{{2}}", "{{3}}", "{{4}}", "{{5}}"],
    status: "pending",
    createdAt: now - HOUR * 24 * 2,
  },
];

export const seedBroadcasts: Broadcast[] = [
  {
    id: "b_launch",
    name: "Q2 Product Launch",
    templateId: "t_demo_invite",
    audienceLabelIds: ["l_lead", "l_demo"],
    sentAt: now - HOUR * 24 * 3,
    status: "sent",
    stats: { audience: 412, sent: 412, delivered: 401, read: 287, replied: 64, failed: 11 },
    createdAt: now - HOUR * 24 * 4,
  },
  {
    id: "b_renewal",
    name: "Renewal Push — May",
    templateId: "t_followup",
    audienceLabelIds: ["l_vip"],
    scheduledAt: now + HOUR * 28,
    status: "scheduled",
    stats: { audience: 38, sent: 0, delivered: 0, read: 0, replied: 0, failed: 0 },
    createdAt: now - HOUR * 6,
  },
  {
    id: "b_followup",
    name: "Demo Follow-up Wave",
    templateId: "t_followup",
    audienceLabelIds: ["l_followup"],
    sentAt: now - HOUR * 24 * 10,
    status: "sent",
    stats: { audience: 156, sent: 156, delivered: 152, read: 118, replied: 22, failed: 4 },
    createdAt: now - HOUR * 24 * 11,
  },
  {
    id: "b_billing",
    name: "Invoice Reminders — April",
    templateId: "t_invoice",
    audienceLabelIds: ["l_billing"],
    status: "draft",
    stats: { audience: 24, sent: 0, delivered: 0, read: 0, replied: 0, failed: 0 },
    createdAt: now - HOUR * 2,
  },
];

export const seedAutomations: Automation[] = [
  {
    id: "a_welcome",
    name: "Welcome new contacts",
    enabled: true,
    trigger: "new_message",
    action: { kind: "send_template", templateId: "t_welcome" },
    runs: 412,
    createdAt: now - HOUR * 24 * 21,
  },
  {
    id: "a_route_billing",
    name: "Route billing keywords",
    enabled: true,
    trigger: "keyword",
    keyword: "invoice, refund, billing, payment",
    action: { kind: "assign_to", userId: "u_meena" },
    runs: 87,
    createdAt: now - HOUR * 24 * 14,
  },
  {
    id: "a_off_hours",
    name: "Out-of-hours auto-reply",
    enabled: true,
    trigger: "business_hours_off",
    action: {
      kind: "auto_reply",
      text: "Thanks for reaching Kluster! Our team is away (10am–7pm IST). We'll respond first thing.",
    },
    runs: 1340,
    createdAt: now - HOUR * 24 * 60,
  },
  {
    id: "a_label_demo",
    name: "Tag demo requests",
    enabled: false,
    trigger: "keyword",
    keyword: "demo, walkthrough, call",
    action: { kind: "add_label", labelId: "l_demo" },
    runs: 0,
    createdAt: now - HOUR * 24 * 2,
  },
];

// Pluggable AI service.
// In production, swap `mockComplete` for a real call to Anthropic / OpenAI.
// The shape stays the same: a `chat()` function that takes prompt + signals
// and returns text. Components only talk to the high-level helpers below.

import type { Chat, Contact, Message, User } from "./types";

export type Tone = "friendly" | "professional" | "concise" | "apologetic" | "enthusiastic";

const TONE_TINTS: Record<Tone, { prefix: string; suffix: string; replace?: [RegExp, string][] }> = {
  friendly: {
    prefix: "Hey",
    suffix: "Let me know if there's anything else 😊",
    replace: [[/\.\s/g, "! "]],
  },
  professional: {
    prefix: "Hello",
    suffix: "Best regards,\nThe Kluster team",
  },
  concise: {
    prefix: "",
    suffix: "",
    replace: [[/\b(very|really|just|that|kindly|please)\b/gi, ""]],
  },
  apologetic: {
    prefix: "I'm really sorry about this —",
    suffix: "Apologies again for the inconvenience.",
  },
  enthusiastic: {
    prefix: "Awesome!",
    suffix: "Looking forward to it 🚀",
  },
};

const intentBank: { match: RegExp; replies: string[] }[] = [
  {
    match: /price|pricing|cost|how much|plan/i,
    replies: [
      "Our Pro plan is ₹4,999/mo for up to 5 agents, and includes broadcasts, automations and analytics. Want me to share the full pricing deck?",
      "Sure — pricing starts at ₹1,499/mo on the Starter plan. I can send a quick comparison if you let me know your team size.",
      "Happy to share. Are you a team of <5 or 5+? Pricing differs slightly between the two.",
    ],
  },
  {
    match: /demo|walkthrough|call|meeting/i,
    replies: [
      "Absolutely! I have slots open tomorrow at 11am, 3pm, and 5pm IST. Which works for you?",
      "Sure thing — sending a Calendly link now so you can pick a time that works.",
      "Yes, would love to walk you through it. Are you free for a 20-min call this week?",
    ],
  },
  {
    match: /invoice|refund|payment|billing/i,
    replies: [
      "Sorry about that — looking into your billing right away. Could you share the transaction reference?",
      "Apologies for the trouble. I'll personally check this with our finance team and get back within the hour.",
      "Got it — refund initiated and should reflect in 3–5 working days. Sharing the confirmation email now.",
    ],
  },
  {
    match: /thank you|thanks|thx|great|awesome/i,
    replies: [
      "You're very welcome! Glad it helped 🙌",
      "Anytime! Ping us whenever you need a hand.",
      "Happy to help! Let me know if anything else comes up.",
    ],
  },
  {
    match: /not working|error|issue|broken|down/i,
    replies: [
      "Apologies for the trouble — I've flagged this to engineering. Can you share a screenshot of the error?",
      "Sorry! Looking into it on priority. What's the exact step where it breaks?",
      "Got it — investigating now. As a quick fix, try refreshing the page; I'll keep you posted in <10 min.",
    ],
  },
  {
    match: /feature|integration|api|webhook/i,
    replies: [
      "Yes — Kluster has a webhook + REST API. I'll DM the docs link in a moment.",
      "Good question. We support that out-of-the-box on Pro and above. Want me to enable it for you?",
      "We're shipping that next month! Happy to add you to the early access list — should I?",
    ],
  },
  {
    match: /\?$/,
    replies: [
      "Great question — let me check on that and get back to you shortly!",
      "Good ask. Let me confirm with the team and respond within the hour.",
      "Sure! Could you share a bit more context so I give you the right answer?",
    ],
  },
];

const fallbackReplies = [
  "Got it — let me take a look and circle back shortly.",
  "Thanks for reaching out! How can I help?",
  "Noted. I'll get back to you on this within the hour.",
];

function dedup<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

export function suggestReplies(opts: {
  chat: Chat;
  contact?: Contact;
  messages: Message[];
  agent?: User;
  count?: number;
}): string[] {
  const { messages, contact, agent, count = 3 } = opts;
  const incoming = [...messages].reverse().find((m) => !m.fromMe && !m.isInternalNote);
  const text = incoming?.text ?? "";
  const matched: string[] = [];
  for (const { match, replies } of intentBank) {
    if (match.test(text)) {
      matched.push(...replies);
    }
  }
  const pool = dedup(matched.length ? matched : fallbackReplies);
  // Personalize: replace `you` with first name when available
  const firstName = contact?.name?.split(/\s+/)[0];
  return pool.slice(0, count).map((r) =>
    firstName && Math.random() > 0.5
      ? r.replace(/^([A-Z][a-z]+)/, `$1 ${firstName},`)
      : r
  );
}

export function rewriteInTone(text: string, tone: Tone): string {
  if (!text.trim()) return text;
  const spec = TONE_TINTS[tone];
  let out = text.trim();
  if (spec.replace) {
    for (const [re, rep] of spec.replace) out = out.replace(re, rep);
  }
  out = out.replace(/\s+/g, " ").trim();
  if (tone === "concise") {
    // Drop trailing fluff
    out = out.replace(/\s*(thanks|cheers|regards)[^.]*\.?$/i, "");
    return out;
  }
  if (tone === "professional" || tone === "apologetic") {
    return `${spec.prefix} ${out.replace(/^([a-z])/, (m) => m.toUpperCase())}\n\n${spec.suffix}`.trim();
  }
  if (tone === "friendly" || tone === "enthusiastic") {
    return `${spec.prefix} ${out}\n${spec.suffix}`.trim();
  }
  return out;
}

export function draftFromPrompt(opts: {
  prompt: string;
  chat: Chat;
  contact?: Contact;
  messages: Message[];
}): string {
  const { prompt, contact, messages } = opts;
  const lastIncoming = [...messages].reverse().find((m) => !m.fromMe && !m.isInternalNote);
  const firstName = contact?.name?.split(/\s+/)[0] ?? "there";
  const trimmed = prompt.trim().replace(/^[a-z]/, (m) => m.toUpperCase());
  const opener = `Hi ${firstName},`;
  let middle = trimmed;
  if (lastIncoming) {
    middle = `Thanks for your message above. ${trimmed}`;
  }
  if (!/[.!?]$/.test(middle)) middle += ".";
  const closer = "Let me know how that sounds and I'll take it from there.";
  return `${opener}\n\n${middle}\n\n${closer}`;
}

export type ChatInsight = {
  sentiment: "positive" | "neutral" | "negative";
  sentimentScore: number; // -1..1
  intent: string;
  urgency: "low" | "normal" | "high";
  leadScore: number; // 0..100
  nextAction: string;
  topics: string[];
  language: "en" | "hi" | "es" | "other";
};

const TOPIC_BANK: { match: RegExp; label: string }[] = [
  { match: /price|pricing|cost|plan|tier/i, label: "Pricing" },
  { match: /demo|walkthrough|call|meeting/i, label: "Demo" },
  { match: /invoice|refund|payment|billing|charge/i, label: "Billing" },
  { match: /feature|integration|api|webhook|sdk/i, label: "Integration" },
  { match: /not working|error|issue|broken|down|bug/i, label: "Bug" },
  { match: /renew|cancel|churn|leave|switch/i, label: "Retention" },
  { match: /compete|competitor|versus|vs/i, label: "Competitive" },
  { match: /onboard|setup|getting started|tutorial/i, label: "Onboarding" },
];

export function insightsForChat(opts: {
  chat: Chat;
  contact?: Contact;
  messages: Message[];
}): ChatInsight {
  const { chat, contact, messages } = opts;
  const customerMsgs = messages.filter((m) => !m.fromMe && !m.isInternalNote);
  const allText = customerMsgs.map((m) => m.text).join(" ");
  const lower = allText.toLowerCase();

  // Sentiment heuristic
  const negativeHits = (lower.match(/sorry|broken|not working|error|issue|frustrat|angry|disappoint|refund|wrong|hate|terrible|bad|delay|wait|slow/g) || []).length;
  const positiveHits = (lower.match(/thank|thanks|great|amazing|love|awesome|perfect|happy|excellent|brilliant|wonderful|nice/g) || []).length;
  const exclam = (allText.match(/!/g) || []).length;
  const score = Math.max(-1, Math.min(1, (positiveHits - negativeHits) / 5 + exclam * 0.05));
  const sentiment: ChatInsight["sentiment"] =
    score < -0.15 ? "negative" : score > 0.15 ? "positive" : "neutral";

  // Topics
  const topics: string[] = [];
  for (const { match, label } of TOPIC_BANK) {
    if (match.test(allText)) topics.push(label);
  }
  const intent = topics[0] ?? (allText.includes("?") ? "Question" : "General");

  // Urgency
  const urgentHits = /asap|urgent|immediately|today|now|right away|emergency|stuck/i.test(allText);
  const lastIncoming = [...customerMsgs].reverse()[0];
  const lastOutgoing = [...messages].reverse().find((m) => m.fromMe && !m.isInternalNote);
  const awaitingReply =
    !!lastIncoming && (!lastOutgoing || lastIncoming.createdAt > lastOutgoing.createdAt);
  const urgency: ChatInsight["urgency"] =
    urgentHits || sentiment === "negative" ? "high" : awaitingReply ? "normal" : "low";

  // Lead score (0..100)
  let leadScore = 40;
  if (chat.labelIds.includes("l_lead")) leadScore += 15;
  if (chat.labelIds.includes("l_vip")) leadScore += 20;
  if (chat.labelIds.includes("l_demo")) leadScore += 25;
  if (chat.labelIds.includes("l_followup")) leadScore += 10;
  if (chat.labelIds.includes("l_lost")) leadScore = 10;
  if (topics.includes("Pricing")) leadScore += 8;
  if (topics.includes("Demo")) leadScore += 12;
  if (sentiment === "positive") leadScore += 8;
  if (sentiment === "negative") leadScore -= 12;
  if (contact?.company) leadScore += 4;
  leadScore = Math.max(0, Math.min(100, leadScore));

  // Next action
  const nextAction =
    sentiment === "negative"
      ? "Reply within 1h to recover sentiment"
      : urgency === "high"
        ? "Customer needs urgent attention"
        : awaitingReply
          ? `Send a reply (waiting ${Math.round((Date.now() - lastIncoming.createdAt) / 60000)}m)`
          : topics.includes("Demo")
            ? "Send 3 calendar slots"
            : topics.includes("Pricing")
              ? "Follow up with pricing deck"
              : "Schedule follow-up in 2 days";

  // Language detection (very rough)
  const language: ChatInsight["language"] =
    /[ऀ-ॿ]|namaste|kya|hain|kar/i.test(allText)
      ? "hi"
      : /hola|gracias|por favor|días/i.test(allText)
        ? "es"
        : "en";

  return { sentiment, sentimentScore: score, intent, urgency, leadScore, nextAction, topics, language };
}

export function summarizeConversation(opts: {
  chat: Chat;
  contact?: Contact;
  messages: Message[];
}): {
  summary: string;
  sentiment: "positive" | "neutral" | "negative";
  intent: string;
  nextStep: string;
} {
  const { messages, contact } = opts;
  const all = messages.filter((m) => !m.isInternalNote).map((m) => m.text).join(" ");
  let sentiment: "positive" | "neutral" | "negative" = "neutral";
  if (/sorry|apolog|refund|broken|error|frustrat|angry|disappoint/i.test(all)) sentiment = "negative";
  else if (/thank|love|great|amazing|awesome|perfect|happy/i.test(all)) sentiment = "positive";

  const intent = /price|plan|pricing/i.test(all)
    ? "Pricing inquiry"
    : /demo|walkthrough|call/i.test(all)
      ? "Demo request"
      : /invoice|refund|billing|payment/i.test(all)
        ? "Billing issue"
        : /feature|integration|api/i.test(all)
          ? "Feature question"
          : /not working|error|issue|broken/i.test(all)
            ? "Support / Bug"
            : "General enquiry";

  const lastIncoming = [...messages].reverse().find((m) => !m.fromMe && !m.isInternalNote);
  const lastOutgoing = [...messages].reverse().find((m) => m.fromMe && !m.isInternalNote);
  const nextStep =
    lastIncoming && lastOutgoing && lastIncoming.createdAt > lastOutgoing.createdAt
      ? "Customer is awaiting your reply — respond before EOD."
      : sentiment === "negative"
        ? "Escalate to lead and follow up tomorrow."
        : intent === "Demo request"
          ? "Send a Calendly link and propose 3 time slots."
          : intent === "Pricing inquiry"
            ? "Share pricing deck and confirm team size."
            : "Schedule a check-in in 2 business days.";

  const first = contact?.name?.split(/\s+/)[0] ?? "Contact";
  const messageCount = messages.filter((m) => !m.isInternalNote).length;

  const summary = `${first} reached out about ${intent.toLowerCase()}. The conversation has ${messageCount} messages and the overall tone is ${sentiment}.`;

  return { summary, sentiment, intent, nextStep };
}

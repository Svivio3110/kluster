# Kluster by rviv

> A Periskope-style WhatsApp Business CRM. Shared team inbox, broadcasts,
> templates, automations, and analytics — all in one Next.js app.

![status](https://img.shields.io/badge/status-demo--ready-10ab74) ![next](https://img.shields.io/badge/Next.js-14.2-black) ![ts](https://img.shields.io/badge/TypeScript-strict-3178c6) ![tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8)

---

## What's inside

| Page | What it does |
| --- | --- |
| `/inbox` | WhatsApp-style team inbox with chat list, messages, contact details, internal notes, status ticks, templates picker, and per-chat label + assignee controls. |
| `/contacts` | Contact CRM with search, label filters, add/edit, CSV-export and per-row open-chat. |
| `/broadcasts` | Campaign manager: pick template, target by labels, schedule or send, watch the funnel progress live. |
| `/templates` | Meta-style approved templates with category, language, body preview, and variable extraction. |
| `/automations` | Rule builder: trigger (new message / keyword / assigned / resolved / out-of-hours) → action (auto-reply / send template / assign / label). |
| `/analytics` | KPI cards, message-volume area chart, status pie, response-time line, broadcast funnel, agent performance. |
| `/labels` | Manage colored labels used everywhere. |
| `/team` | Invite teammates, change roles (owner/admin/agent), remove members. |
| `/settings` | Workspace, WhatsApp connection, webhooks, security, reset demo data. |
| `/login`, `/signup` | Auth pages. The demo auto-signs in as Rviv Singh. |

## Stack

- **Next.js 14** (App Router, RSC + client islands)
- **TypeScript** in strict mode
- **Tailwind CSS** with a custom brand palette and WhatsApp-themed chat surface
- **Zustand** for global state, with `localStorage` persistence — your edits stick
- **Recharts** for the analytics dashboard
- **Lucide** icons
- Zero backend — the entire CRM is client-side, ideal for demos and design reviews.

## Run it locally

```bash
npm install
npm run dev
# → http://localhost:3000
```

Build for production:

```bash
npm run build
npm start
```

## Project layout

```
src/
├─ app/
│  ├─ (app)/                 # authenticated shell
│  │  ├─ inbox/page.tsx
│  │  ├─ contacts/page.tsx
│  │  ├─ broadcasts/page.tsx
│  │  ├─ templates/page.tsx
│  │  ├─ automations/page.tsx
│  │  ├─ analytics/page.tsx
│  │  ├─ labels/page.tsx
│  │  ├─ team/page.tsx
│  │  ├─ settings/page.tsx
│  │  └─ layout.tsx          # sidebar + auth gate
│  ├─ login/page.tsx
│  ├─ signup/page.tsx
│  ├─ globals.css            # design tokens + bubble styles
│  └─ layout.tsx
├─ components/
│  ├─ brand/logo.tsx
│  ├─ shell/{sidebar,topbar,auth-gate}.tsx
│  ├─ inbox/{chat-list,chat-window,contact-panel}.tsx
│  └─ ui/{avatar,badge,dropdown,empty,modal}.tsx
└─ lib/
   ├─ types.ts               # full domain model
   ├─ seed.ts                # rich demo data (users, contacts, chats, ...)
   ├─ store.ts               # Zustand store + actions + persistence
   └─ utils.ts               # cn, uid, date/phone formatting, color tokens
```

## Highlights

- **WhatsApp-fidelity inbox** — date dividers, sent/delivered/read ticks with the
  blue read state, outgoing-vs-incoming bubble alignment, classic chat wallpaper.
- **Internal notes** that don't go to the customer, with their own composer mode
  and yellow note bubble.
- **Broadcast funnel that animates** — clicking "Send now" updates audience →
  sent → delivered → read → replied counters in real time.
- **Auto-detected template variables** — type `{{1}}, {{2}}` and they appear as
  variable chips automatically.
- **Persistence** — everything saves to `localStorage`. Reset from Settings →
  Danger zone.

## Replacing the mock layer with a real backend

The `src/lib/store.ts` layer is the single seam to swap. Any of these would drop
in cleanly:

- **Supabase** + Realtime channels for messages
- **Convex** or Firebase Firestore
- A custom Node/Fastify API behind Meta's Cloud API webhook

The domain model in `src/lib/types.ts` already mirrors what you'd persist.

---

Built by **rviv**. Branded as **Kluster**. Have fun shipping.

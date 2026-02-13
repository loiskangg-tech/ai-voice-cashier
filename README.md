# AI Voice Cashier

An end-to-end Next.js 15 (App Router) TypeScript web app for a busy NYC coffee shop. Customers can order via **voice** (Web Speech API) or **text**, with multi-turn ordering, modifications, and guardrails. Baristas see a real-time ticket queue; owners get a daily dashboard.

## Routes

| Route | Description |
|-------|-------------|
| `/` | Customer chat UI with voice/text toggle, message bubbles, Place order |
| `/barista` | Ticket queue with status updates (queued → in_progress → completed), Supabase realtime |
| `/owner` | Daily dashboard: revenue, order count, top items, peak hour, milk preference, avg completion time |

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
OPENAI_API_KEY=sk-...
```

Get these from [supabase.com](https://supabase.com) and [platform.openai.com](https://platform.openai.com).

### 3. Supabase migration

In your Supabase project's SQL Editor, run the contents of `supabase/migrations/20250210000000_initial_schema.sql`.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
├── app/
│   ├── api/chat/route.ts
│   ├── api/order/route.ts
│   ├── barista/page.tsx
│   ├── owner/page.tsx
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/ui/
├── lib/
│   ├── menu.ts
│   ├── rules.ts
│   ├── pricing.ts
│   ├── receipt.ts
│   ├── supabase.ts
│   ├── types.ts
│   └── utils.ts
└── supabase/migrations/
```

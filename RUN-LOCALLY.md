# Run AI Voice Cashier Locally

## Quick start (recommended)

Use the **production build** — it's more reliable than dev mode on some systems:

```bash
cd /Users/loiskang/ai-voice-cashier
npm run build && npm run start
```

Then open: **http://localhost:3000**

---

## If port 3000 is already in use

1. **Stop other servers first** — Press `Ctrl+C` in any terminal running `npm run dev` or `npm run start`.

2. **Or use a different port:**
   ```bash
   PORT=3002 npm run start
   ```
   Then open: **http://localhost:3002**

---

## Checklist before running

| Item | Status |
|------|--------|
| Dependencies installed | `npm install` |
| `.env.local` exists | With Supabase URL, anon key, OpenAI key |
| Supabase migration run | In Supabase SQL Editor |
| Build succeeds | `npm run build` |

---

## Routes to test

| URL | What it does |
|-----|--------------|
| http://localhost:3000 | Menu — tap items to order |
| http://localhost:3000/order | Order page (voice/text chat) |
| http://localhost:3000/barista | Barista ticket queue |
| http://localhost:3000/owner | Owner dashboard |

---

## Troubleshooting

**"Page isn't working" / Connection refused**
- Make sure the server is running (you should see "Ready" in the terminal)
- Try http://localhost:3000 (not https)
- If 3000 fails, try http://localhost:3001 or http://localhost:3002

**404 on homepage**
- Use `npm run build && npm run start` instead of `npm run dev`
- Clear cache: `rm -rf .next` then build again

**Chat/order not working**
- Check `.env.local` has valid `OPENAI_API_KEY`
- Check Supabase credentials in `.env.local`

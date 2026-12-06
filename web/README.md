# The One Who Remembers (test build)

A phone-style web app: swipe on AI characters, chat with them, and they remember you across days.
Built with Next.js. It runs fine on a laptop with no keys at all ("demo mode") so you can review the screens.

## Run it on your computer

You need Node.js 20 or newer (https://nodejs.org).

```bash
cd web
npm install
npm run dev
```

Open http://localhost:3000 in your browser. On a desktop the app shows as a phone-width column.
For the best feel, open your browser's device toolbar and pick a phone.

With no keys set you will see a small **Demo mode** label: replies are canned examples and nothing is saved
after you stop the server. The memory screen still works (it uses simple rules to pick up things like
"my name is…", "I work as…", "my sister…", "I have an interview on Thursday").

## Turning on the real thing

Copy `.env.example` to `.env.local` and fill in the values. Restart `npm run dev` after any change.

| Variable | What it is | If empty |
|---|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key, from Google AI Studio (aistudio.google.com, "Get API key"). Used only on the server. | Demo mode: canned replies, no AI. |
| `SUPABASE_URL` | Your Supabase project URL (Supabase dashboard, Project Settings, API). | In-memory storage, wiped on restart. |
| `SUPABASE_SERVICE_ROLE_KEY` | The `service_role` secret key from the same page. Server only; never share it or put it in the browser. | In-memory storage. |
| `RETURN_AFTER_MINUTES` | Optional. How long she has to be away before the character opens with a "welcome back" message about something they remember. | 180 (3 hours). |
| `CHARACTERS_FILE` | **Test only, never set in production or on Vercel.** Path to another characters JSON file (absolute, or relative to `web/`), e.g. a fixture with men and women and multi-photo galleries, so you can test without touching `data/characters.json`. | The normal `../data/characters.json`. |

Both Supabase values must be set to use the database. Before first use, open the Supabase SQL editor,
paste the contents of `supabase/schema.sql`, and run it once. It creates the tables
`users`, `matches`, `messages`, `facts`, `forgotten`, `summaries` and `events`.

## Deploying to Vercel

1. Import the repository in Vercel and set **Root Directory** to `web`.
2. Add the environment variables above in Project Settings, Environment Variables.
3. Deploy. The characters are read from `data/characters.json` at the repository root
   (if it is missing, two placeholder characters from `web/data/characters.sample.json` are used).

## Keeping her chats across devices

There are no accounts. Her anonymous id (a random UUID made with the browser's secure random generator) is the key to her chats.
From the Chats screen ("Keep your chats", also offered once after her first conversation) she gets a private link,
`https://<site>/restore#<her id>`, to copy, share or email to herself. Opening it on another device, or after clearing the
browser, restores her chats. The id sits after `#`, so it is never sent to the server in the page request; the restore page
reads it in the browser, removes it from the address bar, checks it with `/api/restore`, then stores it. If the browser
already has someone else's chats, she is asked before they are replaced. Anyone with the link can read her chats, and the
screen tells her so. API calls send the id in the request body or an `x-user-id` header, not in URLs.

## Where things live

- Characters: `../data/characters.json`, 50 of them: 40 men and 10 women (written for women who like women). Each has
  `gender` (`"man"` or `"woman"`; missing means `"man"`), `interested_in` and `photos` (7 paths like
  `/characters/<id>/1.jpg`, main photo first; missing or empty means `[photo]`). Photos live in
  `public/characters/<id>/` (787x1400 JPEG). A photo that fails to load is skipped in the gallery; if none load, a soft
  gradient with the initial is shown. `photo_scenes` (image-generation notes) is never sent to the browser.
- Thumbnails: small avatars (chats list, chat header, match screen, memory screen) use
  `public/characters/<id>/thumb.jpg`, a 240x240 square cut from near the top of `1.jpg`. After adding a character or
  changing anyone's `1.jpg`, run `npm run thumbs` (script: `scripts/make-thumbs.mjs`, uses `sharp`) and commit the
  thumbs. It rewrites every thumb and is safe to re-run. If a thumb is missing the app falls back to the full photo.
- Photo loading: Discover loads the current card's first photo plus its next photo, and the first photo of the next two
  cards. Gallery photos further along load only as she taps through.
- Pronouns: `lib/pronouns.ts` turns `gender` into he/him/his or she/her/her for every screen and every model prompt.
  The user is always she/her.
- Who she'd like to meet (Men, Women, Everyone) is asked on the gate and stored only in her browser, next to her id
  (`towr.user`). She can change it from the pill at the top of Discover. Anyone without a stored choice (older users,
  or a device restored from her private link, which restores identity only) is asked once on Discover.
- Discover order: shuffled per user, seeded by her id (stable across reloads and devices). Anyone she already swiped
  on is hidden; when she has seen everyone she can revisit the ones she passed on.
- Cast review: `/review` (`app/review/`), an unlisted internal page (nothing links to it, `noindex`) that shows all 50
  characters in file order, numbered, with every text field and all 7 photos numbered 1 to 7, so the owner can say
  which to replace. Server-rendered from the same loader at build time; no login, writes nothing, records no events.
- Model names: `lib/config.ts` (one place to change them).
- How he is told to behave (content rules, safety, memory): `lib/prompt.ts`.
- Storage: `lib/storage/` (in-memory and Supabase versions of the same interface).
- AI: `lib/model/` (Gemini and demo versions of the same interface).
- Analytics events logged to the `events` table: `gate_passed`, `swipe`, `match`, `message_sent`,
  `session_start`, `memory_opened`, plus `fact_deleted`, `link_created` (she copied, shared or emailed her private link;
  `data.method`, `data.source`), `link_restored` (her link was opened and her chats restored on a browser),
  `preference_set` (who she'd like to meet: `data.preference`, `data.previous`, `data.source` = gate, prompt or discover)
  and `photos_viewed` (at most once per character per browser session, only when she went past the first photo:
  `data.highest` = highest photo number reached, `data.total`, `data.where` = card and/or profile).
  No schema change is needed for these.
- His first message after a match is one of the character's three pre-written `opening_messages` (with her first name
  after the greeting where there is one), so it shows in about a second with no model call. Return callbacks and all
  replies are written by the model.

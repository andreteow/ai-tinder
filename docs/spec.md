# Test build spec: "the one who remembers" (working name)

Decided by the founder on 2026-12-06 after the board voted 3-0 against the original "AI Tinder" pitch.

## What we are testing
One question: do women who read romance come back on their own on day 7 and day 14 to a character who remembers them? Everything in this build serves that. Not a launch product.

## Decisions (do not reopen)
- Audience: adult women who read romance novels (BookTok / "book boyfriend"). US, English.
- Phone-style web app, opened from a link. No App Store. Mobile-first layout, max width about 430px, centred on desktop.
- Openly AI. An 18+ confirmation gate and an "every character here is AI fiction" line before first use; a small "AI character" label stays visible in chat.
- Content: romantic and flirty, romance-novel tension. No nudity, no explicit sexual content. Characters deflect in-character if pushed. Characters are all clearly adults (25+).
- Cast: 10 deeply written male characters, photorealistic portraits.
- No gems, no cooldowns, no chat caps, no photo or voice store. Payment is out of scope for this build.
- The swipe is only discovery: every right-swipe matches (no fake scarcity), and the character texts first.

## The one thing: memory
The character must remember the user across days and weeks and bring things up unprompted.
- Per user-and-character pair, store: (1) every message, (2) a list of durable facts about the user (name, job, people in her life, worries, plans with dates, preferences, things she said about him), each with the date learned, (3) a rolling relationship summary (where they stand, running jokes, unresolved threads).
- After each user message, a cheap background model call extracts new or changed facts and updates the summary every few turns. Facts can be corrected, not only appended.
- Every reply is generated from: character bible + all facts + summary + last ~30 messages + today's date and time since the last message.
- Callbacks: when she returns after hours or days, he opens by referring to something specific and still relevant (e.g. the interview she said was on Thursday).
- A "What he remembers about you" screen shows the facts in plain words and lets her delete any. This is both the proof of the promise and a privacy control.

## Screens
1. Gate: 18+ confirm, AI-fiction notice, first name.
2. Discover: swipe cards (photo, name, age, one-line hook, 3 tags; tap for full profile).
3. Match moment, then straight into chat with his opening message.
4. Chats list.
5. Chat: text only, typing indicator, realistic short delay, streamed reply.
6. Memory screen per character.

## Technical shape
- Next.js (App Router, TypeScript) in `app/` at repo root level folder `web/`. Deployable to Vercel.
- Data: Supabase Postgres (tables: users, matches, messages, facts, forgotten, summaries, events). Anonymous user id stored in the browser; no login for the test.
- Model calls only from server routes; keys only in environment variables, never in the browser or the repo.
- Chat model: Google Gemini 4 Hydrogen (`gemini-4-hydrogen`) for replies, fact extraction and summaries (one config constant each, so they can differ later). Model ids in one config file so they can be swapped.
- Events table logs: gate passed, swipe, match, message sent, session start, memory screen opened. Needed for day-1/7/14 return rates.
- Must run locally with no keys in a clearly labelled mock mode (canned replies, in-memory store) so the UI can be reviewed.

## Character data contract: `data/characters.json`
Array of 10 objects:
```
{
  "id": "kebab-case-slug",
  "name": "First name",
  "age": 25-45,
  "occupation": "",
  "location": "city, country",
  "trope": "e.g. grumpy-sunshine, second-chance, protector",
  "hook": "one line shown on the card, under 90 characters",
  "tags": ["three", "short", "tags"],
  "bio": "profile text she reads, 60-100 words, in his voice",
  "appearance": "physical description used for image generation",
  "personality": "150-250 words: how he thinks, what he wants, flaws, what he notices about people",
  "voice": "how he texts: length, punctuation, humour, pet phrases, what he never says",
  "backstory": "150-250 words with specific people, places and one wound",
  "arc": ["5 relationship stages from strangers to devoted, one line each"],
  "boundaries": "how he deflects explicit requests in character",
  "opening_messages": ["3 different first texts"],
  "memory_style": "what kind of details he latches onto and how he brings them back",
  "photo": "/characters/<id>.jpg"
}
```

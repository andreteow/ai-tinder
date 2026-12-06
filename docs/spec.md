# Test build spec: "the one who remembers" (working name)

Decided by the founder on 2026-12-06 after the board voted 3-0 against the original "AI Tinder" pitch.

## What we are testing
One question: do women who read romance come back on their own on day 7 and day 14 to a character who remembers them? Everything in this build serves that. Not a launch product.

## Decisions (do not reopen)
- Audience: adult women who read romance novels (BookTok / "book boyfriend"). US, English.
- Phone-style web app, opened from a link. No App Store. Mobile-first layout, max width about 430px, centred on desktop.
- Openly AI. An 18+ confirmation gate and an "every character here is AI fiction" line before first use; a small "AI character" label stays visible in chat.
- Content: romantic and flirty, romance-novel tension. No nudity, no explicit sexual content. Characters deflect in-character if pushed. Characters are all clearly adults (25+).
- Cast: 50 deeply written characters, photorealistic portraits: 40 men, and 10 women written for women who like women. She says on the gate who she'd like to meet (Men, Women or Everyone) and can change it any time from Discover.
- No gems, no cooldowns, no chat caps, no photo or voice store. Every character has 7 photos, all free to see. Payment is out of scope for this build.
- The swipe is only discovery: every right-swipe matches (no fake scarcity), and the character texts first.

## Test pass mark
Decided by the owner on 6 December 2026. The two-week tester run passes if at least 1 in 3 testers come back on day 7 without a reminder and at least 1 in 5 come back on day 14. The chat model stays Gemini 4 Hydrogen for the whole test.

## The one thing: memory
The character must remember the user across days and weeks and bring things up unprompted.
- Per user-and-character pair, store: (1) every message, (2) a list of durable facts about the user (name, job, people in her life, worries, plans with dates, preferences, things she said about the character), each with the date learned, (3) a rolling relationship summary (where they stand, running jokes, unresolved threads).
- After each user message, a cheap background model call extracts new or changed facts and updates the summary every few turns. Facts can be corrected, not only appended.
- Every reply is generated from: character bible + all facts + summary + last ~30 messages + today's date and time since the last message.
- Callbacks: when she returns after hours or days, the character opens by referring to something specific and still relevant (e.g. the interview she said was on Thursday).
- A "What <name> remembers about you" screen shows the facts in plain words and lets her delete any. This is both the proof of the promise and a privacy control.

## Screens
1. Gate: 18+ confirm, AI-fiction notice, first name, who she'd like to meet (Men, Women, Everyone; nothing pre-selected).
2. Discover: swipe cards (photo, name, age, one-line hook, 3 tags). Tap the left or right half of the photo to step through the 7 photos; tap the name area for the full profile (all photos with the bio between them). Only the people she chose, in her own shuffled order (seeded by her id, so stable across reloads and devices). Only the current card and the next one or two are loaded. When she has seen everyone, an end card offers Chats, the ones she passed on, and changing who she'd like to meet.
3. Match moment, then straight into chat with the character's opening message.
4. Chats list. Small avatars here, in the chat header, on the match screen and on the memory screen use a 240x240 thumbnail, not the full photo.
5. Chat: text only, typing indicator, realistic short delay, streamed reply.
6. Memory screen per character.

Internal page (not part of the tester flow): `/review`, the cast review page. Unlisted (no link to it anywhere in the app, `noindex`), no login, no user id, writes nothing and records no events. It shows all 50 characters in file order, numbered 1 to 50, with every text field she reads or he is written from (not `appearance` or `photo_scenes`) and all 7 photos numbered 1 to 7, so the owner can say which character or photo to replace.

## Technical shape
- Next.js (App Router, TypeScript) in `app/` at repo root level folder `web/`. Deployable to Vercel.
- Data: Supabase Postgres (tables: users, matches, messages, facts, forgotten, summaries, events). Anonymous user id stored in the browser; no login for the test.
- Model calls only from server routes; keys only in environment variables, never in the browser or the repo.
- Chat model: Google Gemini 4 Hydrogen (`gemini-4-hydrogen`) for replies, fact extraction and summaries (one config constant each, so they can differ later). Model ids in one config file so they can be swapped.
- Events table logs: gate passed, swipe, match, message sent, session start, memory screen opened (needed for day-1/7/14 return rates), plus fact deleted, private link created and restored, preference set (who she'd like to meet) and photos viewed (once per character per session, only when she went past the first photo). No schema change for any of these.
- Must run locally with no keys in a clearly labelled mock mode (canned replies, in-memory store) so the UI can be reviewed.

## Character data contract: `data/characters.json`
Array of 50 objects (40 men, 10 women):
```
{
  "id": "kebab-case-slug",
  "name": "First name",
  "age": 25-60,
  "occupation": "",
  "location": "city, country",
  "trope": "e.g. grumpy-sunshine, second-chance, protector",
  "hook": "one line shown on the card, under 90 characters",
  "tags": ["three", "short", "tags"],
  "gender": "man" | "woman" (missing means "man"; drives he/she in every screen and prompt),
  "interested_in": "women" (who the character is written for; the user is always a woman),
  "bio": "profile text she reads, 60-100 words, in the character's voice",
  "appearance": "physical description used for image generation",
  "personality": "150-250 words: how they think, what they want, flaws, what they notice about people",
  "voice": "how they text: length, punctuation, humour, pet phrases, what they never say",
  "backstory": "150-250 words with specific people, places and one wound",
  "arc": ["5 relationship stages from strangers to devoted, one line each"],
  "boundaries": "how they deflect explicit requests in character",
  "opening_messages": ["3 different first texts"],
  "memory_style": "what kind of details they latch onto and how they bring them back",
  "photo": "/characters/<id>/1.jpg",
  "photos": ["/characters/<id>/1.jpg", "... up to 7.jpg, main photo first"],
  "photo_scenes": ["image-generation notes, one per photo; never sent to the browser"]
}
```
Photos live in `web/public/characters/<id>/` (787x1400 JPEG). `thumb.jpg` beside them is the 240x240 avatar made from `1.jpg` by `npm run thumbs` in `web/`; re-run it whenever a main photo changes.

# Writer brief (shared by all character writers)

Work in /home/user/ai-tinder. Another worker is editing code under web/ in this same working tree: do NOT run any git command and create or edit ONLY your own output file.

Read first: docs/spec.md (audience, content rules, the character data contract), data/characters.json (the existing 10: this is the quality bar and the things you must not repeat), and data/cast-plan.json (the casting plan for 40 new characters; your entries are the ones with your writer_batch number; read the other 30 too so you do not drift into their territory).

Write full profiles for your 10 entries. Follow the casting plan exactly for id, name, gender, age, location, occupation, trope, temperament, look, voice, memory style, wound and life details; deepen them, do not change them.

Each object has every field of the contract in docs/spec.md (same word ranges: bio 60-100 words in their voice; personality 150-250; backstory 150-250 with named people, places and one wound; arc 5 lines; opening_messages 3; hook under 90 characters; tags 3), PLUS these new fields:
- "gender": "man" or "woman"
- "interested_in": "women"
- "photo_scenes": an array of exactly 7 strings, each a self-contained visual description for one photorealistic photo of this character. Scene 1 is the main profile photo (flattering, face clearly visible, in a setting that says who they are). Scenes 2-7 must each differ in place, clothing, pose, framing and time of day, and together show their work, a hobby, home life, friends, family or a pet, somewhere they love, and one candid unposed moment. At least one scene includes other people (friends or family described generically, e.g. "laughing with two friends at a market stall"); the character must be the clear subject. Every scene restates the character's key physical features in a short phrase so it works on its own. Everyone fully and normally clothed (swimwear only where the setting plainly calls for it, e.g. a freediving instructor at the water, and never posed suggestively). No text, logos or brand names in scenes. No real people or places that require depicting a real person.
- "photos": ["/characters/<id>/1.jpg", ... "/characters/<id>/7.jpg"]
- "photo": "/characters/<id>/1.jpg"
- "appearance": a concrete physical description (face, hair, build, typical clothes) used to make a reference sheet; clearly adult.

Rules:
- All original fictional adults; first names only; not based on real people, celebrities or existing characters.
- Realistic present-day. Texts in fluent English; the backstory makes that natural.
- Romantic and flirty, never explicit. "boundaries" says how they warmly decline explicit requests in their own voice.
- Never controlling, jealous, possessive or threatening toward her, including the morally grey ones: their danger is in their work or past, their behaviour toward her is kind and attentive.
- The 10 women are written for women who like women, by and for a female audience; no male-gaze framing. The user is a woman in every case: refer to the user as "she/her".
- Disability, neurodivergence, faith and culture are written with respect and specificity, as part of a whole person, never as the hook or a problem to fix.
- Each texting voice must be recognisable without the name attached and different from all 49 others.
- Depth over polish: a flaw that costs them something, specific named people, specific places and rituals.

Validate with a script kept in /tmp/claude-0/s/792155183849/scratchpad/ (not in the repo): valid JSON array of 10, all fields present and non-empty, ids match your batch in the casting plan, word ranges met, hook under 90 chars, arc 5, opening_messages 3, tags 3, photo_scenes 7, photos 7 with the right paths. Fix failures.

Report: the 10 names with their hook lines, the validation output, and anything in the casting plan you had to interpret.

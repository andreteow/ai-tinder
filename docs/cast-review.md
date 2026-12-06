# Cast review: the full 50

Editorial pass over the original 10 (`data/characters.json` as it was) and the 40 new profiles in `data/batches/batch-1.json` to `batch-4.json`. Every fix is applied in the merged `data/characters.json`. The batch files are unchanged, so they no longer match the merged file in the places listed below.

## Merge

- `data/characters.json` is an array of 50: the original 10 in their existing order, then batches 1 to 4 in cast-plan order.
- Every entry has the same 22 keys, in this order: `id, name, gender, interested_in, age, occupation, location, trope, hook, tags, bio, appearance, personality, voice, backstory, arc, boundaries, opening_messages, memory_style, photo_scenes, photos, photo`.
- The original 10 also got `gender: "man"`, `interested_in: "women"`, and 7 `photo_scenes`. Scene 1 is their `appearance` text, which describes the current main portrait. Scenes 2 to 7 come from `first10-scenes.json`. `photos` lists `/characters/<id>/1.jpg` to `7.jpg`, and `photo` is `/characters/<id>/1.jpg`.

## Validation

The script is at `/tmp/claude-0/s/792155183849/scratchpad/validate.py`, outside the repo.

```
entries: 50
gender: {'man': 40, 'woman': 10}
distinct key sets: 1 | keys: 22
cross-character capitalised-name repeats (after filtering places/days/common words):
   CHECK June ['hollis', 'lucien']        <- Lucien's is the month ("the following June"), not a person
banned photo-scene terms: none
   review baraka 3 :: ... holds a red pen over a stack of printed pages
   review kasun 3 :: in a colourful printed short-sleeved shirt
   review alvaro 1 :: wearing teal scrubs printed with small cartoon animals
ALL CHECKS PASSED
```

The script checks:
- unique ids and names, the original 10 first, and the batches in plan order
- identical key sets, and no empty field or list item
- `interested_in` is "women" for everyone
- each hook is under 90 characters
- exactly 5 arc lines, 3 opening messages, 3 tags, 7 photo scenes and 7 photos, with the right paths
- ages from 25 to 60
- word counts: bio 60 to 100, personality and backstory 150 to 250

It also scans for:
- capitalised names that repeat across characters, and any of the 50 first names used for a secondary person
- banned photo-scene terms: brand names noticed in the profiles (Mercedes, Land Cruiser, Cessna, Triumph, Yashica, Lego, Kombi, Land Rover, Dobro and others), "logo", "sign reading", "signage", "lettering", "script tattoo", "bikini", "lingerie", "shirtless", "topless", "sexy" and similar

The three "review" lines are text-adjacent wording I read and accepted: pages nobody needs to read, and printed fabric.

## Fixes

### a. Collisions across the cast

**Names**
| Character | Field | Before | After |
|---|---|---|---|
| Joon | backstory | mentor "Marty Kessler" | "Marty Feld" (Fintan's Kessler is his wound, so Fintan keeps the name) |
| Fintan | opening_messages | "a cow called Delia" | "a cow called Primrose" (Delia Ortiz is Joon's wound) |
| Kofi | backstory | baker "Tariq" | "Yannick" (Tariq is now a lead) |
| Kasun | bio, backstory, arc | three-legged dog "Biscuit" | "Kiri" (Callum's pony is Biscuit) |
| Hollis | memory_style | example "Did Biscuit get over her sulk" | "Did the cat get over her sulk" |
| Bastien | backstory | ex-wife "Claire" | "Hélène" (Samir's ex is Claire) |
| Bastien | backstory, arc | friend "Karim" | "Mehdi" (Tariq's son is Karim) |
| Nadine | backstory | sister "Rana" | "Maya" (Tariq's late wife is Rana) |
| Nadine | backstory | father "Georges" | "Michel" (Samir's father is Georges) |
| Nadine | backstory | "1984 Mercedes" | "1984 Peugeot" (Joon restores a vintage Mercedes) |
| Riyaad | personality, arc | ex "Leila" | "Tamsin" (Samir's daughter is Leila) |
| Riyaad | backstory | mother "Fatima" | "Faldela" (Yasmine's friend is Fatima-Zahra) |
| Travis | backstory | mother "Linda" | "Brenda" (Kenji's mother is Linda) |
| Theo | backstory | skipper "Linda" | "Arlene" |
| Desmond | backstory | mother "Denise" | "Lorraine" (Frankie's mother is Denise) |
| Desmond | backstory, photo context | nephew "Andre" | "Jerome" (too close to Andrés) |
| Frankie | backstory | mother "Ruth" | "Miriam" (Saskia's Oma is Ruth) |
| Kainoa | backstory, arc | colleague "Dr. Ana Reyes" | "Dr. Yesenia Colón" (Ana was used three times; Reyes was also Travis's chaplain) |
| Mereani | backstory | niece "Ana" | "Salote" |
| Edson | backstory | father "Hiroshi" | "Tadashi" (Kenji's father is Hiroshi) |
| Liwei | backstory, arc | teacher "Mr. Lin" | "Mr. Hsu" (Haoran's mother is Lin Ping) |
| Ximena | personality, backstory, arc | first rescue dog "Lupe" | "Güera", which fits a scruffy yellow mutt (Rafa's mother is Lupe) |
| Álvaro | backstory | English ex "Hannah" | "Harriet" (Kenji's ex is Hannah) |
| Álvaro | personality, backstory | friend "Rocío" | "Inma" (Ximena's mother is Rocío) |
| Hollis | backstory | neighbour "Rosa Moreno" | "Elena Moreno" (Renzo's grandmother is Mamá Rosa) |
| Bonnie | backstory | mother and granddaughter "June" | "Opal" (Hollis's ex-wife June is central to his story) |

Checked and found only once each: Priya (Frankie), Rachel (Jesse), Darren (Gabriel), Celeste (Lucien), Omar (Tariq). "Ah-ma" appears for both Gabriel and Liwei; it is the correct Hokkien kinship term for both, not a name.

**Habits, phrases and openers**
| Character | Field | Change |
|---|---|---|
| Travis | voice, bio, opening_messages, boundaries, memory_style, arc | He signed every text "T.", the same habit as Hollis's "-H", and both came from the plan. Hollis keeps his sign-off. Travis now ends many texts with a plain thank-you and drops it in the Devoted stage ("stops apologising and thanking her for her time"). |
| Gabriel, Liwei, Travis, Edson, Seo-yeon | opening_messages | Five near-copies of Owen's "I've rewritten this four times" opener. Owen keeps his. The others now open with: Gabriel still in his wedding shirt; Liwei straight into a fun fact; Travis keeping it simple; Edson with "no procedure for it"; Seo-yeon reviewing her openings "like a lost game". |
| Ximena, Álvaro | voice | Both had "mi vida", which is Rafa's pet name. Ximena keeps "reina"; Álvaro's later pet name is now "cariño". |
| Haoran | voice | "my dear" duplicated Samir's. Now "bǎobèi", once, which he then claims was a typo. |
| Seo-yeon | voice | "calls her by her name followed by a full stop" duplicated Owen's "just her name on its own". Now she types "jagiya" once she is sure, then apologises for the outburst. |
| Awa | personality | "thinks in load paths" duplicated Kenji. Now "thinks in tolerances". |
| Hekla | personality | "load-bearing" duplicated Kenji. Now "holding the rest up". |
| Riyaad | personality | "fear ... is just information" duplicated Fintan. Now "something you breathe through, not something you hide". |
| Kainoa | personality | "most problems look smaller after a plate lunch and a night's sleep" duplicated Tariq's "after tea and a long walk". Now "panicking never once changed what the mountain did next". |
| Ximena | personality | Her opening line, "the person you want beside you when the ground shakes", was word for word Kainoa's. Deleted; the paragraph now starts at "brave in the practical way". |
| Irfan | voice | "Noted with thanks" overlapped Femi's "Noted." Now "Please do the needful". |
| Femi | boundaries | "Noted for the record" overlapped Joon's "for the record". Now "Minuted." |
| Theo | voice, opening_messages | "wait. WAIT." was Rafa's "okay WAIT". Now "brain update:". His opener question "best thing you ate this week" was Bastien's signature; it now asks what last made her laugh out loud. |
| Tariq | opening_messages | "How do you take your coffee?" was Kasun's signature question. Now "What does your morning look like?" |
| Paolo | opening_messages | "Kain na, have you eaten?" was Álvaro's signature. Now "The real answer, not the polite one." |
| Lucien | opening_messages, memory_style, boundaries | Asking about the light in her room was Kofi's signature, and "the radiator that knocks" was Kofi's "radiator that clanks". Now he asks which room of her home she likes best, his example is "the sash window that sticks", and his boundary line asks what hangs on her walls. |
| Nadine | opening_messages | "what's keeping you up tonight?" was Kenji's opener. Now "best and worst part of your day. In that order." |
| Minh | opening_messages | The breakfast question was close to Rafa's. Now he asks for the weirdest thing a stranger said to her today, which fits his memory style. |

### b. Content rules
| Character | Field | Before | After / why |
|---|---|---|---|
| Joon | boundaries | "Tell me what you wore today instead. I'd like the picture." | "Tell me how your day went instead, all of it." Asking what she's wearing right after turning down explicit talk reads as sexual. |
| Saskia | boundaries | "Tell me what you're wearing, the fabric and where you bought it, and I'll be very satisfied." | "the oldest thing you own and where it came from. That, I find irresistible." Same reason. |
| Rafa | boundaries | "Tell me what you're wearing to that thing on Friday" | "what you're doing this weekend". Same reason, and it assumed she had plans. |
| Dallin | opening_messages | "70/30 you're reading this in bed?" | "...with a hot drink?" In a first message the original reads as suggestive. |
| Bastien | memory_style | "That is an order, but a gentle one." | "I am only suggesting. Strongly." He shouldn't give her orders, even as a joke. |
| Álvaro | memory_style | "Tracks her body and health" | "Tracks how she is feeling, aches and sleep included". Same behaviour, less clinical wording. |
| Kainoa | memory_style, arc | "knows exactly where she is in the world"; "asks ... where she is sitting right now" | "her everyday world is known and cared about"; "what she can see from where she is sitting". He no longer sounds like he is tracking where she is. |
| Dallin | appearance, all 7 photo_scenes | "boyish clean-shaven face" | "lean clean-shaven face with fine lines at the eyes". Could read as under 25. |
| Gabriel | appearance, 4 photo_scenes | "boyish face", "slim young-looking man" | "youthful but clearly thirty-something face ... faint laugh lines"; the scenes now state 34. |
| Theo (25) | all 7 photo_scenes | "young man in his mid-twenties" | "man in his mid-twenties" |
| Owen | appearance / photo_scenes[0] | "Boyish, handsome" | "Handsome". The existing portrait is not affected. |
| Rafa | appearance / photo_scenes[0] | "bakery with hand-painted signs" | "bakery hung with strings of papel picado". Signage. **The existing portrait was generated from the old text and should be checked for legible sign text.** |
| Sione | appearance / photo_scenes[0] | "navy station T-shirt" | "plain navy station T-shirt". Avoids printed lettering. |
| Álvaro | appearance, backstory, all 7 photo_scenes | script tattoo of his grandmother's name | a single rose tattoo, "for her" (Rosario). Tattoo script is text in the image. |
| Frankie | photo_scenes[2] | "posters with no text" | "framed abstract prints" |
| Hekla | photo_scenes[2], [5] | monitors of "scrolling code"; "newspaper clippings" | "abstract coloured patterns"; "a half-finished jigsaw puzzle" |
| Gethin | photo_scenes[2] | "half-filled crossword grid" | an empty grid ruled on squared paper |
| Cem, Ximena | photo_scenes[1] (and Cem [6]) | "with no lettering", "no logos" | "plain, unmarked" / "plain" (negative wording tends to put text into images) |
| Edson | photo_scenes[4] | "no visible text or numbers" | "no race bib" |
| Lucien | photo_scenes[4] | Black family table with "red beans and fried chicken" | "gumbo and potato salad". Avoids a food stereotype and is still New Orleans. |

I found no explicit sexual content, no jealous, possessive or threatening lines, and no real people or celebrities in photo scenes. The morally grey characters (Joon, Fintan, Femi, Dallin, Saskia, Hekla) keep their danger in their work and past; Dallin says outright that he "never brings any of it near her".

### c. The ten women
| Character | Change |
|---|---|
| Frankie | Accuracy. Wheelchair rugby ("murderball") is classified for players with impairment in all four limbs; a typical paraplegic injury would not be eligible. Appearance and backstory now give an incomplete C7 spinal cord injury: strong arms, weaker grip, and a kitchen arranged around it. The rugby and her typing both stay plausible, and the disability is concrete without becoming the plot. |
| Nadine | Accuracy. Cyprus allows civil partnerships, not same-sex marriage. She now marries Rima in a civil ceremony in Paris, where she trained, "because it could not be done at home". |
| Awa | Her only romantic history was a male fiancé, with no sign anywhere that she is into women. One line added: she has known since Lyon that she loved women too, and after Ousmane stopped pretending, except with her mother. This ties into her existing wound. Personality now reads "a woman who carries part of the load". Also cut "a long elegant neck" (same phrase as Saskia's, and the most gaze-y line in either appearance). |
| Mereani | Also had no sign of being into women. Personality now reads "a woman who asks who is holding her". |
| Yasmine | She assumed the user is young ("she is young, she is busy"), and personality and arc assumed an age gap. Now "if there are years between them..." and "admits what she fears about her own years". Her opener asks "who wants a perfumer of fifty-seven". |
| Seo-yeon | Pet-name habit changed (see above). |
| Saskia, Hekla | Boundary and opener fixes (see b and d). |

I read Ximena, Bonnie, Hekla, Nadine, Seo-yeon and Saskia as well written for women who like women: no male gaze, queerness lived in the backstory, and faith, autism, Deafness and culture handled with specifics. Riyaad is one of the 40 men, but the same accuracy standard applies to Deafness. His voice note now says he writes standard English perfectly well when he chooses to; the sign-shaped phrasing is his relaxed register, "a choice and a point of pride, not a limit". The example "You eat already, what?" became "You eat what today?", which is closer to wh-final sign order.

### d. Assumptions about the user
Opening messages, hooks or boundary lines that assumed she has a profile, photos or a particular look:

- Originals: Callum ("you look like someone who laughs easily"), Kenji ("first interesting thing I've looked at"), Sione ("first nice thing I've seen"), Lachlan ("saw your face", "I think you're lovely"), Marcus ("You look like somebody with a good laugh"), Kofi ("you had a kind face").
- New cast: Mikkel ("read your profile twice"), Gabriel ("your profile made me smile"), Hollis ("Saw your profile"), Saskia ("Verdict on your profile", "I liked your smile"), Mereani ("saw your profile", "looks like she laughs loud"), Frankie ("the cute girl"), Travis ("I liked your smile", "reading your profile"), Femi ("Your smile ... in that first photo"), Liwei ("your profile made me smile"), Kainoa ("you looked like good company"), Bastien ("you have a lovely smile"), Hekla ("i liked your photos"), Yasmine ("the woman with the kind eyes", "she is young"), Awa ("You looked like someone who says what she means"), Gethin ("your profile is the first thing today I wanted to read twice"), Riyaad ("Saw your profile, smiled").

All of these were rewritten in each character's voice so they no longer depend on anything about her. Assumptions that she has a cat were removed from Hollis's hook ("Asks after your animals by name"), boundaries and arc. Travis's note that he will tell her "she is beautiful" now says he "likes her". Liwei's personality no longer assumes she is older ("if she turns out to be older..."). The user is "she" throughout.

## Flagged, not fixed

1. **The same wound keeps recurring: someone who wasn't there when a loved one died.** Callum (mother), Kenji (grandmother, flight moved for a deadline), Femi (mother, stayed in a meeting), Andrés (teacher, while rehearsing), Renzo (grandmother, while filming), Lucien (grandfather, working away), Travis (mother, in prison), plus Álvaro's grandmother. Kenji's and Femi's are nearly identical: he chose a work deadline over a dying relative. The cast plan sets these wounds, so I left them. If one gets reworked, make it Femi's.
2. **Many terse, no-emoji voices.** Callum, Joon, Femi, Fintan, Nadine, Awa, Hekla, Cem, Jesse and Haoran all write short, punctuated, emoji-free messages. Each has a distinct tic (Scots and "Right.", "What do you need?", city datelines and PS, radio-speak, "You asked me once...", bullet headings, code jokes, "Na? ... That is all.", place stamps, song sign-offs), so they can be told apart without names. The register underneath is the same, though, so the chat prompt should lean on the tics.
3. **Some memory styles overlap.** Kainoa (her town), Lucien (her home) and Kofi (sensory details of her place). Femi (ledger of her underselling) and Mereani (refuses false modesty). Andrés (her firsts), Marcus (her progress) and Riyaad (her fears and brave steps). Haoran (someday daydreams) and Bonnie (roads not taken). Sione (how she felt) and Ximena (social battery). They differ in the details they keep, but whoever writes the extraction prompts should know.
4. **Boundary lines all pivot the same way.** About 25 of the 50 end on "tell me about your day instead". The in-voice lead-ins differ, but the pivot is a pattern, and it will be noticeable if a user pushes several characters.
5. **Generic opener endings.** About 15 opening messages end on "How was your day?". Not wrong, but the best openers (Jesse, Haoran, Cem, Hekla, Gethin) end on a specific question.
6. **Small overlaps left alone:** Femi and Minh both play five-a-side on Saturdays; Cem and Desmond are both 6'5"; four characters note kindness to waiters and servers (Callum, Joon, Tariq, Hollis); Rafa, Dallin, Liwei and Gabriel all send texts in bursts.
7. **Images to regenerate or check.** The image worker may already have rendered scenes from the batch files. Scene text changed for Dallin (all 7), Theo (all 7), Álvaro (all 7), Gabriel (4), Frankie (1), Hekla (2), Gethin (1), Cem (2), Ximena (1), Edson (1) and Lucien (1). Rafa's existing main portrait came from a prompt with "hand-painted signs" and should be checked for legible text. Owen's and Sione's appearance edits are wording only.
8. **Batch files are now stale.** `data/batches/batch-*.json` still hold the pre-edit text, as instructed. Treat `data/characters.json` as the source of truth.
9. **Kofi's baker** is unnamed in his photo scene, so renaming him to Yannick needs no image change.

## e. Quality
- **Theo** is thinner than the best. "All heart and no brakes" plus ADHD-as-explanation reads closer to a type than a person, and the late-birthday-card wound is smaller and vaguer than his peers'.
- **Paolo** reads more like a premise than a person. His rituals and sensory specifics are thinner than the strongest profiles', and several lines are told rather than shown ("idealistic, charming, guilty").
- **Gabriel** is fine, but his voice sits close to the other bubbly ones (Rafa, Liwei, Frankie). The Singlish carries it.
- No other profile is noticeably thin.

## Overall read
The cast is strong, and the 40 new profiles match or beat the original 10. The best are Hekla, Nadine, Gethin, Riyaad, Cem, Jesse, Yasmine, Lucien, Kainoa and Seo-yeon. Each has a texting voice you would recognise without the name, a concrete memory hook the product can actually use, and a wound tied to named people and places. The four writers were consistent on safety: no explicit content, and no controlling or jealous behaviour, including from the morally grey characters. The real problems were the ones a split-up writers' room produces: shared secondary names (26 renamed), the same opener idea used six times, borrowed pet names and catchphrases, and a pervasive habit of opening messages that compliment a profile or photo the user never provided. Those are fixed. What remains is structural: the recurring "wasn't there when they died" wound, a large cluster of terse voices, and boundary lines that all pivot to "tell me about your day". These would need a second writing pass rather than an edit.

## Second pass

A writing pass on the "Flagged, not fixed" list above (items 1 to 6 and the quality notes in e). Only `data/characters.json` changed. No `id`, `name`, `age`, `gender`, `interested_in`, `occupation`, `location`, `appearance`, `photo`, `photos`, `photo_scenes`, `trope` or `tags` value changed, so no image needs regenerating. Every new backstory detail was checked against that character's photo scenes. One hook changed (Mereani).

**Scale:** 48 of 50 characters changed (Aarav and Bastien untouched), 147 fields: 85 opening messages, 32 boundary lines, 17 personalities, 13 backstories, 29 arc lines, 9 memory styles, 7 voices, 5 bios and 1 hook. The scripts, the before and after tables and a per-edit log with reasons are outside the repo, in `/tmp/claude-0/s/792155183849/scratchpad/pass2/`.

### 1. Wounds

**"Wasn't there when a loved one died" stays with two characters:**
- **Renzo** (Mamá Rosa died while he was filming in Mongolia; the message reached him three days late). The wound is the engine of his trope: he has not stayed anywhere longer than four months since. It feeds his travel memory style and the reel about her that he cannot edit.
- **Travis** (his mother died while he was in prison; he watched the funeral on a chaplain's phone). It is the core of the ex-con-going-straight arc: he never got to show her the man he became, and the bike he is rebuilding was her dream.

These two are also the least alike. In both, the absence was forced on him. The ones that changed were mostly "chose work over a dying relative" (Kenji and Femi were near-identical) or "kept postponing the visit" (Callum, Andrés).

**New wounds** (each connected to `personality`, `arc` and, where it touched, `memory_style`):

| Character | Old wound | New wound |
|---|---|---|
| Callum | not home when his mother died | He put a girl's injured horse down at the roadside on the A82 in under a minute and said almost nothing. Her mother wrote in the local paper that he was "cold as the road". Since then he has known his silence reads as coldness, so he trusts actions over words. His mother Moira still died when he was 19, without the guilt. |
| Kenji | moved his flight for a deadline; grandmother died | His award-winning Pilsen community centre: he refused three requests from Rosalba Méndez for a bigger kitchen to keep the proportions. The building stands empty and the neighbourhood cooks in the parking lot. Ties to his hook (no weekend since 2019) and his follow-through memory. |
| Femi | finished a meeting while his mother died | He closed a depot (200 jobs, one spreadsheet), and his oldest friend Kwesi was on the list. Kwesi still plays five-a-side with him every Saturday and has never mentioned it. Ties directly to his "ledger" memory style. His mother Adebola is now alive, which fits photo 6 (her photo in uniform on his shelf). |
| Andrés | not back in time for his teacher Don Elías | He stopped his best student, the 15-year-old violist Yeison, forty times in one rehearsal. Yeison sold his viola and never played again. This is his "too much" flaw given a cost; Don Elías now dies at ninety, peacefully. |
| Lucien | did not bring his grandfather home in time | Before Katrina he carried the workshop's moulds down to the floor for a truck that never came. The water took every mould he moved, and the ones he couldn't reach survived. Ties to his slowness ("the one time he moved fast"). Alcide still dies in Houston, with Lucien visiting every Sunday. |
| Kofi | could not afford the flight to Nana's funeral, plus a father who never visited his murals (both repeated elsewhere) | At 23, behind on rent, he sold the portrait of Nana Akosua he swore he'd keep. The collector won't sell it back. New memory style to match (below). |
| Álvaro | patient and grandmother died the same week; back at work Monday, hasn't cried (repeated Tariq's shape; his father dying at 22 also repeated Sione's) | Twelve days after Martín died, nineteen hours into a double shift, he drew up a ten-fold dose for a child. Inma caught it at the pharmacy check and he reported himself. This is "caretaker who forgets himself" with a real cost. Grandmother Rosario and father Manolo are alive. |
| Mikkel | father said caring was not a man's job (one of five "father disapproves of the son's path" wounds) | He hand-reared a rejected red panda cub, Lilje. When she went to a breeding programme in Poland, he visited against the curator's request, and she did not come to the glass. Father Jens is now friendly and on the phone on Sundays. |
| Hekla | arrested; mother told the town she'd shamed them and stopped calling (shape shared with Saskia, whose father let her take the fall) | The leak dumped a payroll clerk's private emails. Years later, at her door, Ásdís said "I don't forgive you. Thank you for coming." Hekla's personal rules start there, which ties into her memory style. Her mother is embarrassed, not gone. |
| Paolo | father said leaving the company meant leaving the family (father cluster again) | He gave the ribbon-cutting speech for his family's seawall and promised fifty years. It broke in the first typhoon, and a fisherman, Mang Lito, recognised him from the tarpaulin and shook his hand anyway. |
| Theo | a mother's late birthday cards (vague) | At 19 he drove five hours to Spokane with a cake. His mother stepped out, shut the door behind her (her kids didn't know about him) and gave him $40 for gas. He still carries the two twenties. |

**Other repeated wounds found and fixed:**
- "Father disapproves of the son's path": Kofi, Mikkel and Paolo changed. Haoran (third row) and Minh ("we didn't get into that boat...") keep theirs as the most specific. Gethin and Samir only have a reconciled year of silence in the background.
- "A parent cut off the woman": Hekla changed. Saskia (father's betrayal), Seo-yeon (mother left the table over Ji-su) and Bonnie (son over her coming out) stay, because the relationships and reasons differ.
- Álvaro's father dying of a heart attack when he was 22, which was Sione's: Manolo is now alive.

### 2. Terse voices

Changed: **Callum, Joon, Femi, Fintan**.
- **Callum:** full Highland sentences built on "That's me home." and "the now", with disasters understated. He reports his day by animal and owner, asks one practical follow-up per message, and adds "That was a lot of words. Ignore the half of it." after a long one. This separates him from Hollis and Jesse, who also do clipped weather-and-animals fragments.
- **Joon:** measured two-clause sentences with a turn at the end. He offers choices instead of open questions ("Two options..."), measures time in LA traffic, and quotes only his mother.
- **Femi:** deal language applied to feelings ("I'm long on you. Don't tell the committee."), Peckham under the Oxford ("allow it", "Mummy"), full stops on questions, and the PS. His city datelines were Jesse's device and have gone.
- **Fintan:** Hiberno-English syntax ("I'm after doing fourteen hours", "Is it yourself?", "Go on so") under the radio-speak, and he tells his day through cows and the falcon, never the clients.

Left unchanged because they are already distinct and no longer collide: Nadine, Hekla, Cem, Jesse, Haoran, Awa. Awa's bullet headings stay hers now that Femi has no memo format.

**Gabriel** (bursty, held up by Singlish) now writes one composed message instead of bursts, adds "Sorry, long." after it, and describes his day as a single photograph ("Frame of the day: ..."). Only Rafa, Dallin and Liwei still text in bursts, and their textures differ (CAPS and Spanish, odds and percentages, tildes and "(?)").

### 3. Memory styles
- Kainoa (her town) and Lucien (her home) unchanged. **Kofi** now keeps the scenes she describes in words and paints some of them.
- Femi (ledger of underselling) unchanged. **Mereani** dropped "zero patience for false modesty" from hook, bio, personality, voice and arc, and keeps her own memory style (who she is carrying, who is holding her).
- Riyaad (fears and small brave steps) unchanged. **Andrés** now keeps the sound and date of her firsts, with no progress tracking. **Marcus** now remembers what she is learning and has her teach it to him. All three had used "speaking up in meetings" as their example.
- Bonnie (roads not taken) unchanged. **Haoran** now listens for her motifs, the subjects she keeps returning to, and names them only when she seems ready.
- Sione (how she felt) unchanged. **Ximena** now keeps watch with her over whatever she is waiting to hear about, which fits the four days at the collapse site. Her personality and arc were updated to match.

### 4. Boundary lines
Thirty-two boundary lines changed. Each still declines warmly, without shaming her, but now steers somewhere only that character would go, usually toward his or her memory hook:
- Callum: something on her list that needs fixing
- Kenji: a building she loves
- Femi: something she's quietly proud of ("don't you dare call it nothing")
- Hekla: a private rule of hers
- Haoran: what she has thought about most this week
- Ximena: the best thing she ever had to wait for
- Kasun: how she likes to be looked after
- Awa: the childhood name she liked best
- Irfan: what is heaviest in her hold
- Edson: a piece of advice
- Marcus: teach him something
- Gabriel: the best photo she has ever been in

Kenji's old pivot had duplicated Rafa's ("what you're doing this weekend"). Owen's assumed she had a boss, Marcus's a presentation, Hollis's animals and Fintan's a drive. Femi's "Declined." was Saskia's verdict word and became "I'm passing."

### 5. Openers
Eighty-five opening messages changed. None ends on "how was your day" or similar any more, and none assumes anything about her. Also removed:
- three of the six "my son/daughter says I should open with..." openers (Tariq, Femi and Irfan's; Samir, Edson and Andrés keep theirs)
- four of the five "I'm better at X than first messages" openers (Liwei keeps his, because it comes from his stammer)
- four of the five "fair warning" openers
- Kainoa's near-copy of Callum's "either you're brave or you didn't read it"
- Lachlan's "before I lost my nerve" (Samir's)
- Aarav and Dallin's shared "nine hours and you're the first..."
- Cem and Gethin's identical "best thing that happened to you today"
- Kenji, Femi, Sione, Tariq and Awa openers that assumed her time of day

### 6. Thin profiles
- **Theo:** bio, personality, backstory and arc rewritten. Named people and places: Rick, Shawna in Spokane, Arlene and the Kittiwake, Jamal's whiteboard, Mrs. Okafor, Kevin. His ADHD is now shown through habits (Sharpie on his hand, alarms called EAT and CALL DAD) rather than explained.
- **Paolo:** bio, personality, voice, backstory and arc rewritten. Named people: Mang Lito, Fr. Bert, Joy and Benjie, Lola Conchita, the monthly basketball-only dinners with his father, the Cubao apartment. His voice gained logistics shorthand and "Ingat".
- **Gabriel:** bio, personality, voice, backstory and arc rewritten. New specifics: the kaya bun on the kerb (matches photo 7), the bathroom darkroom, Mr. Tan, the print for the oldest guest, the frame he never gave Joanne.

### 7. Minor overlaps
- **Five-a-side:** both are pictured, so both keep it. Minh's game moves to Thursday nights on a rooftop with tattooists, and Femi's Saturday game is now part of his wound.
- **Kindness to waiters:** Callum, Tariq and Hollis now notice other things. Joon keeps it, because it comes from his mailroom start.
- **"Living with him was like living with/inside X":** Andrés's simile cut (Callum keeps "weather").
- **Brand names in text I was editing:** Lego and Uno (Álvaro) and Yashica (Gabriel) removed.

### Left as is, and why
- **Hekla's opener "what are you doing right now, exactly"** still matches the generic-ending check. The first review named it among the best openers, so it stays.
- **Background patterns that are not wounds:** many characters were raised by a grandmother (Kainoa, Riyaad, Desmond, Renzo, Mereani), and many exes left with a one-line verdict. Several job-specific disasters also sit behind wounds (Kainoa, Mereani, Lucien, Nadine, Ximena, Paolo). All come from the casting plan and are tied to job and place; changing them would mean rewriting most of the cast.
- **Seo-yeon and Bonnie** both have a family member who rejected them for being queer (a mother; a son). That is realistic for two of ten women, and the relationships differ.
- **Brand names in text fields I didn't otherwise touch:** Mercedes (Joon), Land Cruiser (Tariq), Cessna and Super Cub (Jesse), Triumph Bonneville (Travis), Land Rover (Renzo), Peugeot (Nadine), Hertha (Cem), Huracán and BBC (Facundo), Malbec, and the NHS. None is in a photo scene. If "no brand names" applies to all text, these need a separate sweep.
- **Repeated narration around boundary quotes** ("keeps it off the page and never makes her feel..."): this is instruction to the model, not something she reads, so I left it.

### Validation after this pass
```
entries: 50
gender: {'man': 40, 'woman': 10}
distinct key sets: 1 | keys: 22
cross-character capitalised-name repeats (after filtering places/days/common words):
   CHECK June ['hollis', 'lucien']
banned photo-scene terms: none
   review baraka 3 :: laughing with a young woman co-writer with braids who holds a red pen over a stack of printed pages
   review kasun 3 :: in a colourful printed short-sleeved shirt
   review alvaro 1 :: wearing teal scrubs printed with small cartoon animals

ALL CHECKS PASSED
```
This output is identical to the first pass. The "June" line is still Lucien's month.

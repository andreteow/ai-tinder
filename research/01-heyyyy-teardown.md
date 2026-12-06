# heyyyy ("Heyyyy: Stories that text back") teardown

Research date: 2026-12-06. Web research only; the app itself was not installed or tested.

Conventions:
- Every claim carries a source link. "UNVERIFIED" means I could not confirm it from a source I could read.
- Access limits: X (tweet, replies, quote tweets) returned HTTP 402, a nitter mirror returned 451, TikTok and Google Play pages returned empty shells, AppBrain and StartupHub returned 403. Content from those is reported only via search-result snippets or secondary coverage, and is flagged as such.
- Third-party revenue and download figures are model estimates, not reported financials.

## Bottom line

- heyyyy is a "fake Tinder" for fiction: swipe on photo-realistic AI characters, match, then text them in an iMessage-style chat, with gems and cooldowns gating the conversation. It is closer to a dating sim/otome game than to a pre-written interactive story app.
- The $80M figure is an annualized run rate from the founder's own chart, with December labelled "projected"; the last complete month (November) is $70M. Nothing is audited.
- Store-tracker estimates are lower but not wildly so: about $3.13M for October 2026 (Diandian) against the roughly $4.67M/month the founder's chart implies for October. Trackers do not see the company's web shop.
- The audience appears to be mostly women, acquired via BookTok / "book boyfriend" positioning and very heavy paid creative volume (about 6,900 unique ads).
- The weak points are loud and consistent: price, cooldowns, and memory loss in long relationships. Written App Store reviews average 3.2/5 even though the star rating is 4.6 to 4.7.

## 1. Product

**What it is.** A swipe-and-match app in which every profile is an AI character; after a match the character sends the first message and the relationship unfolds over days in one-on-one text chat. Sources: [Sulat](https://news.sulat.com/2026/12/06/heyyyy-agent-fleet/), [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/), [36Kr](https://eu.36kr.com/en/p/4003111544688777).

**Positioning copy.** Store subtitle: "So real, you'll catch feelings". The listing stresses "No predetermined routes" and "No correct answers", and characters who have opinions, can disagree, and can leave. Source: [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236). The company site calls it interactive fiction with backstories, mysteries, arcs and different endings: [heyyyy.ai](https://heyyyy.ai).

**Core loop** (assembled from third-party teardowns, not first-hand):
1. Swipe character cards (pass / like / Super Like); free daily swipes are capped. [36Kr](https://eu.36kr.com/en/p/4003111544688777)
2. Match; the character messages first. [Yunyingpai](https://www.yunyingpai.com/news/1069072.html)
3. Free-text chat. AI-suggested replies are deliberately absent, so the user types every message. [36Kr](https://eu.36kr.com/en/p/4003111544688777) (One UI teardown notes some chats show three stacked choice buttons: [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/).)
4. The character "goes offline" after a handful of messages; wait about 8 hours or pay 50 gems to bring them back. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/), [36Kr](https://eu.36kr.com/en/p/4003111544688777)
5. Relationship level rises with chat and unlocks more private information. [36Kr](https://eu.36kr.com/en/p/4003111544688777)
6. "Dates": randomly triggered choice-based text scenes that end in a success/failure judgment based on compatibility. [36Kr](https://eu.36kr.com/en/p/4003111544688777)
7. Re-engagement pushes about profile views, likes and favourites, simulating people waiting for you. [36Kr](https://eu.36kr.com/en/p/4003111544688777), [Yunyingpai](https://www.yunyingpai.com/news/1069072.html)
8. A "Vibe" radar chart / six-dimension personality analysis of the user built from chat history, with more unlocked at higher levels. [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/), [Yunyingpai](https://www.yunyingpai.com/news/1069072.html)

**Onboarding** (per [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/), 68 screens captured; date of capture not stated):
splash → Sign in with Apple/Google with age and terms disclaimer → tracking (ATT) prompt with a pre-explainer → interested in Men / Women / Both → value-prop slides → name → own gender (Male / Female / Non-binary) → birthday with zodiac reveal → photo and bio → 150 free gems welcome gift → "It is a MATCH" plus notification prompt → first chat.
[Yunyingpai](https://www.yunyingpai.com/news/1069072.html) adds an 18+ gate, a notice that all characters are fictional, and that the AI rates the user's appearance from their avatar.

**Characters and genres.**
- Photo-realistic AI-generated faces, not anime. [aicompanionguides](https://aicompanionguides.com/blog/heyyyy-ai-review-2026/), [36Kr](https://eu.36kr.com/en/p/4003111544688777)
- Everyday personas (fitness coaches, baristas, medical students) plus fantasy ones; the Play description cites "thousands of characters" from surgeons and firefighters to aliens and shapeshifters. [36Kr](https://eu.36kr.com/en/p/4003111544688777), [AppGlint](https://appglint.com/app/google-play/ai.heyyyy.app)
- Discovery tabs: Swipe, Tropes, Genres, Community. [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/)
- Users can create custom characters (2 per month free, more with VIP). [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/)
- A July review found the roster leaned heavily male. [aicompanionguides](https://aicompanionguides.com/blog/heyyyy-ai-review-2026/)
- A full genre list is UNVERIFIED; I could not read the in-app Tropes/Genres tabs.

**Media.**
- Photos from characters: yes, paid (99 gems). Voice notes: yes, paid (50 gems). [36Kr](https://eu.36kr.com/en/p/4003111544688777)
- Users can send their own photos (15 gems) and generate "couple selfies" / date photos (199 gems). [Yunyingpai](https://www.yunyingpai.com/news/1069072.html); couple selfie shipped in v1.0.6 and v1.0.7 per [App Store version history](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236)
- Video: none. Voice or video calls: none. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/)
- NSFW images: none; text is partially uncensored / suggestive. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/). One App Store reviewer complains adult content is restricted: [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236)

**Ratings and category.** App Store: 18+, Entertainment. [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236). Google Play: Teen, Simulation. [AppGlint](https://appglint.com/app/google-play/ai.heyyyy.app), [Sulat](https://news.sulat.com/2026/12/06/heyyyy-agent-fleet/). The mismatch between stores is itself flagged as a concern by [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/).

**Tech.** A third-party directory, summarizing the privacy policy, says chat runs on OpenRouter and OpenAI models; the founder did not name models. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/), [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out). I did not read the privacy policy myself.

**Localization.** 12 languages; six added Sep 4, Spanish/Portuguese Oct 19, Italian/Polish Nov 10. [App Store version history](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236)

## 2. Company

| Item | Finding | Source |
|---|---|---|
| Legal entity | heyyyyAI Inc., Canadian federal corporation, incorporated 2026 | [SEC Form D](https://www.sec.gov/Archives/edgar/data/2145070/000091228226001053/0000912282-26-001053.txt) |
| Location | Richards St, Vancouver, BC | [SEC Form D](https://www.sec.gov/Archives/edgar/data/2145070/000091228226001053/0000912282-26-001053.txt) |
| People on the filing | Kenshi Arasaki (exec officer, director), Wing-Hei Wilkins Chung (exec officer, director), Zhenwang Yao (director) | [SEC Form D](https://www.sec.gov/Archives/edgar/data/2145070/000091228226001053/0000912282-26-001053.txt) |
| Prior company | A Thinking Ape (Vancouver, YC W08); Arasaki was CEO and co-founder | [YC](https://www.ycombinator.com/companies/a-thinking-ape) |
| Exit | Embracer Group (via DECA Games) acquired A Thinking Ape, announced 2020-11-18, about US$31M day-one price | [Embracer press release](https://www.embracer.com/wp-content/uploads/2022/11/Embracer-Group-acquires-A-Thinking-Ape-Entertainment-201118.pdf) |
| Prior product | Party in My Dorm (2010), a mobile social game; ATA began as a social chat platform | [Yunyingpai](https://www.yunyingpai.com/news/1069072.html) |
| Third founder | Yao: USTC automation degree, early iFlytek shareholder, SFU robotics PhD, former VP Growth at A Thinking Ape | [Yunyingpai](https://www.yunyingpai.com/news/1069072.html) (single source; UNVERIFIED beyond it) |
| Funding | Form D: US$10.5M sold to 1 investor, first sale 2026-08-07, "option to acquire" securities, Rule 506(b) | [SEC Form D](https://www.sec.gov/Archives/edgar/data/2145070/000091228226001053/0000912282-26-001053.txt) |
| Funding (other) | A second Form D for US$400K from six investors (first sale 2026-08-16); total about US$11.3M across filings | [Sulat](https://news.sulat.com/2026/12/06/heyyyy-agent-fleet/), [Yunyingpai](https://www.yunyingpai.com/news/1069072.html); I read only the $10.5M filing |
| Investor identity | UNVERIFIED; not named in any source I found | |
| Team size | "3 people", no contractors, per the founder only | [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out) |

**Agent setup (founder's description).** AI agent "departments" for marketing, ad creative, customer support, SEO, QA, product analysis and engineering, each with a Slack channel and memory; one agent builds other agents. The Slack screenshot shows channels including agent-creative-ops, agent-marketing-ops, agent-ugc-ops, agent-seo-ops, agent-customer-service, agent-llm-ops, agent-chat-qa, agent-product-performance and agent-new-agent. [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out), [Sulat](https://news.sulat.com/2026/12/06/heyyyy-agent-fleet/)

## 3. Monetization

**Subscriptions (US App Store):** Premium Weekly $7.99, Monthly $19.99, Quarterly $49.99, Yearly $144.99. [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236)

**Gem packs (US App Store):** 400 / $4.99, 900 / $7.99, 1,000 / $9.99, 2,500 / $19.99, 5,000 / $24.99, 6,500 / $49.99. [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236). A 1,100 / $7.99 pack is also listed by [Adapty](https://adapty.io/paywall-library/heyyyy/). The overlapping, non-monotonic packs (5,000 for $24.99 next to 6,500 for $49.99) suggest price testing or legacy SKUs; that reading is my inference.

**Web shop.** app.heyyyy.ai sells the same VIP tiers in USD and gem packs up to 150,000 gems for $499.99; store prices in France are higher (€22.99/month, €149.99/year). Struck-through "discount" prices are shown permanently. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/) (single source; I did not load the web shop).

**What subscribers get.** Gems, unlimited swipes and likes, longer chat time, "unlimited" messages. [Yunyingpai](https://www.yunyingpai.com/news/1069072.html). Replies per character are still capped under VIP per [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/), and a reviewer reports "only receiving 30 gems daily" while paying: [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone)

**Free tier and gem economy.**

| Mechanic | Value | Source |
|---|---|---|
| Signup gift | 150 gems | [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/), [36Kr](https://eu.36kr.com/en/p/4003111544688777) |
| Daily free gems | 5 | [36Kr](https://eu.36kr.com/en/p/4003111544688777) |
| Level-up reward | 2 gems | [36Kr](https://eu.36kr.com/en/p/4003111544688777) |
| Free messages | About 23 total, then muted 24h (one tester); reviewers cite 20/day and 5 to 7 per character before "offline" | [36Kr](https://eu.36kr.com/en/p/4003111544688777), [iloveai.chat](https://www.iloveai.chat/apps/heyyyy/) |
| Cooldown | 8h per character (reviewers also report 12h and 24h) | [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/), [iloveai.chat](https://www.iloveai.chat/apps/heyyyy/) |
| Bring character back online | 50 gems | [36Kr](https://eu.36kr.com/en/p/4003111544688777) |
| Receive a photo | 99 gems | [36Kr](https://eu.36kr.com/en/p/4003111544688777) |
| Receive a voice message | 50 gems | [36Kr](https://eu.36kr.com/en/p/4003111544688777) |
| Send own image | 15 gems | [Yunyingpai](https://www.yunyingpai.com/news/1069072.html) |
| Date / couple photo | 199 gems | [36Kr](https://eu.36kr.com/en/p/4003111544688777) |
| Guaranteed match | 70 gems | [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/) |

At the 400 / $4.99 pack rate a single received photo costs about $1.24; at 5,000 / $24.99 about $0.49 (my arithmetic from the figures above).

**Paywall placement.** Overlay paywalls ("Unlock Pro") rather than a hard gate; a weekly-vs-monthly comparison screen and a monthly-vs-quarterly screen with bonus gems on the quarterly plan. [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/)

**Trial.** No free-trial offer is mentioned in any source I read ([Adapty](https://adapty.io/paywall-library/heyyyy/), [aicompanionguides](https://aicompanionguides.com/blog/heyyyy-ai-review-2026/)). Whether an intro offer exists on the live paywall is UNVERIFIED. The onboarding flow does not appear to hard-paywall before the first chat ([ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/)).

## 4. Traction

### The claim
Posted by Kenshi Arasaki (@arasakik) on 2026-12-04. Headline as shown in the tweet's own search title: "$0 to $80M run rate in 7 months, profitable, with 3 people and a fleet of AI agents". Opening lines: "My AI entertainment startup launched 7 months ago. We just crossed an $80M run rate and we're profitable." [tweet (title/snippet only; page returned 402)](https://x.com/arasakik/status/2128980687449702489), quoted in [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out)

Wording matters:
- He says "run rate", not ARR. Others (Garry Tan: "annualized run rate"; one quote tweet: "$80M ARR") rephrased it. [Garry Tan](https://x.com/garrytan/status/2128996104624832709), [shirish](https://x.com/shiri_shh/status/2129172826506788865)
- His chart of annualized run rate by month in 2026: Apr $0.1M, May $3M, Jun $8M, Jul $14M, Aug $29M, Sep $53M, Oct $56M, Nov $70M, Dec "$80M+" labelled projected. [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out)
- Growth was about 83% Aug to Sep, 6% Sep to Oct, 25% Oct to Nov. [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out)
- No profit figure, model cost, ad spend, gross-vs-net-of-store-fees definition, or iOS/Android/web split was given. [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out)
- He said revenue grew 25% over the summer while he was on parental leave. [Daily AI Brief](https://dailyaibrief.com/news/heyyyy-founder-80-million-run-rate-three-people-ai-agents-8zq4iPQg)

### Third-party estimates vs the chart

| Period | Third-party estimate | Founder chart, implied monthly (run rate / 12) | Source |
|---|---|---|---|
| July 2026 | about $0.5M | $1.17M | [36Kr citing AppMagic](https://eu.36kr.com/en/p/4003111544688777) |
| August 2026 | about $1.25M, after store revenue share | $2.42M | [36Kr citing AppMagic](https://eu.36kr.com/en/p/4003111544688777) |
| October 2026 | about $3.13M, global ex-mainland China | $4.67M | [Yunyingpai citing Diandian](https://www.yunyingpai.com/news/1069072.html) |
| October 2026 | about $1M | $4.67M | [Adapty](https://adapty.io/paywall-library/heyyyy/), [Superwall paywallscreens](https://www.paywallscreens.com/apps/heyyyy-stories-that-text-back-mobile-paywall-1658) |
| Undated | $2.7M revenue, 200k installs (period not stated) | n/a | [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/) |
| Launch to Nov 3 | $8.62M cumulative; 2.44M downloads | about $13.6M Apr to Oct | [Yunyingpai citing Diandian](https://www.yunyingpai.com/news/1069072.html) |

Reading (my inference): the better trackers put store revenue at roughly 50 to 65% of what the chart implies. Possible reconcilers are gross-vs-net of store fees, web-shop revenue that trackers cannot see ([Sulat](https://news.sulat.com/2026/12/06/heyyyy-agent-fleet/)), and tracker error. None of this is confirmed. Sensor Tower and Appfigures figures specifically: UNVERIFIED, none found.

Cumulative tracker revenue over downloads is about $3.50 per install ($8.62M / 2.44M; my arithmetic).

### Store metrics (snapshots differ by source and date)

| Metric | Value | Source |
|---|---|---|
| iOS release | 2026-04-10 | [Superwall paywallscreens](https://www.paywallscreens.com/apps/heyyyy-stories-that-text-back-mobile-paywall-1658) |
| US App Store rating | 4.7 from 6.6K ratings | [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236) |
| US App Store rank | #80 Entertainment (my fetch); #89 on Dec 6 per i10x; #74 on Nov 8 and #90 on Nov 22 per Adapty | [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236), [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out), [Adapty](https://adapty.io/paywall-library/heyyyy/) |
| iOS written reviews | 3.2/5 across 775 written reviews; 14.9K total ratings at 4.6 (appears to be a broader count than the US page) | [mwm.ai](https://mwm.ai/apps/heyyyy-stories-that-text-back/6761748236) |
| Google Play installs | 1,000,000+ | [AppGlint](https://appglint.com/app/google-play/ai.heyyyy.app), [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out) |
| Google Play rating | 4.5 from about 21.7K | [AppGlint](https://appglint.com/app/google-play/ai.heyyyy.app) |
| Play ratings growth | 12,310 (Nov 1) to 21,452 (Dec 6) | [IndieTower](https://indietower.com/apps/android/ai.heyyyy.app) |

Conflicts I could not resolve: IndieTower also shows "100K+" installs and 8,679 ratings in one panel and a "#20 top grossing games in China" rank that looks wrong for a Google Play app. Search snippets of a StartupHub article cite 282 App Store ratings on Dec 5, which contradicts the 6.6K on the US page; I could not open that article (403). Treat these as UNVERIFIED.

### Marketing
- **Paid ads:** about 31,000 ad placements, 6,891 unique creatives, from launch to Nov 6, 2026, mostly US, Canada, UK, using AI-generated realistic human faces. [Yunyingpai citing Guanguangda](https://www.yunyingpai.com/news/1069072.html)
- **Ad platforms:** device advertising ID collected for Meta, Google Ads and TikTok campaigns. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/). App Store privacy label confirms "used to track you: Identifiers, Usage Data". [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236)
- **Ad spend:** UNVERIFIED; no figure anywhere.
- **TikTok (@heyyyy.app):** 11.8K followers per search snippet; bio pitches "learn about yourself by dating people who don't exist"; posts tagged #booktok, #darkromance, #bookboyfriend with captions like "there's an app where your book boyfriend texts back". [TikTok profile (search snippet only; page did not render)](https://www.tiktok.com/@heyyyy.app)
- **Top videos, view counts, creative breakdown:** UNVERIFIED; I could not load TikTok.
- **Creator content:** book-community creators post about it (handles surfaced in search: @latenightswithash5, @readswithlizzy, @brandora_d). [TikTok discover (search snippet only)](https://www.tiktok.com/discover/the-app-called-heyyy-reviews)
- **Paid UGC / creator program:** no disclosure, affiliate page or program found. The only signal is an "agent-ugc-ops" Slack channel in the founder's screenshot. [Sulat](https://news.sulat.com/2026/12/06/heyyyy-agent-fleet/). Whether creators are paid is UNVERIFIED.

The small organic TikTok following against 2.44M downloads and about 6,900 unique ads points to paid acquisition as the main engine; that is my inference.

## 5. Audience

- **Gender:** probably majority women. 36Kr's author judges core users to be women from product materials and promotion; Compagnon AI says reviews suggest a mostly female audience; TikTok positioning is BookTok / book boyfriend; reviewers refer to characters as "he". [36Kr](https://eu.36kr.com/en/p/4003111544688777), [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/), [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone). No hard demographic data exists in any source; the split is UNVERIFIED.
- **Counter-signal:** Sheel Mohnot described it as "a fake tinder with fake hot people you pay to interact with", and onboarding offers Men / Women / Both, so male users are served too. [Sheel Mohnot](https://x.com/pitdesi/status/2129126629251469342), [ScreensDesign](https://screensdesign.com/apps/heyyyy-stories-that-text-back/)
- **Geography:** ads concentrate on US, Canada, UK. [Yunyingpai](https://www.yunyingpai.com/news/1069072.html). France is described as the second-largest market by one directory. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/) (single source; UNVERIFIED). Revenue by country: UNVERIFIED.
- **Age:** UNVERIFIED. App Store 18+, Play Teen. No age data found.
- **Motivation language:** a 36Kr analysis of 1,456 reviews found frequent use of "safe", "comfortable", "no pressure". [36Kr](https://eu.36kr.com/en/p/4003111544688777). One Play reviewer says it is great "especially if you're an author". [Google Play (search snippet)](https://play.google.com/store/apps/details?id=ai.heyyyy.app&hl=en)

## 6. What users say

Reddit: no threads found. Google Play review text: only via search snippets (page did not render).

**Praise**
- "It genuinely feels like you're talking to a real person" [iloveai.chat, App Store review](https://www.iloveai.chat/apps/heyyyy/)
- "they remember what you say to them" [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone)
- "it's one of the best interactive AI games out there" [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone)
- "Very addictive and fun" [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone)
- "It's very expensive but the fun experience makes it worth it." [iloveai.chat](https://www.iloveai.chat/apps/heyyyy/)
- "Once I figured out I could narrate the way I want things to go it was a wrap." [iloveai.chat](https://www.iloveai.chat/apps/heyyyy/)
- "each character is unique, I have laughed out loud at the jokes" [Google Play (search snippet)](https://play.google.com/store/apps/details?id=ai.heyyyy.app&hl=en)

**Complaints**
- Price: "the amount of gems per dollars spent is so not worth it"; "the gems only last me 2 or 3 days"; "paying and only receiving 30 gems daily is a rip off" [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone)
- Price (Play): $40 buys "20 pics and a few voice downloads" [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out); "just another money-grabbing app" [Google Play (search snippet)](https://play.google.com/store/apps/details?id=ai.heyyyy.app&hl=en)
- Limits: "You only get 5 gems a day with no other ways to earn them"; "Chats are short. Then you have to wait."; "I wish the chat limit was a bit higher so it doesn't lock you out mid conversation." [iloveai.chat](https://www.iloveai.chat/apps/heyyyy/)
- Memory: "the longer you work with a particular character the more they forget things"; "it gets very frustrating when it forgets details you JUST did" [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone); "characters seem to lose their memory every few days" [iloveai.chat](https://www.iloveai.chat/apps/heyyyy/)
- Resets and scripted dates interrupting chats; adult content restricted; "went offline" prompts mid-chat asking for gems; AI images with visible errors; stray Chinese characters in English chats. [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236)
- Profile analysis: "the way it critiques can be wrong illogical or hurtful." [iloveai.chat](https://www.iloveai.chat/apps/heyyyy/)
- Bugs: uploaded selfie "is not the picture you chose" [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone); app freezes and messages not sending [Google Play (search snippet)](https://play.google.com/store/apps/details?id=ai.heyyyy.app&hl=en)

No developer responses were visible on the App Store reviews I read. [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone)

Rating shape: star ratings without text are strongly positive, while written reviews average 3.2/5 with a roughly flat distribution (5★ 177, 4★ 160, 3★ 200, 2★ 126, 1★ 112). [mwm.ai](https://mwm.ai/apps/heyyyy-stories-that-text-back/6761748236). An in-app rating prompt at a happy moment would explain this, but that cause is my inference.

## 7. Reaction to the tweet

**I could not access the quote-tweet page, the replies, or the tweet body** (X returned 402; a mirror returned 451). What follows comes from individual X posts surfaced by search (title text only) and from secondary coverage. It is a partial sample, not a survey of the quotes.

**Amplification / praise (focus is the 3-person, agent-run company, not the product)**
- Garry Tan: "Zero to $80M annualized run rate in 7 months, 3 cofounders, fleet of agents. A new era of scale through agentmaxxing is now here" [post](https://x.com/garrytan/status/2128996104624832709)
- Matt McDonagh: highlights that he "spent the summer with his newborn while revenue grew 25%", and hedges with "per the founder". [post](https://x.com/McDonaghMatthew/status/2129237976584446048)
- Tech With Tim: "gotta love agentmaxxing" [post](https://x.com/TechWithTimm/status/2129244657020223502)
- shirish: "3 people, AI agents instead of departments, $80M ARR in 7 months. He really wasn't kidding." [post](https://x.com/shiri_shh/status/2129172826506788865)
- Prasenjit Sarkar: narrative about keeping the team at three. [post](https://x.com/stretchcloud/status/2129187027237138839)
- Michael (@michael_chomsky): asks others with agent-run Slack setups to get in touch; describes the product as "interactive texting/stories with AI characters". [post](https://x.com/michael_chomsky/status/2129024499945541764)
- X made it a trending topic ("Three-Person Team Hits $80M Revenue with AI Agents at Heyyy"). [X trending (title only)](https://x.com/i/trending/2129067364058869945)

**Skepticism and criticism**
- Product ethics — Sheel Mohnot: "I was curious so I downloaded the app. It's a fake tinder with fake hot people you pay to interact with. No hate on the company but it's depressing for society tbh" [post](https://x.com/pitdesi/status/2129126629251469342)
- Disbelief at the number — Carl Hancock reportedly asked "$80M run rate?" for what he called essentially an app to sext with AI characters. Search snippet only; I could not locate the post URL. UNVERIFIED.
- Run-rate definition and paid growth — @SadCreatorTalks: "run rate usually means the latest month times 12 though", notes much consumer AI revenue is bought with ads, and "i'd like to see what month 10 looks like". [KuCoin repost](https://www.kucoin.com/news/insight/AI/6b148ce4e73ff40007f32484)
- Community note — search snippets say a note on the post states third-party analytics put monthly revenue at $1-3M, not an $80M run rate. I could not view the note on X, and i10x and Sulat do not mention one. UNVERIFIED.
- Press analysis — i10x: December is projected, gross vs net of store fees unstated ($12M to $24M a year would go to stores if gross), profit unquantified, and $80M would need about 333,000 subscribers at $19.99/month alone. [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out). Sulat: store-tracker data "sits below his chart". [Sulat](https://news.sulat.com/2026/12/06/heyyyy-agent-fleet/)

**Not found:** any discussion of refunds or chargebacks, any cohort/churn data, any ad-spend figure, any founder reply to skeptics, any Hacker News or Reddit thread.

## 8. Assessment

### Strengths
- **Format fit.** Dating-app mechanics (swipe, match, "they texted first", likes waiting) give a companion app a ready-made core loop and notification system without the user having to design a character. [36Kr](https://eu.36kr.com/en/p/4003111544688777), [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/)
- **Stakes.** Characters disagree, go cold, and can leave, which reviewers cite as what makes it feel real. [aicompanionguides](https://aicompanionguides.com/blog/heyyyy-ai-review-2026/)
- **Scarcity as fiction.** The cooldown is framed as the character going offline, so the paywall is a story beat. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/)
- **Hybrid monetization.** Subscription plus consumable gems plus a web shop with packs up to $499.99 captures heavy spenders. [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236), [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/)
- **Clear audience wedge.** BookTok / dark romance / "book boyfriend" for women, an audience underserved by male-skewed companion apps. [TikTok profile (snippet)](https://www.tiktok.com/@heyyyy.app), [36Kr](https://eu.36kr.com/en/p/4003111544688777)
- **Operators.** Founders with a prior mobile social-games exit and a growth lead; high creative testing volume; fast localization into 12 languages. [Yunyingpai](https://www.yunyingpai.com/news/1069072.html), [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236)

### Weaknesses
- **Long-term memory and continuity** is the most repeated product complaint, and it gets worse the longer a user stays, which is where the revenue is. [App Store reviews](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236?see-all=reviews&platform=iphone)
- **Perceived value.** Paying subscribers still hit caps and gem costs; written reviews average 3.2/5. [mwm.ai](https://mwm.ai/apps/heyyyy-stories-that-text-back/6761748236)
- **Growth looks paid.** About 6,900 unique ads against 11.8K organic TikTok followers; unit economics and retention are undisclosed. [Yunyingpai](https://www.yunyingpai.com/news/1069072.html)
- **Growth is lumpy.** Run rate grew about 6% from September to October by the founder's own chart. [i10x](https://i10x.ai/news/heyyyy-80-million-run-rate-three-founders-ai-agents-what-checks-out)
- **Platform and policy exposure.** 18+ on iOS but Teen on Play; tracking and psychological profiling of romantic chats; an appearance rating of the user's photo. [Compagnon AI](https://compagnon-ai.fr/annuaire/heyyyy/), [Yunyingpai](https://www.yunyingpai.com/news/1069072.html)
- **Reputation.** "Depressing for society" framing from a known investor; a possible community note on the headline number. [Sheel Mohnot](https://x.com/pitdesi/status/2129126629251469342)
- **Content quality.** AI image errors, stray Chinese characters, scripted dates that break conversation flow. [App Store](https://apps.apple.com/us/app/heyyyy-stories-that-text-back/id6761748236)

### Lessons for a new entrant
These are my recommendations, drawn from the evidence above.

1. **Borrow the frame, not just the chatbot.** Swipe → match → they text first removes the blank-page problem and supplies notifications that feel earned.
2. **Compete on memory.** Durable long-term continuity is the gap users name most often, and it would be visible in reviews within weeks.
3. **Make paying feel generous.** heyyyy's subscribers still meter gems; a subscription that genuinely removes limits, with gems reserved for media, attacks the top complaint directly.
4. **Keep consumables for media.** Photos, voice and "couple selfies" carry the highest per-item prices; this is where whale spend sits.
5. **Sell direct on the web** for large packs, to reach spenders above store price caps and avoid store fees.
6. **Pick one reader community and speak its language.** BookTok tropes work as both creative and as an in-app discovery taxonomy (the Tropes tab).
7. **Plan for creative volume.** Thousands of ad variants is the bar in this category; budget tooling for it from day one.
8. **Do not benchmark against $80M.** Use roughly $1M to $3M a month in store revenue by months 4 to 7 as the evidenced range, and treat anything above as founder-reported.
9. **Avoid their self-inflicted risks.** Align age ratings across stores, skip appearance scoring, and be careful with personality "critiques" that users call hurtful.

## Could not verify

- The $80M run rate, the $70M November figure, profitability, and the 3-person/no-contractor claim (founder statements only).
- Whether the chart is gross or net of store fees, and the web-shop share of revenue.
- Ad spend, CAC, retention, churn, refund or chargeback rates, payer conversion, ARPPU.
- Full tweet text, replies and the quote-tweet page; the existence and wording of the community note; the Carl Hancock quote.
- TikTok follower count beyond a search snippet (11.8K), top videos, view counts, and whether creators are paid.
- Sensor Tower, Appfigures or data.ai estimates.
- Gender, age and country split of users; "France is the second-largest market".
- Identity of the $10.5M investor; the $400K Form D (seen only in secondary coverage).
- Trial or intro-offer structure on the live paywall; the full genre list.
- Google Play review text first-hand; any Reddit or Hacker News discussion (none found).
- Conflicting rating/install snapshots (282 vs 6.6K App Store ratings; 100K+ vs 1M+ Play installs).

# Image brief (shared by image workers for the new characters)

Work in /home/user/ai-tinder. Other workers are editing code under web/ and files under data/ in this same working tree: do NOT run any git command. Create files ONLY under web/public/characters/<id>/, docs/character-sheets/<id>.jpg, and your one report file docs/character-sheets/photos-batch-<N>.md. Do not edit or delete any existing file.

Input: data/batches/batch-<N>.json (10 fictional adult characters; each has "appearance" and 7 "photo_scenes"; some are men, some are women).

Tools: load with ToolSearch "select:mcp__a47_prod__start_image,mcp__a47_prod__get_generation_link,mcp__a47_prod__usage_left" and read the start_image description. Known facts from earlier runs: model value "gpt-image-2.5-flare"; pass `library: true` and no workspaceId (images go to the owner's own library); prompts are limited to 1000 characters; shapes are Square, Portrait (9:16), Landscape (16:9) or Auto; `references` takes library image ids; use a distinct idempotencyKey per image (e.g. "b<N>-<id>-sheet-v1", "b<N>-<id>-p3-v1"); real cost was about $0.04 per image.

Budget cap: 95 images (80 planned plus retries). Stop and report if you would exceed it. Call usage_left at start and end. If the tool reports the account is out of usage or credit, stop and report.

Per character, one at a time so partial progress is saved:
1. Reference sheet: ONE Landscape photorealistic image of the same adult person in a consistent look: a large front-facing head-and-shoulders portrait on the left, plus smaller three-quarter view, profile view, full-body standing view in typical clothes, and two expressions (warm smile, thoughtful). Neutral studio background, natural skin texture, no text, no logos, no watermark. Built from "appearance" and age. Save to docs/character-sheets/<id>.jpg.
2. Seven photos: for each of the 7 photo_scenes generate ONE Portrait (9:16) photorealistic image from the scene text (trim to fit 1000 characters, keeping the physical description, clothing, setting and the candid/group nature), with the sheet's library id in `references` so face and build match. Add: natural candid photo look, no text, no logos, no watermark. Save to web/public/characters/<id>/<n>.jpg (n = 1..7).
3. Convert every download to JPEG, longest side 1400px, under about 500 KB (Pillow is available).
4. Look at EVERY image with the Read tool and check: the same person as the sheet (face, age, build, hair), clearly an adult, matches the scene, the 7 photos differ visibly in place and clothing, no garbled text, no distorted faces or hands, in group shots the others look natural and the character is clearly the subject, fully and normally clothed, nothing suggestive. Regenerate a failed image once (idempotencyKey suffix -v2); if it fails again keep the better one and flag it.

These are original fictional adults: never name or reference any real person or celebrity. Women characters are photographed the same way as the men: as people in their lives, not posed for a male gaze.

Write docs/character-sheets/photos-batch-<N>.md: a table of character, item (sheet or photo n), a47 id, one-line description, pass/flag.

Report: images generated, retries, total cost from the usage figures, every flagged image with the reason, and anything you had to stop on.

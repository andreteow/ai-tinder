// Makes a small square avatar for every character: public/characters/<id>/thumb.jpg (240x240),
// cut from the main photo (public/characters/<id>/1.jpg). Faces sit in the upper third of these
// portraits, so the square is taken from near the top, not the centre.
// Safe to re-run: every thumb is rewritten from the current 1.jpg.
// Usage (from web/): npm run thumbs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.resolve(WEB, "..", "data", "characters.json");
const OUT = 240;
const QUALITY = 78;
/** Square side as a share of the photo width (smaller = closer on the face). */
const SIDE = 0.8;
/** Top of the square as a share of the photo height. */
const TOP = 0.03;
/**
 * Hand-set crops for main photos that are not head-and-shoulders portraits. Each is tied to the exact
 * file size of the photo it was set for: if that photo is replaced, the normal crop is used and a
 * warning asks for the thumb to be checked by eye.
 */
const OVERRIDES = {
  saskia: { bytes: 260574, side: 0.4, top: 0.02, x: 0.5 }, // full-length shot, face near the top
};

const characters = JSON.parse(fs.readFileSync(DATA, "utf8"));
let made = 0;
let bytes = 0;
const missing = [];

for (const c of characters) {
  const dir = path.join(WEB, "public", "characters", c.id);
  const src = path.join(dir, "1.jpg");
  if (!fs.existsSync(src)) {
    missing.push(c.id);
    continue;
  }
  // Read into memory first, so a photo being replaced at the same moment is never read half-written twice.
  const input = fs.readFileSync(src);
  const { width, height } = await sharp(input).metadata();
  let o = OVERRIDES[c.id];
  if (o && o.bytes !== input.length) {
    console.warn(`thumbs: ${c.id}/1.jpg has changed since its hand-set crop; using the normal crop, check thumb.jpg by eye`);
    o = undefined;
  }
  const side = Math.min(Math.round(width * (o?.side ?? SIDE)), height);
  const left = Math.max(0, Math.min(width - side, Math.round(width * (o?.x ?? 0.5) - side / 2)));
  const top = Math.min(Math.round(height * (o?.top ?? TOP)), height - side);
  const out = await sharp(input)
    .extract({ left, top, width: side, height: side })
    .resize(OUT, OUT)
    .jpeg({ quality: QUALITY, mozjpeg: true })
    .toBuffer();
  const dest = path.join(dir, "thumb.jpg");
  fs.writeFileSync(`${dest}.tmp`, out);
  fs.renameSync(`${dest}.tmp`, dest);
  made++;
  bytes += out.length;
}

console.log(`thumbs: ${made} written, ${(bytes / 1024).toFixed(0)} KB total`);
if (missing.length) {
  console.error(`thumbs: no 1.jpg for ${missing.join(", ")}`);
  process.exitCode = 1;
}

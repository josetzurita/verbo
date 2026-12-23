// Square headshot crops for email: the signature images the site serves, and the Google profile uploads.
// Run with: node scripts/make-email-assets.mjs
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// A square around each face, in pixels of the source portrait in public/about.
const people = {
  juliana: { left: 235, top: 130, width: 960, height: 960 },
  jose: { left: 210, top: 130, width: 1080, height: 1080 },
};

const SIGNATURE = 192; // Shown at 96px.
const circle = Buffer.from(
  `<svg width="${SIGNATURE}" height="${SIGNATURE}"><circle cx="${SIGNATURE / 2}" cy="${SIGNATURE / 2}" r="${SIGNATURE / 2}"/></svg>`,
);

mkdirSync(join(root, "public/email"), { recursive: true });
mkdirSync(join(root, "docs/email"), { recursive: true });

for (const [name, crop] of Object.entries(people)) {
  const face = () => sharp(join(root, `public/about/${name}.webp`)).extract(crop);
  await face()
    .resize(SIGNATURE)
    .composite([{ input: circle, blend: "dest-in" }])
    .png()
    .toFile(join(root, `public/email/${name}.png`));
  await face().resize(1000).jpeg({ quality: 90 }).toFile(join(root, `docs/email/${name}-profile.jpg`));
}

console.log("Email assets written.");

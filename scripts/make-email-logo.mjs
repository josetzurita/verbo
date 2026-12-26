// The nav logo's hover animation as a looping GIF, for email signatures, where only images can move.
// Geometry, dot path, eases and timings are copied from components/nav-mark.tsx; change them there first.
// Email differs in two ways: the still start of the timeline is cut, and the closed eye rests flush left
// under the "v" instead of in the middle, so the leftward swing of the mark becomes a spin in place.
// Run with: node scripts/make-email-logo.mjs
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gsap } from "gsap/dist/gsap.js";
import { CustomEase } from "gsap/dist/CustomEase.js";
import sharp from "sharp";

gsap.registerPlugin(CustomEase);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const paths = readFileSync(join(root, "lib/brand-paths.ts"), "utf8");
const read = (name) => paths.match(new RegExp(`export const ${name} = "([^"]+)"`))[1];
const ringPath = read("verboMarkRing");
const pupilPath = read("verboMarkPupil");
const wordPath = read("verboHoverWord");

const TIMELINE_SECONDS = 3;
const FRAME_WIDTH = 1728;
const FRAME_HEIGHT = 1117;
const MARK_LEFT = FRAME_WIDTH * 0.4733;
const MARK_TOP = FRAME_HEIGHT * 0.4616;
const MARK_SCALE = 37 / (FRAME_WIDTH * (1 - 0.4733 - 0.4745));
const GROUP_X = 178.082 * MARK_SCALE;
const CLIP_WIDTH = 366.816 * MARK_SCALE;
const CLIP_HEIGHT = 119 * MARK_SCALE;
const CLIP_LEFT = (622 - MARK_LEFT) * MARK_SCALE;
const CLIP_TOP = (482 - MARK_TOP) * MARK_SCALE;
const LOGO_X = 1.718505859375;
const LOGO_Y = 0.392059326171875;

const DOT_X = [0, 0, -0.001, 0, 0.411, 15.509, 40.083, 48.46, 52.307, 54.017, 54.408];
const DOT_X_TIMES = [0, 0.2, 0.2333, 0.2667, 0.3, 0.3333, 0.3667, 0.4, 0.4333, 0.4667, 0.498];
const DOT_Y = [0, 0, -2.805, -5.115, -1.713, 17.448, 65.239, 53.571, 43.313, 37.792, 35.139, 34.505];
const DOT_Y_TIMES = [0, 0.1805, 0.2, 0.2333, 0.2667, 0.3, 0.3333, 0.3667, 0.4, 0.4333, 0.4667, 0.498];

const at = (progress) => progress * TIMELINE_SECONDS;
const travel = (property, samples, times) =>
  times.slice(1).map((time, i) => ({
    [property]: samples[i + 1] * MARK_SCALE,
    duration: at(time) - at(times[i]),
    ease: "none",
  }));
const ease = (id, ...curve) => CustomEase.create(id, curve.join(","), { precision: 4 });

const group = { x: 0 };
const ring = { rotate: 0, scaleX: 1 };
const dot = { x: 0, y: 0, scaleX: 1 };
const clip = { width: MARK_SCALE };

const hover = gsap.timeline({ paused: true });
hover.to(group, { x: GROUP_X, duration: at(0.498) - at(0.1458), ease: ease("slide", 0.752, -3.267, 0.422, 1) }, at(0.1458));
hover.to(ring, { rotate: -180, duration: at(0.2881) - at(0.1464), ease: ease("spin", 0.007, 0, 0.125, 1) }, at(0.1464));
hover.to(ring, { scaleX: 1.15, duration: at(0.5521) - at(0.3366), ease: ease("ringStretch", 0.55, 0, 0.07, 1) }, at(0.3366));
hover.to(dot, { scaleX: 1.16, duration: at(0.5521) - at(0.3366), ease: ease("dotStretch", 0.548, 0, 0.07, 1) }, at(0.3366));
hover.to(dot, { keyframes: travel("x", DOT_X, DOT_X_TIMES), ease: "none" }, 0);
hover.to(dot, { keyframes: travel("y", DOT_Y, DOT_Y_TIMES), ease: "none" }, 0);
hover.to(clip, { width: CLIP_WIDTH, duration: at(0.4899) - at(0.2829), ease: ease("line", 0.642, 0, 0.52, 1) }, at(0.2829));

// The box of a path's points, close enough to the curve box for these two round shapes.
function box(d) {
  const n = d.match(/-?\d*\.?\d+/g).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  const ys = n.filter((_, i) => i % 2 === 1);
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}
const ringBox = box(ringPath);
const dotBox = box(pupilPath);
const center = (b) => [(b.left + b.right) / 2, (b.top + b.bottom) / 2];
const [ringX, ringY] = center(ringBox);
const [dotX, dotY] = center(dotBox);

// Where the "v" starts. The closed eye rests here, and it is the left edge of the GIF.
const wordLeft = CLIP_LEFT + (LOGO_X + box(wordPath).left) * MARK_SCALE;

// Sample both directions of the hover once, so the canvas can be fitted to everything that ever shows.
const FPS = 100 / 3;
const START = at(0.1458); // Nothing moves before this.
const length = hover.duration() - START;
const steps = Math.ceil(length * FPS);
const states = Array.from({ length: steps + 1 }, (_, i) => {
  hover.time(START + (length * i) / steps);
  return { group: { ...group }, ring: { ...ring }, dot: { ...dot }, clip: { ...clip } };
});

// Start the slide at the far end of its leftward swing, moved out to the "v", and finish where the nav does.
const xs = states.map((s) => s.group.x);
const swing = Math.min(...xs);
const turn = xs.indexOf(swing);
const rest = wordLeft - ringBox.left;
states.forEach((s, i) => {
  s.group.x = i <= turn ? rest : rest + ((s.group.x - swing) * (GROUP_X - rest)) / (GROUP_X - swing);
});

const bounds = { left: wordLeft, right: 0, top: 0, bottom: 0 };
for (const s of states) {
  const halfRing = ((ringBox.right - ringBox.left) / 2) * s.ring.scaleX;
  const halfDot = ((dotBox.right - dotBox.left) / 2) * s.dot.scaleX;
  const dx = s.group.x + s.dot.x + dotX;
  bounds.left = Math.min(bounds.left, s.group.x + ringX - halfRing, dx - halfDot);
  bounds.right = Math.max(bounds.right, s.group.x + ringX + halfRing, dx + halfDot);
  bounds.top = Math.min(bounds.top, s.dot.y + dotBox.top);
  bounds.bottom = Math.max(bounds.bottom, s.dot.y + dotBox.bottom, ringBox.bottom);
}
bounds.top = Math.min(bounds.top, CLIP_TOP + LOGO_Y * MARK_SCALE);
bounds.bottom = Math.ceil(Math.max(bounds.bottom, CLIP_TOP + CLIP_HEIGHT)) + 1;
bounds.top = Math.floor(bounds.top) - 1;

const DISPLAY_WIDTH = 220;
const WIDTH = DISPLAY_WIDTH * 2;
const K = WIDTH / (bounds.right - bounds.left);
const HEIGHT = Math.ceil((bounds.bottom - bounds.top) * K);
const BROWN = "#39170d";

function frame(s, { background, extend }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${background}"/>
  <g transform="scale(${K}) translate(${-bounds.left} ${-bounds.top})" fill="${BROWN}">
    <g transform="translate(${s.group.x} 0)">
      <g transform="translate(${ringX} ${ringY}) rotate(${s.ring.rotate}) scale(${s.ring.scaleX} 1) translate(${-ringX} ${-ringY})">
        <path fill-rule="evenodd" d="${ringPath}"/>
      </g>
      <g transform="translate(${s.dot.x + dotX} ${s.dot.y + dotY}) scale(${s.dot.scaleX} 1) translate(${-dotX} ${-dotY})">
        <path d="${pupilPath}"/>
      </g>
    </g>
    <clipPath id="c"><rect x="${CLIP_LEFT}" y="${CLIP_TOP}" width="${s.clip.width}" height="${CLIP_HEIGHT}"/></clipPath>
    <g clip-path="url(#c)">
      <path transform="translate(${CLIP_LEFT + LOGO_X * MARK_SCALE} ${CLIP_TOP + LOGO_Y * MARK_SCALE}) scale(${MARK_SCALE})" d="${wordPath}"/>
    </g>
  </g>
</svg>`;
  const image = sharp(Buffer.from(svg));
  return (extend ? image.extend({ ...extend, background }) : image).png().toBuffer();
}

// The open wordmark comes first, because some Outlook versions only show the first frame.
const open = states.at(-1);
const eye = states[0];
const opening = states.slice(1, -1);
const step = Math.round((length * 1000) / steps / 10) * 10;
const sequence = [
  [open, 1000],
  ...opening.toReversed().map((s) => [s, step]),
  [eye, 600],
  ...opening.map((s) => [s, step]),
  [open, 2500],
];

mkdirSync(join(root, "public/email"), { recursive: true });

// verbo.gif stays online for signatures already in use. verbo-cream.gif spans the whole 420px card, with its
// padding built in, so it reads as a band when an email app darkens the rest of the signature.
const variants = [
  { file: "verbo.gif", background: "white" },
  {
    file: "verbo-cream.gif",
    background: "#faf5ee",
    extend: { top: 48, bottom: 32, left: 48, right: 840 - WIDTH - 48 },
  },
];

for (const { file, ...options } of variants) {
  const frames = await Promise.all(sequence.map(([s]) => frame(s, options)));
  const info = await sharp(frames, { join: { animated: true } })
    .gif({ delay: sequence.map(([, ms]) => ms), loop: 0, colours: 32, dither: 0, effort: 10 })
    .toFile(join(root, "public/email", file));
  console.log(`${file} ${info.width}px wide, ${frames.length} frames, ${Math.round(info.size / 1024)} KB`);
}

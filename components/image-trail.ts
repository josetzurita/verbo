import { isCursorTrailTarget } from "./cursor-trail";
import { gsap } from "./gsap";

// Same frame and timing as the button trail in cursor-trail.ts.
const FRAME_WIDTH = 195;
const FRAME_HEIGHT = 210;
const SCALE_DURATION = 0.32;
const EXIT_STAGGER = 0.06;
const HOLD = 0.45;
const DROP_PX = 90;
const JITTER_PX = 14;
const MAX_FRAMES = 12;
const strokes = ["var(--trail-amber)", "var(--foreground)", "var(--trail-blue)", "var(--trail-yellow)"] as const;

export type TrailImage = {
  src: string;
  focus?: string;
};

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i];
    const b = copy[j];
    if (a !== undefined && b !== undefined) {
      copy[i] = b;
      copy[j] = a;
    }
  }
  return copy;
}

function jitter(): number {
  return (Math.random() - 0.5) * JITTER_PX * 2;
}

/** Drops images along the cursor's path over `area`. Used by the 404 and the service heroes. Fine pointers only. */
export function mountImageTrail(area: HTMLElement, layer: HTMLElement, images: readonly TrailImage[]): () => void {
  const deck = shuffled(images);
  for (const photo of deck) {
    const preload = new Image();
    preload.src = photo.src;
  }

  let live: HTMLDivElement[] = [];
  let count = 0;
  let last: { x: number; y: number } | null = null;

  const exit = (el: HTMLDivElement, delay: number) => {
    live = live.filter((frame) => frame !== el);
    gsap.killTweensOf(el);
    gsap.to(el, {
      scale: 0,
      duration: SCALE_DURATION,
      delay,
      ease: "power3.in",
      onComplete: () => el.remove(),
    });
  };

  const drop = (x: number, y: number) => {
    const photo = deck[count % deck.length];
    const stroke = strokes[count % strokes.length];
    if (!photo || !stroke) {
      return;
    }
    count += 1;

    const el = document.createElement("div");
    el.className = "absolute top-0 left-0 box-border overflow-hidden border border-solid bg-surface";
    el.style.width = `${FRAME_WIDTH}px`;
    el.style.height = `${FRAME_HEIGHT}px`;
    el.style.borderColor = stroke;

    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = "";
    image.draggable = false;
    image.className = "size-full object-cover";
    image.style.objectPosition = photo.focus ?? "50% 50%";
    el.appendChild(image);
    layer.appendChild(el);

    live.push(el);
    const oldest = live.length > MAX_FRAMES ? live[0] : undefined;
    if (oldest) {
      exit(oldest, 0);
    }

    gsap.set(el, {
      x: x - FRAME_WIDTH / 2 + jitter(),
      y: y - FRAME_HEIGHT / 2 + jitter(),
      scale: 0,
    });
    gsap
      .timeline()
      .to(el, { scale: 1, duration: SCALE_DURATION, ease: "power3.out" })
      .to(el, { scale: 0, duration: SCALE_DURATION, ease: "power3.in" }, `+=${HOLD}`)
      .eventCallback("onComplete", () => {
        live = live.filter((frame) => frame !== el);
        el.remove();
      });
  };

  const onEnter = (event: PointerEvent) => {
    if (event.pointerType === "touch") {
      return;
    }
    last = { x: event.clientX, y: event.clientY };
    drop(event.clientX, event.clientY);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") {
      return;
    }
    // A control with its own trail takes over.
    if (isCursorTrailTarget(event.target)) {
      if (last) {
        onLeave();
      }
      return;
    }
    if (!last) {
      onEnter(event);
      return;
    }
    if (Math.hypot(event.clientX - last.x, event.clientY - last.y) >= DROP_PX) {
      last = { x: event.clientX, y: event.clientY };
      drop(event.clientX, event.clientY);
    }
  };

  const onLeave = () => {
    last = null;
    live
      .slice()
      .reverse()
      .forEach((el, index) => exit(el, index * EXIT_STAGGER));
  };

  area.addEventListener("pointerenter", onEnter);
  area.addEventListener("pointermove", onMove);
  area.addEventListener("pointerleave", onLeave);
  return () => {
    area.removeEventListener("pointerenter", onEnter);
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
    for (const el of Array.from(layer.children)) {
      gsap.killTweensOf(el);
      el.remove();
    }
    live = [];
  };
}

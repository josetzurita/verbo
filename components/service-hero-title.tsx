"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import type { CaseImage } from "@/lib/case-study";
import imageLoader from "@/lib/image-loader";
import { cn } from "@/lib/utils";
import { gsap, registerGsap, useGSAP } from "./gsap";
import { mountImageTrail } from "./image-trail";
import { FINE_POINTER_QUERY } from "./motion-policy";

// Figtree Light's average advance at this tracking, in em. Sizes the name so its longest line fits the screen.
const ADVANCE = 0.52;

/** The service name across the whole screen. The 404's image trail follows the cursor over the entire hero. */
export function ServiceHeroTitle({ title, photos }: { title: readonly [string, string]; photos: readonly CaseImage[] }) {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const longest = Math.max(title[0].length, title[1].length) * ADVANCE;

  useGSAP(
    () => {
      registerGsap();
      const mm = gsap.matchMedia();
      mm.add(`(prefers-reduced-motion: no-preference) and ${FINE_POINTER_QUERY}`, () => {
        const area = rootRef.current?.closest("header");
        const layer = layerRef.current;
        if (!area || !layer || photos.length === 0) {
          return;
        }
        return mountImageTrail(
          area,
          layer,
          photos.map((photo) => ({ src: imageLoader({ src: photo.src, width: 480 }), focus: photo.focus })),
        );
      });
      return () => mm.revert();
    },
    { dependencies: [photos] },
  );

  return (
    <>
      <h1
        ref={rootRef}
        className="service-hero-title font-light tracking-[-0.06em]"
        style={{ "--title-size": `${(93 / longest).toFixed(2)}vw`, "--title-size-small": `${(88 / longest).toFixed(2)}vw` } as CSSProperties}
      >
        {title.map((text, row) => (
          <Fragment key={text}>
            <span className={cn("-mb-[0.2em] -ml-[0.04em] block overflow-hidden pb-[0.2em] pl-[0.04em] whitespace-nowrap", row === 1 && "text-foreground/45")}>
              <span data-case-word="" className="inline-block">
                {text}
              </span>
            </span>{" "}
          </Fragment>
        ))}
      </h1>
      <div ref={layerRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" />
    </>
  );
}

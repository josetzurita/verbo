"use client";

import { useRef } from "react";
import { useContent, useLocalePath } from "./locale-provider";
import { gsap, registerGsap, useGSAP } from "./gsap";
import { mountImageTrail, type TrailImage } from "./image-trail";
import { TransitionLink } from "./transition-link";
import { UnderlineLink } from "./underline-link";

export function NotFoundFoundation({ projects }: { projects: readonly TrailImage[] }) {
  const { notFound, ui } = useContent();
  const localePath = useLocalePath();
  const digits = Array.from(notFound.code);
  const rootRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLHeadingElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
        timeline.from(".nf-digit", { yPercent: 115, duration: 0.9, stagger: 0.09 });
        timeline.from(".nf-copy", { yPercent: 110, autoAlpha: 0, duration: 0.85, stagger: 0.08 }, 0.35);
        return () => {
          timeline.kill();
        };
      });

      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine) and (hover: hover)", () => {
        const code = codeRef.current;
        const layer = layerRef.current;
        if (!code || !layer || projects.length === 0) {
          return;
        }

        return mountImageTrail(code, layer, projects);
      });

      return () => {
        mm.revert();
      };
    },
    { scope: rootRef, dependencies: [projects] },
  );

  return (
    <div
      ref={rootRef}
      className="not-found flex h-[100dvh] flex-col overflow-hidden px-5 pb-[3vh] pt-24 md:px-12 md:pt-[8rem]"
    >
      <h1 ref={codeRef} className="flex min-h-0 flex-1">
        <TransitionLink
          href={localePath("/work")}
          aria-label={`${notFound.code}, ${ui.notFoundLink}`}
          className="flex flex-1 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-foreground"
        >
          <span className="not-found-code flex select-none whitespace-nowrap font-light leading-[0.8] tracking-[-0.04em]">
            {digits.map((digit, index) => (
              <span key={index} className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                <span aria-hidden="true" className="nf-digit inline-block">
                  {digit}
                </span>
              </span>
            ))}
          </span>
        </TransitionLink>
      </h1>
      <div className="flex flex-col items-start gap-2">
        <div className="overflow-hidden">
          <p className="nf-copy not-found-title pb-[0.14em]">{notFound.title}</p>
        </div>
        <UnderlineLink href={localePath("/")} entrance="mount" delay={0.5} trailSet="brand">
          {notFound.cta}
        </UnderlineLink>
      </div>
      <div ref={layerRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import type { WorkCase } from "@/lib/home-content";
import type { Service } from "@/lib/services";
import { anchorTop, finishHomeHero, homeHeroRequested, HOME_SCROLL_KEY } from "./home-scroll";
import { CustomEase, gsap, registerGsap, ScrollTrigger, useGSAP } from "./gsap";
import { useContent } from "./locale-provider";
import { ResponsiveImage } from "./responsive-image";
import { HANDOFF_VIEWPORTS, ServicesHandoff } from "./services-handoff";
import { TransitionLink } from "./transition-link";
import { useRouteTransition } from "./use-route-transition";
import { useSmoothScroll, type SmoothScrollToOptions } from "./use-smooth-scroll";
import { ViewSquare } from "./view-square";
import { imageBorders } from "./image-borders";

const STEP_EASE = "power3.out";
const CARD_EASE = "service-card-out";
const CARD_DURATION = 0.9;
const CARD_PEEK = 32;
const CARD_SCALE = 0.97;
const FOLLOW_DURATION = 0.4;
const SETTLE_DELAY_MS = 140;
const SETTLE_DURATION = 0.45;
const FOCUS_DURATION = 0.6;

function cardSettleEase() {
  registerGsap();
  if (!CustomEase.get(CARD_EASE)) {
    CustomEase.create(CARD_EASE, "0.23,1,0.32,1");
  }
  return CARD_EASE;
}
const FADE_DURATION = 0.8;
const STEP = 0.6;
// Where the #services marker sits in the handoff: just past the point the first service card lands.
const SERVICES_MARK = 0.3;

function stepSpans(count: number, viewHeight: number) {
  const span = Math.round(viewHeight * STEP);
  return Array.from({ length: Math.max(0, count - 1) }, () => span);
}

function offsetForIndex(index: number, spans: readonly number[]) {
  let sum = 0;
  for (let cursor = 0; cursor < index; cursor += 1) {
    sum += spans[cursor] ?? 0;
  }
  return sum;
}

function progressAtDistance(distance: number, spans: readonly number[]) {
  let cursor = 0;
  for (let index = 0; index < spans.length; index += 1) {
    const span = spans[index] ?? 0;
    if (distance < cursor + span) {
      return index + Math.max(0, distance - cursor) / Math.max(span, 1);
    }
    cursor += span;
  }
  return spans.length;
}

function titleOpacity(distance: number) {
  if (distance <= 0) {
    return 1;
  }
  if (distance === 1) {
    return 0.28;
  }
  if (distance === 2) {
    return 0.12;
  }
  return 0;
}

function snapHero() {
  window.scrollTo(0, 0);
  return window.scrollY <= 2;
}

export function WorkStage({ cases, services }: { cases: readonly WorkCase[]; services: readonly Service[] }) {
  const { ui } = useContent();
  const rootRef = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  const scrollToRef = useRef(scrollTo);
  scrollToRef.current = scrollTo;
  const transition = useRouteTransition();
  const phaseRef = useRef(transition.phase);
  phaseRef.current = transition.phase;

  useEffect(() => {
    if (transition.phase !== "idle" || !homeHeroRequested()) {
      return;
    }
    let alive = true;
    const pin = () => {
      if (!alive || !homeHeroRequested()) {
        return;
      }
      scrollTo(0, { immediate: true, force: true });
      snapHero();
    };
    pin();
    let inner = 0;
    const frame = window.requestAnimationFrame(() => {
      pin();
      inner = window.requestAnimationFrame(() => {
        if (!alive) {
          return;
        }
        pin();
        if (homeHeroRequested()) {
          finishHomeHero();
        }
      });
    });
    return () => {
      alive = false;
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(inner);
    };
  }, [scrollTo, transition.phase]);

  useGSAP(
    () => {
      registerGsap();
      const root = rootRef.current;
      if (!root) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const track = root.querySelector<HTMLElement>(".work-track");
        const scene = root.querySelector<HTMLElement>(".work-scene");
        const column = root.querySelector<HTMLElement>(".work-stage-copy");
        const cards = gsap.utils.toArray<HTMLElement>(".work-card", root);
        const hits = gsap.utils.toArray<HTMLElement>(".work-card-hit", root);
        const hitLayer = root.querySelector<HTMLElement>(".work-card-hits");
        const copies = gsap.utils.toArray<HTMLElement>(".work-copy", root);
        const metas = gsap.utils.toArray<HTMLElement>(".work-meta-card", root);
        const projectLayers = gsap.utils.toArray<HTMLElement>(
          ".work-stage-meta, .work-stage-scene, .work-stage-copy",
          root,
        );
        const veil = root.querySelector<HTMLElement>(".services-veil");
        const titleRow = root.querySelector<HTMLElement>(".services-title-row");
        const titleWords = gsap.utils.toArray<HTMLElement>(".services-title-word", root);
        const serviceCards = gsap.utils.toArray<HTMLElement>(".services-handoff-stage .services-card", root);
        const servicesMark = root.querySelector<HTMLElement>("#services");
        const count = cards.length;
        if (!track || !scene || !column || count < 2) {
          return;
        }

        let aligned = -1;
        let settleTimer = 0;
        let alive = true;
        const progress = { value: 0 };

        if (homeHeroRequested()) {
          scrollToRef.current(0, { immediate: true, force: true });
          snapHero();
        }
        const savedScroll = Number(sessionStorage.getItem(HOME_SCROLL_KEY));
        const hasSavedScroll = !homeHeroRequested() && Number.isFinite(savedScroll) && savedScroll > 0;
        // Arriving on /#section (a menu link from another page): go to that section, not the saved
        // scroll. Keep it there through the layout refreshes until the visitor scrolls.
        const hashNode =
          !homeHeroRequested() && window.location.hash.length > 1
            ? document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
            : null;
        let followHash = Boolean(hashNode);
        const stopFollow = () => {
          followHash = false;
        };
        const followInputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
        for (const type of followInputs) {
          window.addEventListener(type, stopFollow, { passive: true });
        }
        let restoring = hasSavedScroll && !followHash;
        const previousRestoration = history.scrollRestoration;
        history.scrollRestoration = "manual";
        const persistScroll = () => {
          if (restoring || homeHeroRequested()) {
            return;
          }
          sessionStorage.setItem(HOME_SCROLL_KEY, String(Math.round(window.scrollY)));
        };
        const onScroll = () => {
          if (homeHeroRequested()) {
            if (window.scrollY > 2) {
              scrollToRef.current(0, { immediate: true, force: true });
              snapHero();
            }
            return;
          }
          persistScroll();
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pagehide", persistScroll);

        const syncCopyPointer = (line: HTMLElement) => {
          const current = Number(gsap.getProperty(line, "opacity"));
          line.style.pointerEvents = current <= 0.001 ? "none" : "";
        };

        const fadeTitles = (active: number, immediate: boolean) => {
          copies.forEach((line, index) => {
            gsap.to(line, {
              opacity: titleOpacity(Math.abs(index - active)),
              duration: immediate ? 0 : FADE_DURATION,
              ease: STEP_EASE,
              overwrite: "auto",
              onUpdate: () => {
                syncCopyPointer(line);
              },
              onComplete: () => {
                syncCopyPointer(line);
              },
            });
          });
          aligned = active;
        };

        const placeCopies = () => {
          const columnRect = column.getBoundingClientRect();
          const nextY = copies.map((copy, index) => {
            const card = cards[index];
            if (!card) {
              return 0;
            }
            const cardRect = card.getBoundingClientRect();
            const cardCenter = cardRect.top + cardRect.height / 2;
            return cardCenter - columnRect.top - copy.offsetHeight / 2;
          });
          copies.forEach((copy, index) => {
            gsap.set(copy, { y: nextY[index] ?? 0 });
          });
        };

        const render = (progress: number, active: number) => {
          const span = scene.clientHeight || window.innerHeight;
          cards.forEach((card, index) => {
            const dist = index - progress;
            const abs = Math.abs(dist);
            gsap.set(card, {
              xPercent: -50,
              yPercent: -50,
              y: dist * span * 0.46,
              rotationX: dist * 42,
              z: abs * -180,
              scale: gsap.utils.clamp(0.72, 1, 1 - abs * 0.12),
              opacity: gsap.utils.clamp(0, 1, 1.05 - abs * 0.3),
              zIndex: Math.round(20 - abs * 4),
              transformOrigin: "50% 50%",
            });
          });
          if (hitLayer) {
            const layerRect = hitLayer.getBoundingClientRect();
            cards.forEach((card, index) => {
              const hit = hits[index];
              if (!hit) {
                return;
              }
              const rect = card.getBoundingClientRect();
              gsap.set(hit, {
                x: rect.left - layerRect.left,
                y: rect.top - layerRect.top,
                width: rect.width,
                height: rect.height,
              });
            });
          }
          placeCopies();
          if (aligned !== active) {
            fadeTitles(active, aligned < 0);
          }
          metas.forEach((meta, index) => {
            const visible = index === active;
            gsap.set(meta, {
              yPercent: -50,
              y: 0,
              opacity: visible ? 1 : 0,
            });
            meta.style.pointerEvents = visible ? "" : "none";
          });
        };

        const syncHeader = (veilOpacity: number, active: boolean) => {
          const header = document.querySelector("header");
          if (!header) {
            return;
          }
          if (veilOpacity > 0.7) {
            root.dataset.returning = "true";
            delete header.dataset.surface;
            return;
          }
          delete root.dataset.returning;
          if (active) {
            header.dataset.surface = "paper";
          }
        };

        const ease = cardSettleEase();
        let cardActive = -2;

        const layoutCards = (nextActive: number, immediate: boolean) => {
          if (!immediate && nextActive === cardActive) {
            return;
          }
          const view = window.innerHeight;
          const shortDesktop = window.matchMedia("(min-width: 768px) and (max-height: 1100px)").matches;
          const below = view + 80;
          serviceCards.forEach((card) => {
            card.style.height = "auto";
            card.style.maxHeight = "";
          });
          const tallest = Math.max(...serviceCards.map((card) => card.offsetHeight));
          serviceCards.forEach((card) => {
            card.style.height = `${tallest}px`;
          });
          const preferred = view * 0.32;
          const fitted = view - tallest - view * 0.1;
          const stop = shortDesktop ? Math.max(view * 0.16, Math.min(preferred, fitted)) : view * 0.36;
          if (titleRow?.parentElement) {
            titleRow.parentElement.style.clipPath = "";
          }
          serviceCards.forEach((card, index) => {
            const behind = nextActive - index;
            const waiting = behind < 0;
            const y = waiting ? below : stop - Math.max(0, behind) * CARD_PEEK;
            const scale = waiting || behind === 0 ? 1 : CARD_SCALE ** behind;
            gsap.set(card, {
              zIndex: index + 2,
              transformOrigin: "50% 0%",
            });
            const pose = { xPercent: -50, yPercent: 0, y, scale, opacity: 1 };
            if (immediate) {
              gsap.set(card, pose);
            } else {
              gsap.to(card, {
                ...pose,
                duration: CARD_DURATION,
                ease,
                overwrite: "auto",
              });
            }
            card.style.pointerEvents = waiting ? "none" : "auto";
          });
          cardActive = nextActive;
        };

        // Handoff progress at which each service card lands.
        const serviceCardStart = (index: number) => 0.28 + (index * 0.55) / Math.max(1, serviceCards.length - 1);

        const renderHandoff = (progress: number, active: boolean, immediate = false) => {
          const view = window.innerHeight;
          const lift = gsap.utils.clamp(0, 1, progress / 0.35);
          const fade = gsap.utils.clamp(0, 1, (progress - 0.05) / 0.15);
          gsap.set(projectLayers, {
            y: -view * 1.05 * lift,
            opacity: 1 - fade,
          });
          if (veil) {
            gsap.set(veil, {
              opacity: fade,
              y: (1 - fade) * view,
            });
          }
          titleWords.forEach((word, index) => {
            const start = 0.06 + index * 0.08;
            const local = gsap.utils.clamp(0, 1, (progress - start) / 0.12);
            const eased = local * local * (3 - 2 * local);
            word.style.transform = `translateY(${(1 - eased) * 110}%)`;
          });
          if (titleRow) {
            const pan = gsap.utils.clamp(0, 1, (progress - 0.3) / 0.3);
            const overflow = Math.max(0, titleRow.scrollWidth - window.innerWidth);
            gsap.set(titleRow, { x: -overflow * pan });
          }
          let nextActive = -1;
          serviceCards.forEach((_, index) => {
            if (progress >= serviceCardStart(index)) {
              nextActive = index;
            }
          });
          layoutCards(nextActive, immediate);
          syncHeader(fade, active);
        };

        const follow = gsap.quickTo(progress, "value", {
          duration: FOLLOW_DURATION,
          ease: STEP_EASE,
          onUpdate: () => render(progress.value, Math.round(progress.value)),
        });

        const measure = () => {
          const spans = stepSpans(count, window.innerHeight);
          return {
            spans,
            lastOffset: offsetForIndex(count - 1, spans),
            handoff: Math.round(window.innerHeight * HANDOFF_VIEWPORTS),
          };
        };

        const sync = (self: ScrollTrigger, immediate: boolean) => {
          const { spans, lastOffset, handoff } = measure();
          const distance = self.scroll() - self.start;
          const next = gsap.utils.clamp(0, count - 1, progressAtDistance(distance, spans));
          if (immediate) {
            progress.value = next;
            follow(next, next);
            aligned = -1;
            render(next, Math.round(next));
          } else {
            follow(next);
          }
          renderHandoff(
            gsap.utils.clamp(0, 1, (distance - lastOffset) / Math.max(handoff, 1)),
            self.isActive,
            immediate,
          );
        };

        render(0, 0);
        renderHandoff(0, false, true);

        let restoreLock = false;
        const pinHeroBeforeRefresh = () => {
          if (!homeHeroRequested()) {
            return;
          }
          snapHero();
        };
        const restoreScroll = () => {
          if (homeHeroRequested()) {
            if (window.scrollY > 2) {
              scrollToRef.current(0, { immediate: true, force: true });
              snapHero();
            }
            if (phaseRef.current === "idle" && window.scrollY <= 2) {
              finishHomeHero();
            }
            return;
          }
          if (followHash && hashNode && alive) {
            scrollToRef.current(anchorTop(hashNode), { immediate: true, force: true });
            return;
          }
          if (!restoring || !alive || restoreLock) {
            return;
          }
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          if (savedScroll > maxScroll + 1) {
            return;
          }
          if (Math.abs(window.scrollY - savedScroll) <= 2) {
            restoring = false;
            persistScroll();
            return;
          }
          restoreLock = true;
          scrollToRef.current(savedScroll, { immediate: true });
          restoreLock = false;
          if (Math.abs(window.scrollY - savedScroll) <= 2) {
            restoring = false;
            persistScroll();
          }
        };

        const trigger = ScrollTrigger.create({
          trigger: root,
          start: "top top",
          end: () => {
            const { lastOffset, handoff } = measure();
            return `+=${lastOffset + handoff}`;
          },
          pin: track,
          pinType: "fixed",
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            if (servicesMark) {
              const { lastOffset, handoff } = measure();
              servicesMark.style.top = `${Math.round(lastOffset + handoff * SERVICES_MARK)}px`;
            }
            sync(self, true);
          },
          onUpdate: (self) => sync(self, false),
        });

        // Once the wheel or trackpad goes quiet inside the card range, ease onto
        // the nearest card. Any new input cancels the settle, so nothing is held.
        const settle = () => {
          if (!alive || restoring || homeHeroRequested() || !trigger.isActive) {
            return;
          }
          const { spans, lastOffset } = measure();
          const distance = trigger.scroll() - trigger.start;
          if (distance <= 0 || distance >= lastOffset) {
            return;
          }
          const nearest = Math.round(progressAtDistance(distance, spans));
          const target = trigger.start + offsetForIndex(nearest, spans);
          if (Math.abs(target - trigger.scroll()) <= 2) {
            return;
          }
          const options: SmoothScrollToOptions = { duration: SETTLE_DURATION };
          scrollToRef.current(target, options);
        };
        const scheduleSettle = () => {
          window.clearTimeout(settleTimer);
          settleTimer = window.setTimeout(settle, SETTLE_DELAY_MS);
        };
        window.addEventListener("scroll", scheduleSettle, { passive: true });

        // Keyboard users land on a card link: bring that card to the front.
        const focusCleanups = hits.map((hit, index) => {
          const onFocus = () => {
            if (!hit.matches(":focus-visible")) {
              return;
            }
            const { spans } = measure();
            const options: SmoothScrollToOptions = { duration: FOCUS_DURATION };
            scrollToRef.current(trigger.start + offsetForIndex(index, spans), options);
          };
          hit.addEventListener("focus", onFocus);
          return () => hit.removeEventListener("focus", onFocus);
        });
        const serviceLinks = gsap.utils.toArray<HTMLElement>(".services-handoff-stage .services-card-link", root);
        for (const link of serviceLinks) {
          const index = serviceCards.findIndex((card) => card.contains(link));
          const onFocus = () => {
            if (!link.matches(":focus-visible")) {
              return;
            }
            const { lastOffset, handoff } = measure();
            const options: SmoothScrollToOptions = { duration: FOCUS_DURATION };
            scrollToRef.current(trigger.start + lastOffset + handoff * (serviceCardStart(index) + 0.02), options);
          };
          link.addEventListener("focus", onFocus);
          focusCleanups.push(() => link.removeEventListener("focus", onFocus));
        }

        // The reading list stays for screen readers but leaves the tab order,
        // so keyboard users do not meet each project or service twice.
        const readingLinks = gsap.utils.toArray<HTMLElement>(".work-reading a, .services-handoff-reading a", root);
        for (const link of readingLinks) {
          link.tabIndex = -1;
        }

        ScrollTrigger.addEventListener("refreshInit", pinHeroBeforeRefresh);
        ScrollTrigger.addEventListener("refresh", restoreScroll);
        restoreScroll();
        if (!homeHeroRequested()) {
          persistScroll();
        }

        document.fonts.ready
          .then(() => {
            if (!alive) {
              return;
            }
            sync(trigger, true);
          })
          .catch(() => undefined);

        return () => {
          alive = false;
          window.clearTimeout(settleTimer);
          window.removeEventListener("scroll", scheduleSettle);
          for (const cleanup of focusCleanups) {
            cleanup();
          }
          for (const link of readingLinks) {
            link.removeAttribute("tabindex");
          }
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("pagehide", persistScroll);
          for (const type of followInputs) {
            window.removeEventListener(type, stopFollow);
          }
          ScrollTrigger.removeEventListener("refreshInit", pinHeroBeforeRefresh);
          ScrollTrigger.removeEventListener("refresh", restoreScroll);
          history.scrollRestoration = previousRestoration;
          gsap.killTweensOf(progress);
          trigger.kill();
          delete root.dataset.returning;
          servicesMark?.style.removeProperty("top");
        };
      });

      // Reading layout: the #services marker sits on the services block.
      mm.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
        const servicesMark = root.querySelector<HTMLElement>("#services");
        const reading = root.querySelector<HTMLElement>(".services-handoff-reading");
        if (!servicesMark || !reading) {
          return;
        }
        const place = () => {
          servicesMark.style.top = `${Math.round(reading.getBoundingClientRect().top - root.getBoundingClientRect().top)}px`;
        };
        place();
        const observer = new ResizeObserver(place);
        observer.observe(root);
        return () => {
          observer.disconnect();
          servicesMark.style.removeProperty("top");
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      id="work"
      className="theme-paper relative z-[var(--z-raised)] bg-background text-foreground"
    >
      {/* The menu's Services link lands here; the top is set once the layout is measured. */}
      <span id="services" aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-px w-px" />
      <div className="work-track relative bg-background">
        <div className="work-stage relative h-[100dvh] items-center gap-8 overflow-hidden px-12 pt-[8rem] pb-12">
          <div className="work-stage-meta relative z-[1] h-full min-h-0 min-w-0">
            <h2 className="pointer-events-none absolute top-0 left-0 text-[clamp(2.6rem,4vw,4.75rem)] font-light leading-[0.95] tracking-[-0.04em]">
              {ui.workTitle[0]}{" "}
              <br />
              {ui.workTitle[1]}
            </h2>
            <div aria-hidden="true" className="flex h-full min-h-0 flex-col justify-center">
              <div className="relative min-h-[14rem]">
                {cases.map((item) => (
                  <div key={item.name} data-coordinate-project="" className="work-meta-card absolute inset-x-0 top-1/2">
                    <p className="text-[clamp(3.25rem,6vw,5.75rem)] font-medium leading-none tracking-[-0.04em] tabular-nums">
                      {item.index}
                    </p>
                    <p className="mt-6 max-w-[24ch] text-sm font-normal leading-relaxed">{item.tag}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="work-stage-scene relative z-[1] h-full min-w-0">
            <div aria-hidden="true" className="work-scene absolute inset-0 [perspective:1100px]">
              <ol className="absolute inset-0 [transform-style:preserve-3d]">
                {cases.map((item, index) => (
                  <li key={item.name} className="work-card pointer-events-none absolute top-1/2 left-1/2 w-[min(92%,32rem)] will-change-transform">
                    <div
                      className="work-card-frame relative h-[34dvh] overflow-hidden border-2 bg-surface"
                      style={{ borderColor: imageBorders[index] ?? "var(--foreground)" }}
                    >
                      <ResponsiveImage
                        src={item.image}
                        alt=""
                        width={item.width}
                        height={item.height}
                        sizes="(min-width: 768px) 40vw, 100vw"
                        className="max-w-none"
                        style={{ height: "100%", width: "100%", objectFit: "cover", objectPosition: item.focus }}
                        fallback={
                          <p className="flex h-full items-end px-4 py-6 text-sm text-foreground/70">{item.name}</p>
                        }
                      />
                      {item.href ? <ViewSquare /> : null}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="work-card-hits pointer-events-none absolute inset-0 z-[2]">
              {cases.map((item) =>
                item.href ? (
                  <TransitionLink
                    key={item.name}
                    href={item.href}
                    aria-label={ui.viewProject(item.name)}
                    data-coordinate-project=""
                    className="work-card-hit pointer-events-auto absolute top-0 left-0 block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
                  />
                ) : (
                  <div key={item.name} data-coordinate-project="" className="work-card-hit pointer-events-auto absolute top-0 left-0" />
                ),
              )}
            </div>
          </div>

          <div aria-hidden="true" className="work-stage-copy relative z-[1] h-full min-h-0 min-w-0">
            <ol className="absolute inset-0">
              {cases.map((item) => (
                <li key={item.name} data-coordinate-project="" className="work-copy absolute top-0 left-0 w-full">
                  <p className="text-sm font-normal leading-relaxed">{item.tag}</p>
                  <h3 className="mt-3 text-[clamp(2.75rem,3.6vw,4.25rem)] font-medium leading-[1.02] tracking-[-0.04em]">
                    {item.name}
                  </h3>
                  <p className="work-copy-body mt-4 text-base font-normal leading-relaxed text-copy">{item.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <ServicesHandoff services={services} variant="stage" />
      </div>

      <h2 className="work-reading-title px-5 pt-16 text-[clamp(2.75rem,10vw,4.25rem)] font-light leading-[0.95] tracking-[-0.04em]">
        {ui.workTitle[0]}{" "}
        <br />
        {ui.workTitle[1]}
      </h2>
      <ol className="work-reading grid">
        {cases.map((item, index) => (
          <li key={item.name} data-coordinate-project="" className="relative grid gap-6 px-5 py-16">
            <p className="text-sm font-normal tabular-nums">{item.index}</p>
            <p className="text-sm font-normal leading-relaxed">{item.tag}</p>
            <h3 className="text-[clamp(2.25rem,8vw,3rem)] font-medium leading-[1.05] tracking-[-0.04em]">
              {item.href ? (
                <TransitionLink href={item.href} className="after:absolute after:inset-0 after:z-[2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground">
                  {item.name}
                </TransitionLink>
              ) : (
                item.name
              )}
            </h3>
            <div
              className="relative border-2 bg-surface"
              style={{ borderColor: imageBorders[index] ?? "var(--foreground)" }}
            >
              <ResponsiveImage
                src={item.image}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="100vw"
                className="h-auto w-full"
                fallback={<p className="px-4 py-16 text-sm">{item.name}</p>}
              />
              {item.href ? <ViewSquare /> : null}
            </div>
            <p className="text-base font-normal leading-relaxed text-copy">{item.description}</p>
            <p className="text-sm font-normal leading-relaxed">{item.services}</p>
          </li>
        ))}
      </ol>
      <ServicesHandoff services={services} variant="reading" />
    </section>
  );
}

"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase);
CustomEase.create("out", "0.25, 1, 0.5, 1");
CustomEase.create("in", "0.5, 0, 0.75, 0");
CustomEase.create("inOut", "0.215, 0.61, 0.355, 1");

export { gsap, ScrollTrigger, useGSAP };

/** False for visitors who ask for reduced motion. Set before first paint in layout.tsx. */
export const moving = () => document.documentElement.dataset.mode === "motion";

/** The page's one smooth scroller. Null when motion is off. */
export const scroller: { lenis: Lenis | null } = { lenis: null };

const pageTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
const flag = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim() === "1";
const stageOf = (el: Element) => el.querySelector<HTMLElement>(".stage")!;

/**
 * The page's one transition: a shadow turns around a point, like the shadow on a dial, and brings the next scene
 * with it. `t` runs from 0 to 1. The point sits on an edge or a corner of the screen.
 */
const TURNS: Record<string, [number, number, number, number]> = {
  // x, y (0 to 1), first angle, last angle (in half turns, clockwise from the right)
  bottom: [0.5, 1, 1, 2], left: [0, 0, 0.5, 0], right: [1, 1, 1, 1.5], top: [0.5, 0, 1, 0],
};
export function shade(w: number, h: number, from: string, t: number) {
  if (t >= 1) return "none";
  const [px, py, a, b] = TURNS[from], x = px * w, y = py * h, far = (w + h) * 1.5;
  const points = [`${x}px ${y}px`];
  for (let i = 0; i <= 6; i++) {
    const angle = (a + ((b - a) * t * i) / 6) * Math.PI;
    points.push(`${(x + Math.cos(angle) * far).toFixed(1)}px ${(y + Math.sin(angle) * far).toFixed(1)}px`);
  }
  return `polygon(${points.join(",")})`;
}

/**
 * Where a scene starts and ends in the page. A shaded scene lies over the one before it, so it only starts once
 * the shadow has passed; a scene that holds stays still for one more screen while the next one passes over it.
 */
export function range(el: HTMLElement) {
  const screen = document.querySelector<HTMLElement>(".probe")!.offsetHeight, top = pageTop(el);
  const start = top + (flag(el, "--shaded") ? screen : 0);
  const end = top + el.offsetHeight - screen * (flag(el, "--held") ? 2 : 1);
  return { top, start, end: Math.max(end, start + 1), screen };
}

/** Go to a scene by id, landing after its shadow, or on its finished picture if it asks for that. */
export function go(id: string, instant = false) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.matches(".scene") ? Math.ceil(range(el)[el.dataset.land === "end" ? "end" : "start"]) : pageTop(el);
  const { lenis } = scroller;
  if (lenis) lenis.scrollTo(y, { immediate: instant, force: true, duration: gsap.utils.clamp(1.4, 3, Math.abs(y - window.scrollY) / window.innerHeight / 5), easing: gsap.parseEase("inOut") });
  else window.scrollTo({ top: y, behavior: "instant" });
}

type Words = { play: () => void; hide: () => void };
/** Splits text into words that rise and settle. Slow in, fast out. */
export function words(target: Element): Words {
  const list = SplitText.create(target, { type: "words", aria: "none" }).words;
  const away = { opacity: 0, y: 20, rotate: 3 };
  gsap.set(list, away);
  return {
    play: () => { gsap.fromTo(list, away, { opacity: 1, y: 0, rotate: 0, duration: 1.6, stagger: 0.03, delay: 0.2, ease: "out", overwrite: true }); },
    hide: () => { gsap.to(list, { opacity: 0, duration: 0.25, ease: "out", overwrite: true }); },
  };
}

type Scene = {
  el: HTMLElement;
  desk: boolean;
  /** True when the stage is stuck to the screen and scrolling plays the scene. */
  pinned: boolean;
  all: <T extends Element = HTMLElement>(selector: string) => T[];
  one: <T extends Element = HTMLElement>(selector: string) => T;
  /** A timeline that follows the scrollbar for the length of the scene. */
  scrub: (vars?: ScrollTrigger.Vars) => gsap.core.Timeline;
};

/**
 * Sets up one section: its shadow, its word reveals, and whatever `build` adds. Everything is undone when the
 * screen crosses the desktop size. Does nothing when motion is off, where the plain layout is already complete.
 */
export function useScene(ref: RefObject<HTMLElement | null>, build?: (scene: Scene) => void | (() => void)) {
  useGSAP(() => {
    if (!moving()) return;
    const el = ref.current!, stage = stageOf(el);
    gsap.matchMedia().add({ desk: "(min-width: 1024px)", phone: "(max-width: 1023.98px)" }, (context) => {
      const pinned = el.matches(".pin");
      const all = <T extends Element = HTMLElement>(s: string) => [...el.querySelectorAll<T>(s)];
      if (flag(el, "--shaded")) {
        const turn = { t: 0 };
        const draw = () => { stage.style.clipPath = shade(stage.offsetWidth, stage.offsetHeight, el.dataset.shade!, turn.t); };
        gsap.fromTo(turn, { t: 0 }, {
          t: 1, ease: "none", onUpdate: draw,
          scrollTrigger: { start: () => range(el).top, end: () => range(el).start, scrub: true, invalidateOnRefresh: true, onRefresh: draw },
        });
      }
      all("[data-words]").forEach((target) => {
        const text = words(target);
        if (pinned && stage.contains(target)) ScrollTrigger.create({ start: () => range(el).start - range(el).screen * 0.35, end: "max", onEnter: text.play, onLeaveBack: text.hide });
        else ScrollTrigger.create({ trigger: target, start: "top 88%", onEnter: text.play, onLeaveBack: text.hide });
      });
      const undo = build?.({
        el, pinned, all, desk: !!context.conditions?.desk,
        one: <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!,
        scrub: (vars) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { start: () => range(el).start, end: () => range(el).end, scrub: true, invalidateOnRefresh: true, ...vars } }),
      });
      return () => { undo?.(); stage.style.clipPath = ""; };
    });
  }, { scope: ref });
}

"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { go, gsap, moving, range, scroller, ScrollTrigger } from "@/lib/motion";

/** Heavy, smooth scrolling for the whole page, and in-page links that land in the right place inside pinned scenes. */
export function Smooth() {
  useEffect(() => {
    const undo: (() => void)[] = [];
    if (moving()) {
      const lenis = (scroller.lenis = new Lenis({ duration: 1.8, wheelMultiplier: 0.65 }));
      const tick = (t: number) => lenis.raf(t * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      undo.push(() => { gsap.ticker.remove(tick); lenis.destroy(); scroller.lenis = null; });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = link.hash.slice(1);
      e.preventDefault();
      history.pushState(null, "", link.hash);
      go(id);
      document.getElementById(id)?.focus({ preventScroll: true });
    };
    // A keyboard can reach a control in a scene that is still covered. Bring that scene on screen first.
    const focus = (e: FocusEvent) => {
      const target = e.target as HTMLElement, scene = target.closest<HTMLElement>(".scene");
      if (!moving() || !scene || target === scene || !target.matches(":focus-visible") || !target.closest(".stage")) return;
      const { start, end } = range(scene);
      if (window.scrollY < (scene.dataset.land ? end : start) - 2 || window.scrollY > end + 2) go(scene.id, true);
    };
    const jump = () => { if (location.hash) go(location.hash.slice(1), true); };
    document.addEventListener("click", click);
    document.addEventListener("focusin", focus);
    window.addEventListener("popstate", jump);
    const first = setTimeout(jump, 120);
    undo.push(() => { clearTimeout(first); document.removeEventListener("click", click); document.removeEventListener("focusin", focus); window.removeEventListener("popstate", jump); });
    return () => undo.forEach((f) => f());
  }, []);
  return null;
}

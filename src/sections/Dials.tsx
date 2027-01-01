"use client";

import { useRef } from "react";
import { BASE, DIALS } from "@/content";
import { useScene, words } from "@/lib/motion";
import type { Show } from "@/lib/dials";

/** Six plaster dials pass by. Each gets a short day of its own: scroll, and the sun moves over it. */
export function Dials() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(root, ({ el, one, all, scrub }) => {
    const c = canvas.current!, stage = one(".stage"), items = all(".dial");
    const text = items.map((d) => [...d.querySelectorAll("h3, p")].map(words));
    let scene: Show | null = null, gone = false, live = -1;
    const at = { p: 0 };
    const show = (i: number) => {
      if (i === live) return;
      text[live]?.forEach((t) => t.hide());
      live = i;
      text[i]?.forEach((t) => t.play());
      items.forEach((d, k) => d.toggleAttribute("data-on", k === i));
    };
    const pick = (p: number) => { const n = p * items.length, i = Math.min(items.length - 1, Math.floor(n)); return i < items.length - 1 && n - i > 0.86 ? i + 1 : i; };
    // Built once the opening animation is over, so the work is done before anyone scrolls here.
    const later = setTimeout(async () => {
      const { show: build } = await import("@/lib/dials");
      if (gone) return;
      try {
        scene = build(c);
        scene.draw(at.p);
        size.observe(stage);
        el.dataset.live = "";
        Object.assign(c, { still: scene.still });
      } catch { /* No 3D here: the pictures stay. */ }
    }, 2800);
    const size = new ResizeObserver(() => scene?.size(stage.offsetWidth, stage.offsetHeight));
    scrub({ onEnter: (self) => show(pick(self.progress)), onLeaveBack: () => show(-1) })
      .to(at, { p: 1, duration: 1, onUpdate: () => { scene?.draw(at.p); if (at.p > 0) show(pick(at.p)); } });
    return () => { gone = true; clearTimeout(later); size.disconnect(); scene?.stop(); delete el.dataset.live; items.forEach((d) => d.removeAttribute("data-on")); };
  });
  return (
    <section ref={root} id="dials" className="scene pin dials" data-shade="left" data-hold tabIndex={-1} aria-labelledby="dials-title">
      <div className="stage paper">
        <canvas ref={canvas} aria-hidden="true" />
        <h2 id="dials-title" className="label">Six ways to catch a shadow</h2>
        <ul>
          {DIALS.map((d) => (
            <li key={d.id} className="dial">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${BASE}/dials/${d.id}.webp`} alt="" width={960} height={720} loading="lazy" decoding="async" />
              <h3 className="display">{d.name}</h3>
              <div><p className="lead">{d.type}</p><p>{d.text}</p><p className="muted">{d.place}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

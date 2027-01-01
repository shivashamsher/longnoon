"use client";

import { useRef } from "react";
import { Cast } from "@/components/Cast";
import { gsap, useScene } from "@/lib/motion";

/** The sun crosses the first screen, and the shadow of the headline swings and shortens to match. */
export function Morning() {
  const root = useRef<HTMLElement>(null);
  useScene(root, ({ one, scrub }) => {
    const stage = one(".stage"), at = { rise: 0, day: 0 };
    const draw = () => {
      stage.style.setProperty("--sun", (0.02 + at.rise * 0.22 + at.day * 0.74).toFixed(4));
    };
    draw();
    gsap.to(at, { rise: 1, duration: 2.6, ease: "out", onUpdate: draw });
    scrub().to(at, { day: 1, duration: 1, onUpdate: draw }).to({}, { duration: 0.08 });
    return () => { stage.style.removeProperty("--sun"); };
  });
  return (
    <section ref={root} id="top" className="scene pin morning" data-hold tabIndex={-1} aria-labelledby="top-title">
      <div className="stage paper">
        <h1 id="top-title" className="sr">Told by light</h1>
        <i className="sun" aria-hidden="true" />
        <Cast lines={["Told", "by light"]} />
        <p className="lead morning-lead" data-words>Longnoon makes sundials for gardens, walls and squares.</p>
        <p className="label morning-note">Calculated, cut and set<br />for one place</p>
      </div>
    </section>
  );
}

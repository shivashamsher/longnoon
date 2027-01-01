"use client";

import { useRef } from "react";
import { STEPS } from "@/content";
import { gsap, useScene } from "@/lib/motion";
import { fix, hourAngle } from "@/lib/sun";
import { shadowPath } from "@/components/FlatDial";

const LAT = 45, R = 330;
const HOURS = Array.from({ length: 13 }, (_, i) => i + 6).map((h) => {
  const a = (hourAngle(h, LAT) * Math.PI) / 180;
  return { h, x: fix(Math.sin(a) * R), y: fix(-Math.cos(a) * R), tx: fix(Math.sin(a) * (R - 34)), ty: fix(-Math.cos(a) * (R - 34) + 7) };
});

/** One dial is drawn, calculated, cut and set as the visitor scrolls through the four steps. */
export function Making() {
  const root = useRef<HTMLElement>(null);
  useScene(root, ({ one, all, scrub }) => {
    const steps = all(".step"), bars = all(".step i"), shadow = one<SVGPathElement>(".m-shadow"), at = { p: 0, h: 7 };
    const show = (p: number) => {
      const n = Math.min(steps.length - 1, Math.floor(p * steps.length));
      steps.forEach((s, i) => { s.toggleAttribute("data-on", i === n); bars[i].style.transform = `scaleX(${gsap.utils.clamp(0, 1, p * steps.length - i)})`; });
    };
    show(0);
    const lines = all<SVGLineElement>(".m-hour"), numbers = all<SVGTextElement>(".m-number");
    const tl = scrub();
    tl.fromTo(".m-north", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45 }, 0.05)
      .fromTo(".m-sky", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, stagger: 0.12 }, 0.2)
      .fromTo(lines, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3, stagger: 0.045 }, 1)
      .fromTo(numbers, { opacity: 0 }, { opacity: 1, duration: 0.1, stagger: 0.045 }, 1.25)
      .fromTo(".m-plate", { attr: { r: 0 } }, { attr: { r: R + 30 }, duration: 0.7 }, 2.05)
      .fromTo(".m-sky", { opacity: 1 }, { opacity: 0, duration: 0.3 }, 2.1)
      .fromTo(".m-blade", { scaleY: 0 }, { scaleY: 1, duration: 0.25, svgOrigin: "0 0" }, 2.95)
      .to(at, { h: 15.5, duration: 0.8, onUpdate: () => shadow.setAttribute("d", shadowPath(at.h, LAT)) }, 3.15)
      .fromTo(shadow, { opacity: 0 }, { opacity: 1, duration: 0.08 }, 3.12)
      .to(at, { p: 1, duration: 4, onUpdate: () => show(at.p) }, 0);
    return () => { steps.forEach((s) => s.removeAttribute("data-on")); bars.forEach((b) => { b.style.transform = ""; }); };
  });
  return (
    <section ref={root} id="making" className="scene pin making" data-shade="top" tabIndex={-1} aria-labelledby="making-title">
      <div className="stage ink">
        <h2 id="making-title" className="label">Four steps, two visits</h2>
        <svg className="drawing" viewBox="-400 -400 800 800" aria-hidden="true">
          <path className="m-sky" pathLength={1} d="M-380 40A380 330 0 0 1 380 40" /><path className="m-sky" pathLength={1} d="M-380 120A380 210 0 0 1 380 120" /><path className="m-sky" pathLength={1} d="M-380 200A380 90 0 0 1 380 200" />
          <circle className="m-plate" r={R + 30} />
          <g className="m-face">
            <path className="m-shadow" d={shadowPath(14, LAT)} />
            {HOURS.map(({ h, x, y, tx, ty }) => <g key={h}><line className="m-hour" pathLength={1} x1={fix(x * 0.16)} y1={fix(y * 0.16)} x2={fix(x * 0.82)} y2={fix(y * 0.82)} /><text className="m-number" x={tx} y={ty}>{h}</text></g>)}
            <path className="m-blade" d="M-5 0H5L1 -150H-1z" />
          </g>
          <line className="m-north" pathLength={1} x1={0} y1={390} x2={0} y2={-268} />
        </svg>
        <ol>{STEPS.map(([name, text]) => <li key={name} className="step"><i aria-hidden="true" /><h3 className="heading">{name}</h3><p>{text}</p></li>)}</ol>
      </div>
    </section>
  );
}

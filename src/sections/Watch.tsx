"use client";

import { useRef, useState } from "react";
import { useScene } from "@/lib/motion";
import { ahead, dayName, declination, fix, minutes } from "@/lib/sun";

const X = 17, Y = 15;
const point = (day: number) => [fix(ahead(day) * X), fix(-declination(day) * Y)];
const EIGHT = `M${Array.from({ length: 73 }, (_, i) => point(1 + i * 5).join(" ")).join("L")}z`;
const FIRSTS = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];

/** Photograph the sun at noon every day for a year and it draws this figure. The visitor scrolls through that year. */
export function Watch() {
  const root = useRef<HTMLElement>(null);
  const [day, setDay] = useState(307);
  useScene(root, ({ scrub }) => {
    const year = { d: 1 };
    scrub().to(year, { d: 365, duration: 1, onUpdate: () => setDay(Math.round(year.d)) });
  });
  const off = ahead(day), [x, y] = point(day), side = off >= 0 ? "ahead of" : "behind";
  return (
    <section ref={root} id="watch" className="scene pin watch" data-shade="right" tabIndex={-1} aria-labelledby="watch-title">
      <div className="stage ink">
        <h2 id="watch-title" className="display" data-words>The sun is never late. Your watch is.</h2>
        <svg className="eight" viewBox="-340 -400 680 800" aria-hidden="true">
          <line x1={0} y1={-390} x2={0} y2={390} className="axis" />
          <path d={EIGHT} />
          {FIRSTS.map((d) => { const [cx, cy] = point(d); return <circle key={d} cx={cx} cy={cy} r={3.5} />; })}
          <line x1={0} y1={y} x2={x} y2={y} className="gap" />
          <circle cx={x} cy={y} r={20} />
        </svg>
        <div className="watch-side">
          <p>Clocks pretend every day is the same length. The Earth&apos;s orbit disagrees, by up to 16 minutes. Mark the noon sun daily for a year and the difference draws a figure of eight.</p>
          <label className="slider"><span>{dayName(day)}</span><input type="range" min={1} max={365} value={day} onChange={(e) => setDay(+e.target.value)} aria-label="Day of the year" aria-valuetext={`${dayName(day)}: a sundial is ${minutes(off)} minutes ${side} a clock`} /></label>
        </div>
        <p className="big-time"><span className="sr">On {dayName(day)} a sundial is </span>{minutes(off)}<span className="unit">minutes {side}<br />your watch</span></p>
      </div>
    </section>
  );
}

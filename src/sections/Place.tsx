"use client";

import { useEffect, useRef, useState } from "react";
import { FlatDial } from "@/components/FlatDial";
import { CITIES } from "@/content";
import { gsap, moving, useScene } from "@/lib/motion";
import { clock, hourAngle } from "@/lib/sun";

/** A working dial. Scrolling moves the sun; choosing a place bends every hour line to that latitude. */
export function Place() {
  const root = useRef<HTMLElement>(null);
  const [hour, setHour] = useState(9);
  const [lat, setLat] = useState(38.7);
  const now = useRef(38.7);
  const bend = useRef<gsap.core.Tween>(null);
  useEffect(() => () => { bend.current?.kill(); }, []);
  useScene(root, ({ scrub }) => {
    const sun = { h: 6.25 };
    scrub().to(sun, { h: 17.75, duration: 1, onUpdate: () => setHour(Math.round(sun.h * 30) / 30) });
  });

  const move = (to: number, slowly: boolean) => {
    bend.current?.kill();
    const from = { v: now.current };
    const set = (v: number) => { now.current = v; setLat(v); };
    if (!slowly || !moving()) return set(to);
    bend.current = gsap.to(from, { v: to, duration: 1.4, ease: "out", onUpdate: () => set(from.v) });
  };
  const city = CITIES.find(([, l]) => Math.abs(l - lat) < 0.06)?.[0];
  const shown = lat.toFixed(1);
  return (
    <section ref={root} id="place" className="scene pin place" data-shade="bottom" data-hold tabIndex={-1} aria-labelledby="place-title">
      <div className="stage ink">
        <h2 id="place-title" className="display" data-words>Every dial is cut for one place</h2>
        <FlatDial lat={lat} hour={hour} />
        <div className="place-side">
          <p>Move a dial north or south and its hours go wrong. The lines have to be drawn again. Try it.</p>
          <ul className="cities">{CITIES.map(([name, l]) => <li key={name}><button type="button" aria-pressed={city === name} onClick={() => move(l, true)}>{name}<span>{l.toFixed(1)}°</span></button></li>)}</ul>
          <label className="slider"><span>Latitude {shown}°</span><input type="range" min={10} max={70} step={0.1} value={shown} onChange={(e) => move(+e.target.value, false)} aria-valuetext={`${shown} degrees north`} /></label>
          <p className="place-fact" aria-live="polite">{city ? `In ${city}` : "Here"}, the 9 o&apos;clock line sits {Math.abs(hourAngle(9, lat)).toFixed(0)}° from noon.</p>
        </div>
        <p className="big-time" aria-hidden="true">{clock(hour)}</p>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { EMAIL, LINKS } from "@/content";
import { range, scroller } from "@/lib/motion";
import { clock } from "@/lib/sun";

const DAWN = 5, DUSK = 21;

/** Scrolling the page is one day: the little dial and the clock in the header run from dawn to dusk. */
export function Nav() {
  const time = useRef<HTMLSpanElement>(null);
  const hand = useRef<SVGPathElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState(-1);

  useEffect(() => {
    let starts: number[] = [], end = 1, frame = 0;
    const draw = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / end));
      time.current!.textContent = clock(DAWN + p * (DUSK - DAWN));
      hand.current!.style.transform = `rotate(${-120 + p * 240}deg)`;
      setHere(starts.findLastIndex((s) => window.scrollY >= s - 4));
    };
    const measure = () => {
      starts = LINKS.map(([id]) => range(document.getElementById(id)!).start);
      end = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      draw();
    };
    const scroll = () => { frame ||= requestAnimationFrame(draw); };
    const size = new ResizeObserver(measure);
    size.observe(document.body);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => { cancelAnimationFrame(frame); size.disconnect(); window.removeEventListener("scroll", scroll); };
  }, []);

  useEffect(() => {
    if (!open) return;
    scroller.lenis?.stop();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => { scroller.lenis?.start(); window.removeEventListener("keydown", key); };
  }, [open]);

  return (
    <>
      <header className="top">
        <a href="#top" className="home" aria-label="Longnoon, back to the start">
          <svg viewBox="-12 -12 24 24" aria-hidden="true"><circle r="11" fill="none" stroke="currentColor" strokeWidth="1.5" /><path ref={hand} d="M-2 0 0 -10.5 2 0z" fill="currentColor" /></svg>Longnoon
        </a>
        <span ref={time} className="day" aria-hidden="true">05:00</span>
        <nav className="links" aria-label="Sections">
          {LINKS.slice(0, 6).map(([id, name], i) => <a key={id} href={`#${id}`} aria-current={here === i ? "true" : undefined}><span className="roll"><span>{name}</span><span aria-hidden="true">{name}</span></span></a>)}
        </nav>
        <a className="commission" href="#contact"><span className="roll"><span>Commission a dial</span><span aria-hidden="true">Commission a dial</span></span></a>
        <button ref={button} type="button" className="menu-key" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      </header>
      <div id="menu" className="menu" data-open={open || undefined} data-lenis-prevent>
        <nav aria-label="Menu">{LINKS.map(([id, name], i) => <a key={id} href={`#${id}`} aria-current={here === i ? "true" : undefined} onClick={() => { scroller.lenis?.start(); setOpen(false); }}>{name}</a>)}</nav>
        <a className="lead" href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </div>
    </>
  );
}

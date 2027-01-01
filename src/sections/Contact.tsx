"use client";

import { useRef, type CSSProperties } from "react";
import { Cast } from "@/components/Cast";
import { EMAIL } from "@/content";
import { gsap, useScene } from "@/lib/motion";

const BRIEF = `mailto:${EMAIL}?subject=${encodeURIComponent("A dial for…")}&body=${encodeURIComponent("The place:\nTown or city:\nWhat I have in mind:\n\n(A photo taken at midday helps.)\n")}`;

/** The sun sets behind the last words, then opens until night fills the screen. */
export function Contact() {
  const root = useRef<HTMLElement>(null);
  useScene(root, ({ one, all, scrub }) => {
    const stage = one(".stage"), at = { sun: 0.5, r: 0 };
    const draw = () => { stage.style.setProperty("--sun", at.sun.toFixed(4)); stage.style.setProperty("--r", at.r.toFixed(4)); };
    draw();
    gsap.set(all(".contact-foot > *"), { opacity: 0, y: 20 });
    scrub().to(at, { sun: 0.93, duration: 1, onUpdate: draw })
      .to(at, { r: 1, duration: 0.9, ease: "in", onUpdate: draw }, 1)
      .to(all(".contact-foot > *"), { opacity: 1, y: 0, duration: 0.25, stagger: 0.06 }, 1.8)
      .to({}, { duration: 0.1 });
    return () => { stage.style.removeProperty("--sun"); stage.style.removeProperty("--r"); };
  });
  const title = ["Meet", "at noon"];
  return (
    <section ref={root} id="contact" className="scene pin contact" data-land="end" tabIndex={-1} aria-labelledby="contact-title">
      <div className="stage paper" style={{ "--sun": 0.93, "--r": 1 } as CSSProperties}>
        <h2 id="contact-title" className="sr">Meet at noon</h2>
        <Cast lines={title} />
        <div className="night ink">
          <Cast lines={title} lit={false} />
          <div className="contact-foot">
            <p className="lead">Tell us where the light falls. A place, a photo taken at midday, and a rough idea are enough to begin.</p>
            <p><span className="label">Commissions</span><a className="text-link" href={BRIEF}>{EMAIL}</a></p>
            <p><span className="label">Workshop</span>Open on clear days</p>
            <p className="muted legal">Longnoon is a made-up brand, created to show this design.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

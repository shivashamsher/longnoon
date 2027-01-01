"use client";

import { useRef } from "react";
import { BASE, MATERIALS } from "@/content";
import { ScrollTrigger, useScene } from "@/lib/motion";

/** Five materials. Pointing at a name lays the material itself behind it. */
export function Materials() {
  const root = useRef<HTMLElement>(null);
  useScene(root, ({ el, one }) => {
    // Taller than the screen on some sizes: it stops with its end showing, so the next scene can pass over it.
    const stage = one(".stage");
    const size = new ResizeObserver(() => { el.style.setProperty("--tall", `${stage.offsetHeight}px`); ScrollTrigger.refresh(); });
    size.observe(stage);
    return () => { size.disconnect(); el.style.removeProperty("--tall"); };
  });
  return (
    <section ref={root} id="materials" className="scene flow materials" tabIndex={-1} aria-labelledby="materials-title">
      <div className="stage paper">
        <h2 id="materials-title" className="display" data-words>Chosen for how they age</h2>
        <ul>
          {MATERIALS.map(([name, id, text]) => (
            <li key={id} style={{ "--grain": `url(${BASE}/materials/${id}.webp)` } as React.CSSProperties}>
              <i aria-hidden="true" /><h3>{name}</h3><p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { QUESTIONS } from "@/content";
import { useScene } from "@/lib/motion";

export function Questions() {
  const root = useRef<HTMLElement>(null);
  useScene(root);
  return (
    <section ref={root} id="questions" className="scene questions" tabIndex={-1} aria-labelledby="questions-title">
      <div className="stage paper">
        <h2 id="questions-title" className="display" data-words>Fair questions</h2>
        <div>{QUESTIONS.map(([q, a], i) => <details key={q} name="questions" open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div>
    </section>
  );
}

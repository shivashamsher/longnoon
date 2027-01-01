"use client";

import { useEffect, useRef } from "react";
import { moving } from "@/lib/motion";

/** A small dot that opens into a disc over links. Mouse only; touch keeps its own behaviour. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!moving() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      document.documentElement.dataset.cursor = "";
      el.style.translate = `${e.clientX}px ${e.clientY}px`;
      const t = e.target as Element;
      el.dataset.on = t.closest("a, button, summary, input") ? "link" : "";
    };
    const leave = () => { delete document.documentElement.dataset.cursor; };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => { leave(); window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("mouseleave", leave); };
  }, []);
  return <div ref={ref} className="cursor" aria-hidden="true"><i /></div>;
}

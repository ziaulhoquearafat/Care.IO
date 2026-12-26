"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

/**
 * Motion for public pages. Mark elements with data-rise (comes up as the page opens), data-reveal (comes up on
 * scroll) or data-drift (moves slower than the page). Nothing moves for people who asked for less motion, and
 * everything is simply visible without scripts.
 */
export function Motion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const ease = "expo.out";
      gsap.from("[data-rise]", { y: 48, autoAlpha: 0, duration: 1.1, stagger: 0.09, ease, clearProps: "all" });
      for (const el of gsap.utils.toArray<HTMLElement>("[data-reveal]"))
        gsap.from(el, { y: 56, autoAlpha: 0, duration: 1, ease, clearProps: "all", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      for (const el of gsap.utils.toArray<HTMLElement>("[data-drift]"))
        gsap.fromTo(el, { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: el.parentElement, scrub: 0.6 } });
    });
    return () => media.revert();
  }, []);
  return <div ref={root}>{children}</div>;
}

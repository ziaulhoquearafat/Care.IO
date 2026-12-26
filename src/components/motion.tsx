"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useLayoutEffect, useRef } from "react";

/** A page's own scenes, on top of the shared ones. Selector strings only match inside the page. */
export type Scene = (tools: { wide: boolean; q: <T extends Element = HTMLElement>(selector: string) => T[] }) => void | (() => void);

/**
 * Motion for public pages. Mark elements with data-rise (comes up as the page opens), data-reveal (comes up on
 * scroll), data-drift (moves slower than the page), data-lines (a heading slides up line by line), data-words
 * (words light up as you scroll) or data-wipe (a list's items are uncovered one by one). Nothing moves for people
 * who asked for less motion, and everything is simply visible without scripts.
 */
export function Motion({ scene, className, children }: { scene?: Scene; className?: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  // A layout effect, so pinned sections are put back before React takes the page away.
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const el = root.current!;
    const q = <T extends Element = HTMLElement>(selector: string) => [...el.querySelectorAll<T>(selector)];
    const media = gsap.matchMedia(el);
    media.add(
      { wide: "(min-width:1001px) and (min-height:620px) and (prefers-reduced-motion:no-preference)", any: "(prefers-reduced-motion:no-preference)" },
      (context) => {
        const { wide, any } = context.conditions!;
        if (!any) return;
        const ease = "expo.out";
        const cleanup = scene?.({ wide, q });
        if (q("[data-rise]").length) gsap.from("[data-rise]", { y: 48, autoAlpha: 0, duration: 1.1, stagger: 0.09, ease, clearProps: "all" });
        for (const item of q("[data-reveal]"))
          gsap.from(item, { y: 56, autoAlpha: 0, duration: 1, ease, clearProps: "all", scrollTrigger: { trigger: item, start: "top 92%", once: true } });
        for (const item of q("[data-drift]"))
          gsap.fromTo(item, { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: item.parentElement, scrub: 0.6 } });
        for (const item of q("[data-lines]"))
          SplitText.create(item, {
            type: "lines",
            mask: "lines",
            linesClass: "pb-[.12em] -mb-[.12em]",
            autoSplit: true,
            onSplit: (split) => gsap.from(split.lines, { yPercent: 115, stagger: 0.1, duration: 1.1, ease, scrollTrigger: { trigger: item, start: "top 82%" } }),
          });
        for (const item of q("[data-words]")) {
          const split = SplitText.create(item, { type: "words" });
          gsap.from(split.words, { opacity: 0.16, stagger: 0.1, ease: "none", scrollTrigger: { trigger: item, start: "top 78%", end: "bottom 48%", scrub: 0.6 } });
        }
        for (const item of q("[data-wipe]"))
          gsap.from(item.children, { clipPath: "inset(0% 100% 0% 0%)", stagger: 0.14, duration: 1.1, ease, clearProps: "clipPath", scrollTrigger: { trigger: item, start: "top 85%" } });
        // Pinned sections carry a refreshPriority, so they're measured before what comes after them.
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        // Arriving at /#how: the pinned sections have just made the page taller, so go to the section again.
        const target = location.hash && document.getElementById(location.hash.slice(1));
        if (target && el.contains(target)) requestAnimationFrame(() => (target.closest(".pin-spacer") ?? target).scrollIntoView({ behavior: "instant" }));
        return cleanup;
      },
    );
    // Opening a question or loading a photo moves everything below it.
    const again = () => ScrollTrigger.refresh();
    el.addEventListener("toggle", again, true);
    window.addEventListener("load", again);
    return () => {
      el.removeEventListener("toggle", again, true);
      window.removeEventListener("load", again);
      media.revert();
    };
  }, [scene]);
  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}

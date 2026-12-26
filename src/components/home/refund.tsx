"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

/** The cancellation rule, to try out. It slides by itself once as it comes into view, until someone takes over. */
export function Refund() {
  const [hours, setHours] = useState(20);
  const root = useRef<HTMLDivElement>(null);
  const taken = useRef(false);
  const take = () => {
    taken.current = true;
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const at = { hours: 22 };
      gsap.to(at, {
        hours: 3,
        ease: "none",
        onUpdate: () => {
          if (!taken.current) setHours(Math.round(at.hours));
        },
        scrollTrigger: { trigger: root.current, start: "top 78%", end: "top 18%", scrub: 0.6 },
      });
    });
    return () => media.revert();
  }, []);

  const back = hours >= 6;
  return (
    <div ref={root}>
      <output htmlFor="hours-before" className={back ? "" : "no"}>{back ? "All of it" : "Nothing"}</output>
      <p className="why">
        {hours === 1 ? "1 hour" : `${hours} hours`} to go.{" "}
        {back ? "The full fee goes back to where it came from." : "The fee stays with the clinic now, because nobody else can take the time."}
      </p>
      <label htmlFor="hours-before" className="font-semibold">Hours before your visit</label>
      <input id="hours-before" type="range" min={0} max={24} value={hours} onPointerDown={take} onKeyDown={take} onChange={(e) => { take(); setHours(Number(e.target.value)); }} />
      <div className="ends"><span>Now</span><span>6 hours</span><span>24 hours</span></div>
    </div>
  );
}

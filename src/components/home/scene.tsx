"use client";

import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { Motion, type Scene } from "@/components/motion";

// The home page's scenes, following the approved design.
const scene: Scene = ({ wide, q }) => {
  const has = (selector: string) => q(selector).length > 0;
  const ease = "expo.out";
  const tl = (trigger: Element | string, vars: ScrollTrigger.Vars = {}) =>
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger, scrub: 0.6, ...vars } });
  const from = (target: gsap.TweenTarget, trigger: Element | string, vars: gsap.TweenVars, start = "top 82%") =>
    gsap.from(target, { duration: 1.1, ease, ...vars, scrollTrigger: { trigger, start } });
  const cleanups: (() => void)[] = [];

  gsap
    .timeline({ defaults: { ease, duration: 1.1 } })
    .from(".hero .who", { yPercent: 14, autoAlpha: 0, duration: 1.6 })
    .from(".hero .ln i", { yPercent: 110, stagger: 0.12, duration: 1.3 }, 0.15)
    .from(".hero .glow", { scale: 0.6, autoAlpha: 0, duration: 1.8 }, 0)
    .from(".hero .sub", { autoAlpha: 0, x: -30 }, 0.7)
    .from(".hero .find", { y: 90, autoAlpha: 0 }, 0.75);
  tl(".hero", { start: "top top", end: "bottom top" })
    .to(".hero .who", { scale: 1.16, y: "9%", transformOrigin: "50% 20%" }, 0)
    .to(".hero h1", { xPercent: -16 }, 0)
    .to(".hero .ln:nth-child(2)", { x: "7vw" }, 0)
    .to(".hero .ln:nth-child(3)", { x: "15vw" }, 0)
    .to(".hero .glow", { scale: 1.5 }, 0);

  const film = tl(".film", { start: "top top", end: "+=130%", pin: true, refreshPriority: 3 });
  film
    .fromTo(
      ".frame",
      { clipPath: wide ? "inset(20% 31% 20% 31% round 26px)" : "inset(24% 9% 24% 9% round 22px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1 },
    )
    .fromTo(".frame img", { scale: 1.35 }, { scale: 1, duration: 1.4 }, 0)
    .from(".shade", { opacity: 0, duration: 0.4 }, 0.75)
    .from(".frame h2 span", { yPercent: 115, stagger: 0.16, duration: 0.4, ease: "power3.out" }, 0.85)
    .to({}, { duration: 0.2 });

  q(".row").forEach((row, i) => {
    tl(row, { start: "top 100%", end: "top 62%" })
      .from(row.querySelector("b"), { x: (i % 2 ? 1 : -1) * (wide ? 260 : 60) })
      .from(row.querySelectorAll("span"), { opacity: 0 }, 0.45);
  });

  const [track] = q(".track");
  if (track && wide) {
    track.classList.add("go");
    const far = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const slide = gsap.to(track, {
      x: () => -far(),
      ease: "none",
      scrollTrigger: { trigger: ".docs", start: "top top", end: () => "+=" + Math.max(1, far()), pin: true, scrub: 0.6, invalidateOnRefresh: true, refreshPriority: 2 },
    });
    // Tabbing to a doctor off the side scrolls the page to where they're on screen.
    const focus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      const card = target.closest("article");
      const st = slide.scrollTrigger!;
      if (card && target.matches(":focus-visible")) window.scrollTo(0, st.start + Math.min(far(), Math.max(0, card.offsetLeft - window.innerWidth * 0.3)));
    };
    track.addEventListener("focusin", focus);
    cleanups.push(() => {
      track.classList.remove("go");
      track.removeEventListener("focusin", focus);
    });
  }

  const steps = q(".steps li");
  if (wide) {
    gsap.set(".p2,.p3", { yPercent: 101 });
    gsap.set(steps.slice(1), { opacity: 0.4 });
    tl(".how", { start: "top top", end: "+=170%", pin: true, refreshPriority: 1 })
      .from(".phone", { rotate: 7, yPercent: 9, duration: 0.5 })
      .to(".p2", { yPercent: 0, duration: 0.6 }, 0.7)
      .to(".p1", { scale: 0.9, duration: 0.6 }, 0.7)
      .to(steps[0], { opacity: 0.4, duration: 0.3 }, 0.8)
      .to(steps[1], { opacity: 1, duration: 0.3 }, 0.8)
      .to(".p3", { yPercent: 0, duration: 0.6 }, 1.8)
      .to(".p2", { scale: 0.9, duration: 0.6 }, 1.8)
      .to(steps[1], { opacity: 0.4, duration: 0.3 }, 1.9)
      .to(steps[2], { opacity: 1, duration: 0.3 }, 1.9)
      .from(".p3 strong", { scale: 0.3, duration: 0.5 }, 2.1)
      .to({}, { duration: 0.4 });
  } else {
    from(steps, ".steps ol", { x: 50, autoAlpha: 0, stagger: 0.14 });
    gsap.set(".p2,.p3", { yPercent: 101 });
    tl(".phone", { start: "top 60%", end: "bottom 70%" }).to(".p2", { yPercent: 0 }).to(".p3", { yPercent: 0 }, "+=.4");
  }

  if (has(".fees td span")) from(".fees td span", ".fees table", { yPercent: 120, autoAlpha: 0, stagger: 0.045 });

  tl(".fan", { start: "top 92%", end: "center 52%" })
    .from(".c1", { y: 0, rotate: 0, scale: 0.86 }, 0)
    .from(".c2", { rotate: -16, scale: 0.9 }, 0)
    .from(".c3", { y: 0, rotate: 14 }, 0);

  SplitText.create(".family h2", {
    type: "words",
    onSplit: (s) => from(s.words, ".family h2", { autoAlpha: 0, filter: "blur(14px)", stagger: 0.07, duration: 1.3 }, "top 86%"),
  });

  tl(".paper", { start: "top 98%", end: "top 34%" }).from(".paper", { rotateX: 48, rotateZ: -7, y: 120, transformOrigin: "50% 100%" });
  const [sign] = q<SVGPathElement>(".paper path");
  const length = sign.getTotalLength();
  gsap.set(sign, { strokeDasharray: length });
  tl(".paper", { start: "top 58%", end: "bottom 72%" })
    .from(".paper .w", { clipPath: "inset(0% 100% 0% 0%)", stagger: 0.8, duration: 1 })
    .fromTo(sign, { strokeDashoffset: length }, { strokeDashoffset: 0, duration: 1.4 });

  tl(".cimg", { start: "top 95%", end: "top 25%" }).from(".cimg", { clipPath: "inset(0% 100% 0% 0%)" }).from(".cimg img", { scale: 1.4 }, 0);
  for (const item of q(".ctext li")) {
    const path = item.querySelector("path")!;
    const size = path.getTotalLength();
    gsap
      .timeline({ scrollTrigger: { trigger: item, start: "top 84%" } })
      .fromTo(path, { strokeDasharray: size, strokeDashoffset: size }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out" })
      .from(item.querySelector("span"), { x: 26, autoAlpha: 0, duration: 0.8, ease }, 0.1);
  }

  q(".mos figure").forEach((figure, i) => {
    tl(figure, { start: "top bottom", end: "bottom top" }).fromTo(figure.querySelector("img"), { yPercent: -7 }, { yPercent: 7 });
    if (wide) tl(figure, { start: "top bottom", end: "bottom top" }).fromTo(figure, { y: [30, 110, 60, 130][i] }, { y: [-30, -110, -20, -70][i] });
  });

  tl(".rail", { start: "top 82%", end: wide ? "top 34%" : "bottom 62%" })
    .from(".rail .bar i", window.innerWidth > 680 ? { scaleX: 0, duration: 1 } : { scaleY: 0, duration: 1 }, 0)
    .from(".rail li", { opacity: 0.15, y: 24, stagger: 0.2, duration: 0.2 }, 0);

  tl(".stars", { start: "top 92%", end: "top 48%" }).from(".stars svg", { scale: 0, rotate: -140, transformOrigin: "50% 50%", stagger: 0.35, duration: 1 });
  from(".faq details", ".faq details", { clipPath: "inset(0% 0% 100% 0%)", y: 30, stagger: 0.09, clearProps: "all" }, "top 86%");
  from(".hours div", ".hours", { xPercent: 18, autoAlpha: 0, stagger: 0.06 }, "top 86%");
  tl(".join", { start: "top 85%", end: "top 5%" })
    .from(".join .l", { yPercent: -60 }, 0)
    .from(".join .r", { yPercent: 60 }, 0)
    .from(".jt", { scale: 0.7, opacity: 0, duration: 0.4 }, 0.35);
  tl(".last", { start: "top 80%", end: "bottom bottom" })
    .from(".last img", { yPercent: 75 }, 0)
    .from(".last h2", { scale: 0.62, transformOrigin: "50% 100%" }, 0)
    .from(".last a", { y: 140 }, 0.35);

  return () => cleanups.forEach((run) => run());
};

export function HomeMotion({ children }: { children: React.ReactNode }) {
  return (
    <Motion scene={scene} className="home">
      {children}
    </Motion>
  );
}

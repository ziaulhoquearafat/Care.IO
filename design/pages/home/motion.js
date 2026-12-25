if(window.gsap&&window.ScrollTrigger&&window.SplitText)document.fonts.ready.then(()=>{
gsap.registerPlugin(ScrollTrigger,SplitText);gsap.defaults({ease:"expo.out",duration:1.1});ScrollTrigger.config({ignoreMobileResize:true});
const mm=gsap.matchMedia();
mm.add({wide:"(min-width:1001px) and (min-height:620px) and (prefers-reduced-motion:no-preference)",any:"(prefers-reduced-motion:no-preference)"},ctx=>{
const {wide,any}=ctx.conditions;if(!any)return;
const tl=(trigger,o)=>gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger,scrub:.6,...o}});
const lines=(el,o={})=>SplitText.create(el,{type:"lines",mask:"lines",linesClass:"sl",autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:115,stagger:.1,scrollTrigger:{trigger:el,start:"top 82%"},...o})});

gsap.timeline().from(".hero .who",{yPercent:14,autoAlpha:0,duration:1.6}).from(".ln i",{yPercent:110,stagger:.12,duration:1.3},.15).from(".glow",{scale:.6,autoAlpha:0,duration:1.8},0).from(".sub",{autoAlpha:0,x:-30},.7).from("#find",{yPercent:140},.75);
tl(".hero",{start:"top top",end:"bottom top"}).to(".who",{scale:1.16,y:"9%",transformOrigin:"50% 20%"},0).to(".hero h1",{xPercent:-16},0).to(".ln:nth-child(2)",{x:"7vw"},0).to(".ln:nth-child(3)",{x:"15vw"},0).to(".glow",{scale:1.5},0);

const say=SplitText.create("#say",{type:"words"});tl("#say",{start:"top 78%",end:"bottom 48%"}).from(say.words,{opacity:.16,stagger:.1});

const film=tl(".film",{start:"top top",end:"+=130%",pin:true});
film.fromTo(".frame",{clipPath:wide?"inset(20% 31% 20% 31% round 26px)":"inset(24% 9% 24% 9% round 22px)"},{clipPath:"inset(0% 0% 0% 0% round 0px)",duration:1}).fromTo(".frame img",{scale:1.35},{scale:1,duration:1.4},0).from(".shade",{opacity:0,duration:.4},.75);
SplitText.create(".frame h2",{type:"lines",mask:"lines",linesClass:"sl",onSplit:s=>film.from(s.lines,{yPercent:115,stagger:.16,duration:.4,ease:"power3.out"},.85)});film.to({}, {duration:.2});

lines(".spec h2");$$(".row").forEach((r,i)=>tl(r,{start:"top 100%",end:"top 62%"}).from(r.querySelector("b"),{x:(i%2?1:-1)*(wide?260:60)}).from(r.querySelectorAll("span"),{opacity:0},.45));

if(wide){const t=$("#track");t.classList.add("go");const far=()=>Math.max(0,t.scrollWidth-innerWidth);
 const slide=gsap.to(t,{x:()=>-far(),ease:"none",scrollTrigger:{trigger:".docs",start:"top top",end:()=>"+="+Math.max(1,far()),pin:true,scrub:.6,invalidateOnRefresh:true}});
 $$(".doc").forEach((d,i)=>gsap.fromTo(d.querySelector("img"),{xPercent:i?14:0},{xPercent:-12,ease:"none",scrollTrigger:{trigger:d,containerAnimation:slide,start:"left right",end:"right left",scrub:true}}));
 const f=e=>{const d=e.target.closest(".doc"),s=slide.scrollTrigger;if(d&&e.target.matches(":focus-visible"))scrollTo(0,s.start+Math.min(far(),Math.max(0,d.offsetLeft-innerWidth*.3)))};t.addEventListener("focusin",f);ctx.add(()=>()=>{});ctx.cleanup=()=>{t.classList.remove("go");t.removeEventListener("focusin",f)}}
else gsap.from(".doc .pic",{clipPath:"inset(100% 0% 0% 0% round 18px)",stagger:.12,scrollTrigger:{trigger:"#track",start:"top 78%"}});
lines(".dhead h2");

const li=$$(".steps li");
if(wide){gsap.set(".p2,.p3",{yPercent:101});gsap.set(li.slice(1),{opacity:.4});
 tl(".how",{start:"top top",end:"+=170%",pin:true}).from(".phone",{rotate:7,yPercent:9,duration:.5}).to(".p2",{yPercent:0,duration:.6},.7).to(".p1",{scale:.9,duration:.6},.7).to(li[0],{opacity:.4,duration:.3},.8).to(li[1],{opacity:1,duration:.3},.8).to(".p3",{yPercent:0,duration:.6},1.8).to(".p2",{scale:.9,duration:.6},1.8).to(li[1],{opacity:.4,duration:.3},1.9).to(li[2],{opacity:1,duration:.3},1.9).from(".p3 strong",{scale:.3,duration:.5},2.1).to({}, {duration:.4})}
else{lines(".steps h2");gsap.from(li,{x:50,autoAlpha:0,stagger:.14,scrollTrigger:{trigger:".steps ol",start:"top 82%"}});gsap.set(".p2,.p3",{yPercent:101});tl(".phone",{start:"top 60%",end:"bottom 70%"}).to(".p2",{yPercent:0}).to(".p3",{yPercent:0},"+=.4")}

lines(".fees h2");gsap.from("#fee td span",{yPercent:120,clipPath:"inset(0% 0% 100% 0%)",stagger:.045,scrollTrigger:{trigger:"#fee",start:"top 82%"}});

lines(".pay h2");tl(".fan",{start:"top 92%",end:"center 52%"}).from(".c1",{y:0,rotate:0,scale:.86},0).from(".c2",{rotate:-16,scale:.9},0).from(".c3",{y:0,rotate:14},0);

tl(".family",{start:"top bottom",end:"bottom top"}).fromTo(".family img",{yPercent:-9},{yPercent:9});
SplitText.create(".family h2",{type:"words",onSplit:s=>gsap.from(s.words,{autoAlpha:0,filter:"blur(14px)",stagger:.07,duration:1.3,scrollTrigger:{trigger:".family h2",start:"top 86%"}})});

tl(".paper",{start:"top 98%",end:"top 34%"}).from(".paper",{rotateX:48,rotateZ:-7,y:120,transformOrigin:"50% 100%"});
{const p=$("#sign"),L=p.getTotalLength();gsap.set(p,{strokeDasharray:L});tl(".paper",{start:"top 58%",end:"bottom 72%"}).from(".w",{clipPath:"inset(0% 100% 0% 0%)",stagger:.8,duration:1}).fromTo(p,{strokeDashoffset:L},{strokeDashoffset:0,duration:1.4})}
lines(".rx h2");

tl(".cimg",{start:"top 95%",end:"top 25%"}).from(".cimg",{clipPath:"inset(0% 100% 0% 0%)"}).from(".cimg img",{scale:1.4},0);lines(".ctext h2");
$$(".ctext li").forEach(l=>{const p=l.querySelector("path"),L=p.getTotalLength();gsap.timeline({scrollTrigger:{trigger:l,start:"top 84%"}}).fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:.7,ease:"power2.out"}).from(l.querySelector("span"),{x:26,autoAlpha:0,duration:.8},.1)});

SplitText.create(".inside h2",{type:"chars",onSplit:s=>gsap.from(s.chars,{yPercent:60,autoAlpha:0,rotate:8,stagger:.02,scrollTrigger:{trigger:".inside h2",start:"top 84%"}})});
$$(".mos figure").forEach((f,i)=>{tl(f,{start:"top bottom",end:"bottom top"}).fromTo(f.querySelector("img"),{yPercent:-7},{yPercent:7});if(wide)tl(f,{start:"top bottom",end:"bottom top"}).fromTo(f,{y:[30,110,60,130][i]},{y:[-30,-110,-20,-70][i]})});

lines(".time h2");tl(".rail",{start:"top 82%",end:wide?"top 34%":"bottom 62%"}).from(".line i",innerWidth>680?{scaleX:0,duration:1}:{scaleY:0,duration:1},0).from(".rail li",{opacity:.15,y:24,stagger:.2,duration:.2},0);

lines(".cancel h2");{const s={h:22},r=$("#hrs");let mine=true;const stop=()=>mine=false;r.addEventListener("pointerdown",stop);r.addEventListener("keydown",stop);tl(".slide",{start:"top 78%",end:"top 18%"}).to(s,{h:3,onUpdate(){if(mine){r.value=Math.round(s.h);refund()}}})}

tl(".stars",{start:"top 92%",end:"top 48%"}).from(".stars svg",{scale:0,rotate:-140,transformOrigin:"50% 50%",stagger:.35,duration:1});lines(".rev h2");

lines(".faq h2");gsap.from(".faq details",{clipPath:"inset(0% 0% 100% 0%)",y:30,stagger:.09,scrollTrigger:{trigger:".faq details",start:"top 86%"}});

lines(".find-us h2");gsap.from("#hours div",{xPercent:18,autoAlpha:0,stagger:.06,scrollTrigger:{trigger:"#hours",start:"top 86%"}});SplitText.create(".tel",{type:"chars",mask:"chars",onSplit:s=>gsap.from(s.chars,{yPercent:-110,stagger:.035,scrollTrigger:{trigger:".tel",start:"top 92%"}})});

{const j=tl(".join",{start:"top 85%",end:"top 5%"});j.from(".l",{yPercent:-60},0).from(".r",{yPercent:60},0).from(".jt",{scale:.7,opacity:0,duration:.4},.35)}

tl(".last",{start:"top 80%",end:"bottom bottom"}).from(".last img",{yPercent:75},0).from(".last h2",{scale:.62,transformOrigin:"50% 100%"},0).from(".last .btn",{y:140},.35);
gsap.from(".foot>*",{y:36,autoAlpha:0,stagger:.08,scrollTrigger:{trigger:"footer",start:"top 92%"}});
addEventListener("load",()=>ScrollTrigger.refresh());
return()=>ctx.cleanup?.()});
});

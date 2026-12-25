let d,day,at=null,st="";
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a.at(-1);
const WD=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function show(){
 d=doc(location.hash.slice(1))||d||doc("nusrat-jahan");day=nextDay(d);at=null;st="";const s=spec(d.sp),dark=["portrait-blue","crimson"].includes(d.c),t=d.img?(dark?"#fff":"#0d2036"):"var(--on-sky-tint)",b=$("#bar");
 const pg=$(".page");pg.style.setProperty("--c",`var(--${d.c})`);pg.style.setProperty("--t",t);b.style.setProperty("--bar",t);b.style.setProperty("--ring",t);
 $("#fig").innerHTML=portrait(d);const nm=d.n.split(" ");
 $("#who").innerHTML=`<div><nav class="crumbs" aria-label="Breadcrumb"><a data-p="doctors">Doctors</a><a data-p="doctors#${d.sp}">${s.n}</a><span aria-current="page">${d.n}</span></nav><h1 aria-label="${d.n}"><span class="ln">${nm[0]} ${nm[1]}</span><span class="ln">${nm.slice(2).join(" ")}</span></h1></div><div class="sum"><b>${s.n}</b><span>MBBS, FCPS</span><span>${today.getFullYear()-d.since} years in practice</span></div>`;
 $("#facts").innerHTML=[["Sits on",list(d.on.map(x=>WD[x])).replace(/day\b/g,"day")],["Hours",`${ap(d.from)} to ${ap(d.to)}`],["Room",d.room[0].toUpperCase()+d.room.slice(1)],["Speaks","Bangla and English"],["First visit",tk(d.fee)],["Again within 14 days",tk(d.fee/2)]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
 $("#forh").textContent=`Come to ${short(d)} for`;$("#for").innerHTML=s.see.map(x=>`<li>${x}</li>`).join("");
 $("#other").innerHTML=(s.urgent?`<b>${s.urgent}</b> `:"")+`${s.not[0]}? See <a data-p="doctors#${s.not[1]}">${spec(s.not[1]).n}</a> instead.`;
 $("#train").innerHTML=[[d.since-7,"MBBS","Medical college, Dhaka"],[d.since,"First post as a specialist","Government hospital, Dhaka"],[d.since+3,`FCPS, ${s.n}`,"Bangladesh College of Physicians and Surgeons"],[2026,"Joined Care.IO",`Room ${d.room}`]].map(x=>`<li><time>${x[0]}</time><b>${x[1]}</b><span>${x[2]}</span></li>`).join("");
 $("#reg").innerHTML=`${d.n}’s BMDC number is <b>A-000${10+DOCS.indexOf(d)}</b>. We matched it to the council’s own register and read the original certificates before this page went up. If a degree changes, we check again.`;
 $("#rev").textContent=`This clinic is new. After a visit we email one link, and only people who came can use it. Low ratings stay up. ${short(d)}’s first reviews will appear here.`;
 const near=[...DOCS.filter(x=>x!==d&&x.sp===d.sp),...DOCS.filter(x=>x.sp!==d.sp&&x.img&&!x.away)].slice(0,4);$("#alikeh").textContent=near[0].sp===d.sp?"Also free this week":"Other doctors";$("#alike").innerHTML=near.map(x=>card(x)).join("");
 document.title=`${d.n}, ${s.n} | Care.IO`;book();linkUp()}
const DAYPART=[["Morning",0,720],["Afternoon",720,1020],["Evening",1020,1440]];
function book(){const el=$("#book");let h=`<div class="card"><h2>${d.away?`${short(d)} is away`:"Choose a time"}</h2><p class="price"><span>First visit, twenty minutes</span><b>${tk(d.fee)}</b></p>`;
 if(st==="load")h+=`<div style="display:grid;gap:9px" aria-label="Finding free times"><span class="bone" style="height:74px"></span><span class="bone"></span><span class="bone"></span><span class="bone" style="width:60%"></span></div>`;
 else if(!day){const o=DOCS.find(x=>x!==d&&x.sp===d.sp&&nextDay(x)),n=nextDay(o),f=free(o,n)[0];h+=`<p>Back on ${dayAt(d.away+1).long}. We’ll open those times a week before.</p><div class="notice">${ic(ALERT)}<b>${o.n} is free ${n.name}</b><span>Same specialty, from ${ap(f.t)}.</span></div><a class="btn btn-sky" data-p="doctor#${o.slug}">See ${short(o)}</a>`}
 else{const sl=slots(d,day);h+=`<div class="days" role="group" aria-label="Day">${DAYS.map(x=>{const n=free(d,x).length,off=!sits(d,x);return`<button class="day-btn" data-day="${x.i}" aria-pressed="${x===day}" ${n?"":"disabled"} aria-label="${x.long}, ${off?"not in":n?n+" free":"full"}">${x.wd}<b>${x.n}</b>${off?"Off":n?n+" free":"Full"}</button>`}).join("")}</div>`;
 if(st==="gone")h+=`<div class="notice notice-wait" role="status">${ic(ALERT)}<b>${ap(sl.find(x=>x.free).t)} was just taken</b><span>Someone booked it a moment ago. These are still free.</span></div>`;
 const first=st==="gone"?sl.find(x=>x.free).t:-1;
 h+=DAYPART.map(([n,a,b])=>{const p=sl.filter(x=>x.t>=a&&x.t<b);return p.length?`<h3>${n}</h3><div class="slots" role="group" aria-label="${n} times">${p.map(x=>{const ok=x.free&&x.t!==first;return`<button class="slot" data-t="${x.t}" aria-pressed="${x.t===at}" ${ok?"":"disabled"} aria-label="${ap(x.t)}${ok?"":", taken"}">${clock(x.t)}</button>`}).join("")}</div>`:""}).join("");
 h+=`<a class="btn btn-sky" id="next" ${at===null?'aria-disabled="true" role="link"':`data-p="booking#${slotHash(d,day,at)}"`}>${at===null?"Pick a time first":`Continue with ${day.wd} ${day.n}, ${ap(at)}`}</a><p class="note">No booking charge. Cancel 6 hours before and get everything back.</p>`}
 el.innerHTML=h+"</div>";linkUp(el);const on=$(".day-btn[aria-pressed=true]",el);if(on)on.parentElement.scrollLeft=on.offsetLeft-on.parentElement.offsetLeft-24;
 $("#dockt").innerHTML=at===null?`${tk(d.fee)}<br>${day?"Free "+day.name:"Away for now"}`:`${day.wd} ${day.n}, ${ap(at)}<br>${tk(d.fee)}`}
$("#book").onclick=e=>{const a=e.target.closest("[data-day]"),b=e.target.closest("[data-t]");if(a){day=DAYS[a.dataset.day-1];at=null;st="";book();$(`[data-day="${day.i}"]`).focus();if(window.gsap&&!calm.matches)gsap.from(".card .slot",{autoAlpha:0,y:10,stagger:.015,duration:.35,ease:"power3.out",clearProps:"all"})}
 if(b){at=+b.dataset.t;st="";const sc=$(".card .days").scrollLeft;book();$(".card .days").scrollLeft=sc;$(`[data-t="${at}"]`).focus();if(window.gsap&&!calm.matches)gsap.from("#next",{scale:.96,duration:.5,ease:"expo.out"})}};
document.addEventListener("click",e=>{const s=e.target.closest("[data-st]");if(!s)return;if(!nextDay(d)){location.hash="nusrat-jahan";return setTimeout(()=>s.click(),60)}st=s.dataset.st;at=null;day=nextDay(d);book();$("#book").scrollIntoView({block:"start"})});
$("#cta").href="#book";
new IntersectionObserver(x=>$("#dock").classList.toggle("off",x[0].isIntersecting)).observe($("#book"));

const enter=()=>{if(window.gsap&&!calm.matches)gsap.timeline({defaults:{ease:"expo.out",duration:1.2}}).from("#fig>*",{yPercent:14,autoAlpha:0,duration:1.5},0).from(".who .ln",{yPercent:60,autoAlpha:0,stagger:.1},.1).from(".who .sum",{x:-40,autoAlpha:0},.5).from(".card",{y:70,autoAlpha:0,clearProps:"all"},.35)};
addEventListener("hashchange",()=>{if(!doc(location.hash.slice(1)))return;show();scrollTo(0,0);enter();window.ScrollTrigger?.refresh()});
show();
if(window.gsap&&window.ScrollTrigger&&window.SplitText)document.fonts.ready.then(()=>{
gsap.registerPlugin(ScrollTrigger,SplitText);gsap.defaults({ease:"expo.out",duration:1.1});ScrollTrigger.config({ignoreMobileResize:true});
gsap.matchMedia().add("(prefers-reduced-motion:no-preference)",()=>{enter();
const tl=(trigger,o)=>gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger,scrub:.6,...o}});
const lines=(el,start="top 84%")=>SplitText.create(el,{type:"lines",mask:"lines",linesClass:"sl",autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:115,stagger:.1,scrollTrigger:{trigger:el,start}})});
tl(".scene",{start:"top top",end:"bottom top"}).to("#fig",{y:90,scale:1.1,transformOrigin:"50% 20%"},0).to(".scene",{clipPath:"inset(0% 0% 12% 0% round 0px 0px 40px 40px)"},0);
gsap.from("#facts>div",{autoAlpha:0,y:30,stagger:.07,scrollTrigger:{trigger:"#facts",start:"top 86%"}});
tl("#for",{start:"top 92%",end:"bottom 70%"}).from("#for",{x:90,opacity:.1});
tl(".shot",{start:"top 96%",end:"top 34%"}).from(".shot",{clipPath:"inset(12% 34% 12% 34% round 18px)"},0).from(".shot img",{scale:1.35},0);
gsap.from(".mins li",{x:46,autoAlpha:0,stagger:.14,scrollTrigger:{trigger:".mins ol",start:"top 86%"}});
tl(".tline",{start:"top 80%",end:"bottom 60%"}).from(".tline>i",{scaleY:0});
{const s=[...$$(".bmdc circle"),...$$(".bmdc path")],t=tl(".bmdc",{start:"top 76%",end:"center 52%"});s.forEach(p=>{const L=p.getTotalLength();t.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0})})}
[".mins h2",".train h2",".bmdc h2",".bring h2",".rev h2"].forEach(x=>lines(x));
gsap.from(".bring li",{clipPath:"inset(0% 100% 0% 0%)",stagger:.12,scrollTrigger:{trigger:".bring ul",start:"top 84%"}});
gsap.from("#alike .photo",{clipPath:"inset(100% 0% 0% 0% round 18px)",stagger:.09,clearProps:"clipPath",scrollTrigger:{trigger:"#alike",start:"top 86%"}});
gsap.from(".foot>*",{y:36,autoAlpha:0,stagger:.08,scrollTrigger:{trigger:"footer",start:"top 94%"}});
addEventListener("load",()=>ScrollTrigger.refresh())})});

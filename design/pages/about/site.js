const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const calm=matchMedia("(prefers-reduced-motion:reduce)");
// Opened from the folder the pages link to each other; as artifacts they link to the live pages.
const LOCAL=location.protocol==="file:",LIVE={patient:"https://claude.ai/artifact/Kr1YBHip89JwmJbG8xXhz7",practice:"https://claude.ai/artifact/9zfxsZUpY6M3rnxzeGVPB1",desk:"https://claude.ai/artifact/Et3HRBjuR9hRHm8af5YzEu",admin:"https://claude.ai/artifact/Aud2Qi6JMAuD4c2yaANNjY",home:"https://claude.ai/artifact/MDeDHUVWHUwQXpEMdaDMNn",doctors:"https://claude.ai/artifact/8uQCbXsDTth6VvEKzuZUYx",doctor:"https://claude.ai/artifact/28XsooLNS8DP8vZswfc6KG",booking:"https://claude.ai/artifact/RahrShqgGD9RntL4C3f4D3",about:"https://claude.ai/artifact/Sjmo1qMmJNjpWtLyucygxj",join:"https://claude.ai/artifact/QbKJ4fuabBGUgYbPuQhcg5",account:"https://claude.ai/artifact/AbmVjpH4Wvidwbj2SnpowQ",legal:"https://claude.ai/artifact/DSdoU3ohUu4wPLwTGzTwJJ"};
const go=(page,hash="")=>(LOCAL?`../${page}/index.html`:LIVE[page])+(hash&&"#"+hash);
const linkUp=(r=document)=>$$("a[data-p]",r).forEach(a=>{const[p,h]=a.dataset.p.split("#");const here=p===document.body.dataset.page;a.href=here?"#"+(h||"top"):go(p,h);if(!here&&!LOCAL){a.target="_blank";a.rel="noopener"}});
const ic=p=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,CHECK='<path d="M4 13l5 5L20 6"/>',ALERT='<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5.500M12 16.300v.2"/>';
const portrait=d=>d.img?`<img src="img/d${d.img}.webp" alt="${d.n}" style="--w:${d.w*100}%;--y:${d.y}">`:`<span class="mono" aria-hidden="true">${initials(d)}</span>`;
function card(d,day){const at=day||nextDay(d),f=at?free(d,at).slice(0,3):[];
 return`<article class="doctor" data-slug="${d.slug}"><a class="photo${d.img?"":" none"}" style="--backdrop:var(--${d.c})" data-p="doctor#${d.slug}" tabindex="-1" aria-hidden="true">${portrait(d).replace(/alt="[^"]*"/,'alt=""')}</a><h3><a data-p="doctor#${d.slug}">${d.n}</a></h3><p><span>${spec(d.sp).n}</span><span>${tk(d.fee)}</span></p>${f.length?`<div class="when">Free ${at.name}</div><div class="slots">${f.map(s=>`<a class="slot" data-p="booking#${slotHash(d,at,s.t)}" aria-label="${d.n}, ${at.long} at ${ap(s.t)}">${ap(s.t)}</a>`).join("")}</div>`:`<div class="when">Away until ${dayAt((d.away||7)+1).long}</div><div class="slots"><a class="slot" data-p="doctor#${d.slug}">See the profile</a></div>`}</article>`}
function mode(t){const d=t==="dark",b=$("#theme");document.body.dataset.theme=t;$("span",b).textContent=d?"Light":"Dark";b.setAttribute("aria-label",d?"Light mode":"Dark mode")}
mode(document.body.dataset.theme);$("#theme").onclick=()=>{const t=document.body.dataset.theme==="dark"?"light":"dark";mode(t);try{localStorage.setItem("careio-theme",t)}catch{}};
linkUp();
{const b=$("#bar"),m=$("#menu");let last=scrollY;addEventListener("scroll",()=>{const y=scrollY;b.classList.toggle("solid",b.dataset.solid==="1"||y>40);if(Math.abs(y-last)>4){b.classList.toggle("away",y>last&&y>160&&!m?.open);last=y}},{passive:true});
document.addEventListener("click",e=>{if(m?.open&&(!m.contains(e.target)||e.target.closest("a")))m.open=false})}

// Several pages in one file: <div data-view="name" data-title="…" [data-solid]>. The address after # picks one.
function stage(start,{enter={},motion={}}={}){const all=$$("[data-view]"),b=$("#bar"),solid=b.dataset.solid;let cur,ctx;
 const lines=(el,o={})=>SplitText.create(el,{type:"lines",mask:"lines",linesClass:"sl",autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:115,stagger:.1,scrollTrigger:{trigger:el,start:"top 84%"},...o})});
 const tl=(trigger,o)=>gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger,scrub:.6,...o}});
 const show=first=>{const h=decodeURIComponent(location.hash.slice(1));if(h==="main")return;const inner=h?document.getElementById(h):null,v=all.some(x=>x.dataset.view===h)?h:inner?.closest("[data-view]")?.dataset.view||start,same=v===cur;cur=v;
  if(!same){ctx?.revert();all.forEach(x=>x.hidden=x.dataset.view!==v);const el=all.find(x=>x.dataset.view===v);document.title=el.dataset.title+" | Care.IO";b.dataset.solid=solid||("solid"in el.dataset?"1":"");b.classList.toggle("solid",b.dataset.solid==="1");b.classList.remove("away");enter[v]?.()}
  if(inner&&inner.dataset.view===undefined&&h!=="top")inner.scrollIntoView();else scrollTo(0,0);
  if(!first&&!same)$("h1",all.find(x=>x.dataset.view===v))?.focus({preventScroll:true});
  if(!same&&window.gsap&&!calm.matches&&motion[v])document.fonts.ready.then(()=>{if(cur!==v)return;if(window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger,SplitText);ScrollTrigger.config({ignoreMobileResize:true})}gsap.defaults({ease:"expo.out",duration:1.1});ctx=gsap.context(()=>{motion[v]({lines,tl});if(window.ScrollTrigger)gsap.from(".foot>*",{y:36,opacity:0,stagger:.08,scrollTrigger:{trigger:"footer",start:"top 94%"}})});window.ScrollTrigger?.refresh();if(inner&&inner.dataset.view===undefined&&h!=="top")inner.scrollIntoView()})};
 addEventListener("hashchange",()=>show());addEventListener("load",()=>window.ScrollTrigger?.refresh());show(true);return()=>cur}
// Red message under a field; an empty message clears it.
function fault(id,msg){const i=$("#"+id),f=i.closest(".field"),e=$(".error",f);e?.remove();i.removeAttribute("aria-invalid");i.removeAttribute("aria-describedby");if(msg){i.setAttribute("aria-invalid","true");i.setAttribute("aria-describedby","e-"+id);f.insertAdjacentHTML("beforeend",`<span class="error" id="e-${id}">${msg}</span>`)}return!!msg}
const mailOk=x=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim()),phoneOk=x=>/^01\d{9}$/.test(x.replace(/[\s-]/g,""));
const isOpen=()=>{const m=today.getHours()*60+today.getMinutes();return m>=(today.getDay()===5?960:540)&&m<1260};

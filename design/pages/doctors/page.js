const F={q:"",sp:"",day:"",who:"",fee:"",sort:"soon"};let wday=1,forced="";
const dayOpt=DAYS.map(d=>`<option value="${d.i}">${d.i===1?"Tomorrow":`${d.wd} ${d.n}`}</option>`).join("");
$("#hday").innerHTML=$("#day").innerHTML=`<option value="">Any day</option>${dayOpt}`;
// slug, place across, size, drop, order: one line-up instead of six portraits
$("#cast").innerHTML=[[3,-1.62,.94,.12,2],[1,-1.02,1,.05,4],[5,1.66,1.02,.16,1],[6,1.06,1.02,0,3],[4,.44,.9,.16,5],[2,-.36,.78,.06,6]].map(([i,x,w,t,z])=>`<div style="--x:${x};--w:${w};--t:${t};--z:${z}"><img src="img/d${i}.webp" alt=""></div>`).join("");
$("#tabs").innerHTML=[{id:"",n:"Everyone"},...SPECS].map(s=>`<button class="tab" data-s="${s.id}">${s.n}</button>`).join("");
$("#grid").innerHTML=DOCS.map(d=>card(d)).join("");
const cards=Object.fromEntries($$("#grid .doctor").map(c=>[c.dataset.slug,c]));

// How well a doctor answers the search: the whole phrase beats words, and only the best matches are shown.
const words=()=>F.q.toLowerCase().trim().replace(/^dr\.?\s+/,"");
function score(d){const q=words(),s=spec(d.sp),x=[d.n,s.n,s.say,...s.see].join(" ").toLowerCase().replace(/’/g,"'");if(!q)return 1;return x.includes(q)?99:q.split(/\s+/).filter(w=>w.length>2&&x.includes(w)).length}
const fits=d=>(!F.sp||d.sp===F.sp)&&(!F.who||d.g===F.who)&&(!F.fee||d.fee<=F.fee)&&(!F.day||free(d,DAYS[F.day-1]).length>0);
const soon=d=>{const day=F.day?DAYS[F.day-1]:nextDay(d);return day?day.i*1440+free(d,day)[0].t:1e9};
const by={soon:(a,b)=>soon(a)-soon(b)||DOCS.indexOf(a)-DOCS.indexOf(b),low:(a,b)=>a.fee-b.fee,name:(a,b)=>a.slug<b.slug?-1:1};
function draw(move=true){
 const best=Math.max(1,...DOCS.map(score)),on=DOCS.filter(d=>score(d)===best&&fits(d)).sort(by[F.sort]),grid=$("#grid"),flip=move&&window.Flip&&!calm.matches&&Flip.getState($$("#grid .doctor"));
 DOCS.forEach(d=>{const c=cards[d.slug];c.hidden=!on.includes(d);if(!c.hidden){const t=document.createElement("template");t.innerHTML=card(d,F.day?DAYS[F.day-1]:0);$(".when",c).replaceWith($(".when",t.content));$(".slots",c).replaceWith($(".slots",t.content));linkUp(c)}});
 on.forEach(d=>grid.append(cards[d.slug]));
 const st=forced||(on.length?"":"none"),day=F.day?` free ${DAYS[F.day-1].name}`:"",n=["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve"][on.length];
 grid.hidden=!!st;$("#count").textContent=st==="load"?"Finding free times":st==="err"?"The list didn’t load":forced==="none"?"No doctors match":`${n} ${F.sp?spec(F.sp).n.toLowerCase()+" ":""}doctor${on.length===1?"":"s"}${day}`;
 $("#clear").hidden=!(F.q||F.sp||F.day||F.who||F.fee)||!!st;
 $("#state").innerHTML=st==="load"?`<div class="grid bones" aria-hidden="true">${`<div><span class="bone"></span><span class="bone" style="height:26px;width:75%"></span><span class="bone" style="height:18px"></span><span class="bone" style="height:44px;width:60%"></span></div>`.repeat(8)}</div>`:st==="err"?`<div class="nope"><p>It’s a problem on our side, not yours. Try again, or call the desk on 09600 555 555 and they’ll book for you.</p><div><button class="btn btn-sky" data-st="">Try again</button></div></div>`:st==="none"?`<div class="nope"><h3>Nobody fits all of that.</h3><p>${esc(F.q?`We looked for “${F.q}”. `:"")}Loosen one thing and look again, or let the desk find a gap on 09600 555 555.</p><div>${F.day?`<button class="btn btn-sky" data-un="day">Any day</button>`:""}${F.who?`<button class="btn btn-line" data-un="who">Any doctor</button>`:""}${F.fee?`<button class="btn btn-line" data-un="fee">Any fee</button>`:""}<button class="btn btn-line" data-un="*">Show everyone</button></div></div>`:"";
 $$("#tabs .tab").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===F.sp));
 ["q","day","who","fee","sort"].forEach(k=>$("#"+k).value=F[k]);$("#hday").value=F.day;
 if(flip&&!st)Flip.from(flip,{duration:.75,ease:"expo.out",absolute:true,onEnter:e=>gsap.fromTo(e,{autoAlpha:0,scale:.9},{autoAlpha:1,scale:1,duration:.6}),onLeave:e=>gsap.to(e,{autoAlpha:0,duration:.2}),onComplete:()=>{gsap.set(Object.values(cards),{clearProps:"all"});ScrollTrigger.refresh()}});
 else window.ScrollTrigger?.refresh()}
const toList=()=>scrollTo({top:$("#list").getBoundingClientRect().top+scrollY-(innerWidth>1000?0:70),behavior:calm.matches?"auto":"smooth"});

const BACK={medicine:2,heart:1,children:4,bones:3,women:5,skin:6};
function hero(){const s=spec(F.sp),h=$("#spec"),on=!!s&&location.hash==="#"+s.id;$(".hero").hidden=on;h.hidden=!on;const b=$("#bar");b.style.removeProperty("--bar");b.style.removeProperty("--ring");if(!on)return;
 const d=DOCS.find(x=>x.img===BACK[s.id]),dark=["portrait-blue","crimson"].includes(d.c);h.style.setProperty("--c",`var(--${d.c})`);h.style.setProperty("--t",dark?"#fff":"#0d2036");b.style.setProperty("--bar",dark?"#fff":"#0d2036");b.style.setProperty("--ring",dark?"#fff":"#0d2036");
 h.innerHTML=`<div class="wrap"><div class="copy"><nav class="crumbs" aria-label="Breadcrumb"><a href="#top">All doctors</a><span aria-current="page">${s.n}</span></nav><h1>${s.n}</h1><p>${s.text}</p>${s.urgent?`<p class="urgent">${s.urgent}</p>`:""}<ul>${s.see.map(x=>`<li>${ic(CHECK)}${x}</li>`).join("")}</ul><p class="other">${s.not[0]}? See <a href="#${s.not[1]}">${spec(s.not[1]).n}</a> instead.</p></div><div class="pic"><img src="img/d${d.img}.webp" alt="${d.n}"></div></div>`;
 if(window.gsap&&!calm.matches)gsap.timeline({defaults:{ease:"expo.out",duration:1.1}}).from(".spec-hero .pic img",{yPercent:16,autoAlpha:0},0).from(".spec-hero h1",{yPercent:50,autoAlpha:0},.05).from(".spec-hero li",{x:-24,autoAlpha:0,stagger:.06,duration:.7},.3)}
function route(first){const id=location.hash.slice(1);if(spec(id)){Object.assign(F,{q:"",sp:id,day:"",who:"",fee:""});forced="";draw(false);hero();scrollTo(0,0)}else if(!first&&(!id||id==="top")){F.sp="";draw(false);hero();scrollTo(0,0)}else hero()}

$("#tabs").onclick=e=>{const b=e.target.closest("[data-s]");if(!b)return;forced="";F.sp=b.dataset.s;if(spec(location.hash.slice(1))){history.replaceState(null,"","#list");hero();toList()}draw()};
for(const k of["day","who","fee","sort"])$("#"+k).onchange=e=>{F[k]=e.target.value;forced="";draw()};
$("#find").onsubmit=e=>{e.preventDefault();F.q=$("#q").value;F.day=$("#hday").value;forced="";draw(false);toList()};
const clear=()=>{Object.assign(F,{q:"",sp:"",day:"",who:"",fee:""});forced="";draw()};$("#clear").onclick=clear;
document.addEventListener("click",e=>{const u=e.target.closest("[data-un]"),s=e.target.closest("[data-st]");if(u){if(u.dataset.un==="*")clear();else{F[u.dataset.un]="";forced="";draw()}}if(s){forced=s.dataset.st;draw(false);toList()}});

$("#talk").innerHTML="“"+[["My knee hurts on the stairs","bones"],["my son has had a fever for three days","children"],["I’m always tired","medicine"],["my heart races at night","heart"],["my hair is falling out","skin"],["I think I’m pregnant","women"]].map(([t,s])=>`<a href="#${s}">${t}</a>`).join(", ")+".”";

$("#wdays").innerHTML=DAYS.map(d=>`<button class="tab" data-d="${d.i}">${d.wd} ${d.n}</button>`).join("");
function rota(){const day=DAYS[wday-1],W=720,x=t=>(t-540)/W*100;$$("#wdays .tab").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.d===wday));
 $("#rota").innerHTML=DOCS.filter(d=>sits(d,day)).sort((a,b)=>a.from-b.from).map(d=>{const n=free(d,day).length;return`<div class="shift"><a data-p="doctor#${d.slug}"><b>${d.n}</b><span>${spec(d.sp).n}</span></a><div class="lane2"><a data-p="doctor#${d.slug}" class="${n?"":"full"}" style="left:${x(d.from)}%;width:${(d.to-d.from)/W*100}%" aria-label="${d.n}, ${ap(d.from)} to ${ap(d.to)}, ${n||"no"} free">${clock(d.from)} to ${clock(d.to)}<small>${n?n+" free":"Full"}</small></a></div></div>`}).join("");linkUp($("#rota"))}
$("#wdays").onclick=e=>{const b=e.target.closest("[data-d]");if(!b)return;wday=+b.dataset.d;rota();if(window.gsap&&!calm.matches)gsap.from(".lane2 a",{clipPath:"inset(0% 100% 0% 0% round 10px)",stagger:.05,duration:.7,ease:"expo.out"});window.ScrollTrigger?.refresh()};
rota();

addEventListener("hashchange",()=>route());
const hot=window.claude?.hot;hot?.snapshot?.(()=>({F,wday}));
const boot=d=>{if(d?.F){Object.assign(F,d.F);wday=d.wday;rota()}draw(false);route(true)};hot?.ready?hot.ready(boot):boot(hot?.data);

if(window.gsap&&window.ScrollTrigger&&window.SplitText&&window.Flip)document.fonts.ready.then(()=>{
gsap.registerPlugin(ScrollTrigger,SplitText,Flip);gsap.defaults({ease:"expo.out",duration:1.1});ScrollTrigger.config({ignoreMobileResize:true});
gsap.matchMedia().add("(prefers-reduced-motion:no-preference)",()=>{
const tl=(trigger,o)=>gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger,scrub:.6,...o}});
const lines=el=>SplitText.create(el,{type:"lines",mask:"lines",linesClass:"sl",autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:115,stagger:.1,scrollTrigger:{trigger:el,start:"top 82%"}})});
if(!$(".hero").hidden){gsap.timeline().from("#cast img",{yPercent:46,autoAlpha:0,stagger:.09,duration:1.5}).from(".hero .ln i",{yPercent:110,stagger:.12,duration:1.3},.2).from(".glow",{scale:.6,autoAlpha:0,duration:1.8},0).from("#find",{y:150},.75);
 const h=tl(".hero",{start:"top top",end:"bottom top"});h.to(".hero h1",{yPercent:60,scale:.86},0).to(".glow",{scale:1.4},0);$$("#cast div").forEach((c,i)=>{const x=+c.style.getPropertyValue("--x"),z=+c.style.getPropertyValue("--z");h.to(c,{x:x*innerWidth*.07,y:-z*11,scale:1+z*.018,transformOrigin:"50% 100%"},0)})}
ScrollTrigger.batch("#grid .doctor",{start:"top 92%",once:true,onEnter:b=>gsap.from(b.map(c=>$(".photo",c)),{clipPath:"inset(100% 0% 0% 0% round 18px)",stagger:.09,clearProps:"clipPath"})});
tl("#talk",{start:"top 82%",end:"bottom 58%"}).from("#talk a",{opacity:.18,stagger:.4});
lines(".whead h2");gsap.from(".shift",{autoAlpha:0,x:-30,stagger:.06,scrollTrigger:{trigger:"#rota",start:"top 84%"}});gsap.from(".lane2 a",{clipPath:"inset(0% 100% 0% 0% round 10px)",stagger:.08,scrollTrigger:{trigger:"#rota",start:"top 80%"}});
tl(".desk",{start:"top bottom",end:"bottom top"}).fromTo(".desk img",{yPercent:-9},{yPercent:9});lines(".desk h2");
SplitText.create(".desk .tel",{type:"chars",mask:"chars",onSplit:s=>gsap.from(s.chars,{yPercent:-110,stagger:.035,scrollTrigger:{trigger:".desk .tel",start:"top 94%"}})});
gsap.from(".foot>*",{y:36,autoAlpha:0,stagger:.08,scrollTrigger:{trigger:"footer",start:"top 94%"}});
addEventListener("load",()=>ScrollTrigger.refresh())})});

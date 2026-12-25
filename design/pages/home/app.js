const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Opened from the folder the pages link to each other; as artifacts they link to the live pages.
const LOCAL=location.protocol==="file:",LIVE={doctors:"https://claude.ai/artifact/8uQCbXsDTth6VvEKzuZUYx",doctor:"https://claude.ai/artifact/28XsooLNS8DP8vZswfc6KG",booking:"https://claude.ai/artifact/RahrShqgGD9RntL4C3f4D3",about:"https://claude.ai/artifact/Sjmo1qMmJNjpWtLyucygxj",join:"https://claude.ai/artifact/QbKJ4fuabBGUgYbPuQhcg5",account:"https://claude.ai/artifact/AbmVjpH4Wvidwbj2SnpowQ",legal:"https://claude.ai/artifact/DSdoU3ohUu4wPLwTGzTwJJ"};
const linkUp=()=>$$("a[data-p]").forEach(a=>{const[p,h]=a.dataset.p.split("#");a.href=(LOCAL?`../${p}/index.html`:LIVE[p])+(h?"#"+h:"");if(!LOCAL){a.target="_blank";a.rel="noopener"}});
// One doctor from each specialty, from the same list and calendar as every other page.
const {tk,spec,DAYS:days,free,nextDay,slotHash,clock}=CLINIC;
const DOCS=["farhana-islam","tanvir-ahmed","nusrat-jahan","mahbub-karim","shirin-akter","rafiq-hasan"].map(g=>{const d=CLINIC.doc(g),s=spec(d.sp);return{...d,s:s.n,say:s.say,c:`var(--${d.c})`,w:d.w*100+"%"}});
const now=new Date();
$("#spec").innerHTML="<option value=''>Not sure yet</option>"+DOCS.map(d=>`<option>${d.s}</option>`).join("");
$("#day").innerHTML=days.map((d,i)=>`<option value="${i}">${i?d.long:"Tomorrow"}</option>`).join("");
$("#rows").innerHTML=DOCS.map(d=>`<button class="row" data-s="${d.s}"><b>${d.s}</b><span>${d.say}</span><span>${tk(d.fee)}</span></button>`).join("");
$("#fee").innerHTML=DOCS.map(d=>`<tr><td><span>${d.s}</span></td><td><span>${tk(d.fee)}</span></td><td><span>${tk(d.fee/2)}</span></td></tr>`).join("");
function cards(){const pick=days[+$("#day").value];$$(".doc").forEach((el,i)=>{const d=DOCS[i],f=free(d,pick),day=f.length?pick:nextDay(d);el.querySelector(".when").textContent=(day===pick?"Free ":"Next free ")+(day.i===1?"tomorrow":day.long);el.querySelector(".times").innerHTML=free(d,day).slice(0,3).map(s=>`<a data-p="booking#${slotHash(d,day,s.t)}" aria-label="${d.n}, ${day.long} at ${clock(s.t)}">${clock(s.t)}</a>`).join("")});linkUp()}
$("#track").innerHTML=DOCS.map(d=>`<article class="doc" data-s="${d.s}"><a class="pic" tabindex="-1" aria-hidden="true" data-p="doctor#${d.slug}" style="--c:${d.c};--w:${d.w};--y:${d.y}"><img src="img/d${d.img}.webp" alt=""></a><h3><a data-p="doctor#${d.slug}">${d.n}</a></h3><p class="sp"><span>${d.s}</span><span>${tk(d.fee)}</span></p><p class="when"></p><div class="times"></div></article>`).join("");cards();
$$(".mos img").forEach(m=>{const o=document.createElement("div");o.className="ov";m.before(o);o.append(m)});
$(".stars").innerHTML='<svg viewBox="0 0 100 96"><path d="M50 3l14.500 30 32.500 4.500-23.700 22.900 5.800 32.600L50 77.500 20.900 93l5.800-32.600L3 37.500 35.500 33z"/></svg>'.repeat(5);

const refresh=()=>window.ScrollTrigger&&ScrollTrigger.refresh();
function filter(s){$$(".doc").forEach(d=>d.hidden=!!s&&d.dataset.s!==s);$("#all").hidden=!s;$("#spec").value=s;$("#shown").textContent=s?`Showing ${s}, ${$("#day").selectedOptions[0].text.toLowerCase()==="tomorrow"?"tomorrow":$("#day").selectedOptions[0].text}`:"Six of our twelve";refresh()}
const go=()=>{const t=$("#doctors").closest(".pin-spacer")||$("#doctors");scrollTo({top:t.getBoundingClientRect().top+scrollY,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})};
$("#find").onsubmit=e=>{e.preventDefault();cards();filter($("#spec").value);go()};
$("#rows").onclick=e=>{const r=e.target.closest(".row");if(r){filter(r.dataset.s);go()}};
$("#all").onclick=()=>filter("");filter("");
document.addEventListener("click",e=>{const m=$("#menu");if(m.open&&(!m.contains(e.target)||e.target.closest("a")))m.open=false});

function refund(){const h=+$("#hrs").value,ok=h>=6,o=$("#back");o.textContent=ok?"All of it":"Nothing";o.className=ok?"":"no";$("#why").textContent=ok?`${h} hours to go. The full fee goes back to where it came from.`:`${h===1?"1 hour":h+" hours"} to go. The fee stays with the clinic now, because nobody else can take the time.`}
$("#hrs").oninput=refund;refund();

{const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dhaka",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(now).map(x=>[x.type,x.value])),h=+p.hour,from=p.weekday==="Fri"?16:9,open=h>=from&&h<21;
$("#open").textContent=open?"Open now, until 9 pm":"Closed right now. You can still book online.";
$("#hours").innerHTML=["Sat","Sun","Mon","Tue","Wed","Thu","Fri"].map((d,i)=>`<div class="${d===p.weekday?"now":""}"><dt>${["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"][i]}</dt><dd>${d==="Fri"?"4 pm":"9 am"} to 9 pm</dd></div>`).join("")}

function mode(t){const d=t==="dark",b=$("#theme");document.body.dataset.theme=t;b.lastElementChild.textContent=d?"Light":"Dark";b.setAttribute("aria-label",d?"Light mode":"Dark mode")}
mode(document.body.dataset.theme);$("#theme").onclick=()=>{const t=document.body.dataset.theme==="dark"?"light":"dark";mode(t);try{localStorage.setItem("careio-theme",t)}catch{}};
let last=0;addEventListener("scroll",()=>{const y=scrollY,b=$("#bar");b.classList.toggle("solid",y>innerHeight*.75);b.classList.toggle("away",y>last&&y>120&&!$("#menu").open);last=y},{passive:true});

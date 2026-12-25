const at=(room)=>DOCS.filter(d=>d.room.startsWith(room));
const ROOMS=[
 {id:"201",n:"Medicine",img:2},{id:"203",n:"Heart",img:1},{id:"204",n:"Bones and joints",img:3},{id:"205",n:"Women’s health",img:5},{id:"beds",n:"Day beds",sub:"First floor",photo:"ward",text:"Four beds with curtains, for a drip or an hour of rest. One relative can stay with you."},
 {id:"pharmacy",n:"Pharmacy",sub:"By the door",text:"Run by a separate shop. You can buy your medicines here or anywhere you like."},{id:"desk",n:"Front desk",sub:"Start here",photo:"desk",text:"Give your name or your serial. The desk checks you in, takes cash or card, and tells you which room."},{id:"102",n:"Children",img:4},{id:"104",n:"Skin",img:6},{id:"treat",n:"Treatment room",sub:"Ground floor",photo:"room",text:"For dressings, stitches and minor procedures. Your doctor will tell you the day it’s needed."}];
let room="desk";
$("#house").innerHTML=ROOMS.slice(0,2).map(cell).join("")+'<div class="shaft" aria-hidden="true"><em>Lift</em><i></i></div>'+ROOMS.slice(2).map(cell).join("");
function cell(r){return`<button data-r="${r.id}"><b>${r.n}</b><span>${r.sub||"Room "+r.id}</span>${r.img?`<img src="img/d${r.img}.webp" alt="">`:r.photo?`<img class="furn" src="img/${r.photo}.webp" alt="">`:""}</button>`}
function info(){const r=ROOMS.find(x=>x.id===room),ds=at(r.id);$$("#house [data-r]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.r===room));
 $("#room").innerHTML=`<div><h3>${r.n}</h3><p>${ds.length?"Room "+ds[0].room:r.sub}</p></div>`+(ds.length?`<ul>${ds.map(d=>`<li><a data-p="doctor#${d.slug}">${d.n}</a><b>${ap(d.from)} to ${ap(d.to)}</b><span>${d.away?"Away for now":nextDay(d)?"Free "+nextDay(d).name:"Full this week"}</span><span>${tk(d.fee)}</span></li>`).join("")}</ul>`:`<div><p style="font-size:clamp(18px,1.5vw,21px);max-width:44ch">${r.text}</p></div>`);linkUp($("#room"))}
$("#house").onclick=e=>{const b=e.target.closest("[data-r]");if(!b)return;room=b.dataset.r;info();if(window.gsap&&!calm.matches){gsap.from("#room>*",{y:18,autoAlpha:0,stagger:.08,duration:.6,ease:"expo.out",clearProps:"all"});const up=["201","203","204","205","beds"].includes(room);gsap.to(".shaft i",{y:up?-($("#house").offsetHeight/2-4):0,duration:1.1,ease:"power3.inOut"})}};
info();
$("#open").textContent=isOpen()?"Open now, until 9 pm.":"Closed right now. Leave a message, or book online any time.";
$("#hours").innerHTML=[6,0,1,2,3,4,5].map(i=>`<div class="${i===today.getDay()?"now":""}"><dt>${["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][i]}</dt><dd>${i===5?"4 pm":"9 am"} to 9 pm</dd></div>`).join("");
const form=$("#msg"),blank=form.innerHTML;
form.onsubmit=e=>{e.preventDefault();if(!$("#text"))return;const r=$("#reply").value,bad=[fault("mname",$("#mname").value.trim()?"":"Enter your name."),fault("reply",mailOk(r)||phoneOk(r)?"":"Enter an email, or a phone number with 11 digits."),fault("text",$("#text").value.trim().length>9?"":"Write a sentence or two so we know how to help.")];if(bad.includes(true)){$("[aria-invalid]",form).focus();return}
 const n=esc($("#mname").value.trim().split(" ")[0]);form.className="sent";form.innerHTML=`<h3 tabindex="-1">Thank you, ${n}. The desk has it.</h3><p>We’ll answer at ${esc(r.trim())}, ${isOpen()?"today":"when we open"}. If it can’t wait, call 09600 555 555.</p><p class="fine">This is a design preview, so nothing was really sent.</p><button type="button" class="btn btn-line" id="again">Write another</button>`;$("h3",form).focus();$("#again").onclick=()=>{form.className="";form.innerHTML=blank;$("#mname").focus()}};
const hot=window.claude?.hot,IDS=["topic","mname","reply","text"];hot?.snapshot?.(()=>Object.fromEntries(IDS.map(i=>[i,$("#"+i)?.value])));hot?.ready?.(d=>IDS.forEach(i=>{if(d?.[i]&&$("#"+i))$("#"+i).value=d[i]}));

stage("about",{motion:{
about({lines,tl}){
 gsap.timeline().set(".leaf",{visibility:"visible"}).to(".leaf.l",{xPercent:-100,duration:1.7,ease:"expo.inOut"},.25).to(".leaf.r",{xPercent:100,duration:1.7,ease:"expo.inOut"},.25).from(".lift img",{scale:1.3,duration:2.4},.3).from(".lift h1",{yPercent:30,autoAlpha:0},1.15).from(".lift>p",{y:30,autoAlpha:0},1.35);
 tl(".lift",{start:"top top",end:"bottom top"}).to(".lift img",{yPercent:14},0);
 SplitText.create("#why",{type:"words",onSplit:s=>tl("#why",{start:"top 80%",end:"bottom 50%"}).from(s.words,{opacity:.16,stagger:.1})});
 $$(".vow").forEach((v,i,a)=>{lines($("h2",v),{scrollTrigger:{trigger:v,start:"top 55%"}});gsap.from($("p",v),{y:40,autoAlpha:0,scrollTrigger:{trigger:v,start:"top 35%"}});if(a[i+1])tl(a[i+1],{start:"top bottom",end:"top top"}).to(v,{scale:.92,opacity:.55})});
 lines(".cut h2");const h={trigger:"#house",start:"top 82%"};gsap.from("#house button",{clipPath:"inset(100% 0% 0% 0%)",stagger:{each:.07,from:"end"},scrollTrigger:h,clearProps:"clipPath"});gsap.from("#house button img",{yPercent:40,stagger:.05,delay:.35,scrollTrigger:h});gsap.from(".shaft i",{y:()=>-$("#house").offsetHeight/2,duration:1.8,ease:"power3.inOut",scrollTrigger:h});
 lines(".wont h2");gsap.from(".wont li",{clipPath:"inset(0% 100% 0% 0%)",stagger:.12,scrollTrigger:{trigger:".wont ul",start:"top 84%"}});
 tl(".lastcall",{start:"top bottom",end:"bottom top"}).fromTo(".lastcall img",{yPercent:-9},{yPercent:9});lines(".lastcall h2")},
contact({lines,tl}){
 gsap.timeline().from(".reach h1",{yPercent:30,autoAlpha:0},0).from(".reach .tel",{x:-50,autoAlpha:0},.2).from("#open,.reach dl div",{y:20,autoAlpha:0,stagger:.08},.35).from(".map svg",{clipPath:"inset(0% 0% 100% 0% round 18px)",duration:1.4},.1);
 const p=$("#route"),L=p.getTotalLength();gsap.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:1.8,ease:"power2.inOut",delay:.8});gsap.from(".house-pin",{y:-160,autoAlpha:0,duration:.9,ease:"bounce.out",delay:2.3});
 lines(".ways h2");gsap.from(".ways li",{clipPath:"inset(0% 100% 0% 0%)",stagger:.15,scrollTrigger:{trigger:".ways ul",start:"top 86%"}});lines(".write h2");gsap.from("#hours div",{x:-30,autoAlpha:0,stagger:.05,scrollTrigger:{trigger:"#hours",start:"top 88%"}})}}});

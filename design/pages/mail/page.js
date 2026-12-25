const $=s=>document.querySelector(s),ALL=[...PAPERS.map(p=>({...p,g:"Print"})),...MAILS],GROUPS=["Visits","Money","After the visit","Account","Doctors and staff","Print"];
const pageRule=document.head.appendChild(document.createElement("style"));let wide=true,cur;
$("#list").innerHTML=GROUPS.map(g=>`<h2>${g}</h2><ul>${ALL.filter(x=>x.g===g).map(x=>`<li><a href="#${x.id}"><b>${x.n}</b><span>${x.sub||x.say}</span></a></li>`).join("")}</ul>`).join("");
$("#pick").innerHTML=GROUPS.map(g=>`<optgroup label="${g}">${ALL.filter(x=>x.g===g).map(x=>`<option value="${x.id}">${x.n}</option>`).join("")}</optgroup>`).join("");
const say=t=>{const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(say.t);say.t=setTimeout(()=>e.classList.remove("on"),3000)};
function draw(){const x=cur,dark=document.body.dataset.theme==="dark";document.title=x.n+" | Care.IO";$("#size").hidden=!!x.page;document.querySelectorAll("#list a").forEach(a=>a.hash==="#"+x.id?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));$("#pick").value=x.id;
 if(x.page){pageRule.textContent=`@page{size:${x.page};margin:0}`;$("#stage").innerHTML=`<div class="info"><div><h2>${x.n}</h2><p>${x.say}. Shown at its real size.</p></div><button class="btn" id="print">Print it</button></div><div class="desk" tabindex="0" aria-label="${x.n}, scroll sideways">${x.h()}</div>`;return}
 $("#stage").innerHTML=`<div class="info"><div><h2>${x.n}</h2><p>${x.when}. Goes to: ${x.to.toLowerCase()}.</p></div></div><section class="box ${wide?"":"slim"}" aria-label="Email preview"><dl><div><dt>From</dt><dd>Care.IO, hello@careio.example</dd></div><div class="s"><dt>Subject</dt><dd>${x.sub}</dd></div><div><dt>Preview</dt><dd>${x.pre}</dd></div></dl><div id="mail"></div></section>`;
 const r=$("#mail").attachShadow({mode:"open"});r.innerHTML=(dark?`<style>${DARK}</style>`:"")+mailBody(x);r.addEventListener("click",e=>{if(e.target.closest("a")){e.preventDefault();say("Links open the real site once it’s built")}})}
function go(first){cur=ALL.find(x=>x.id===location.hash.slice(1))||MAILS[0];draw();if(!first){scrollTo(0,0);$("#stage").focus({preventScroll:true})}}
addEventListener("hashchange",()=>go());$("#pick").onchange=e=>location.hash=e.target.value;
$("#size").onclick=e=>{const b=e.target.closest("button");if(!b)return;wide=b.dataset.w==="wide";$("#size").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));$(".box").classList.toggle("slim",!wide)};
document.addEventListener("click",e=>{if(e.target.id==="print")print()});
function mode(t){const d=t==="dark",b=$("#theme");document.body.dataset.theme=t;b.lastElementChild.textContent=d?"Light":"Dark";b.setAttribute("aria-label",d?"Light mode":"Dark mode")}
mode(document.body.dataset.theme);$("#theme").onclick=()=>{const t=document.body.dataset.theme==="dark"?"light":"dark";mode(t);draw();try{localStorage.setItem("careio-theme",t)}catch{}};
go(true);$("#list [aria-current]")?.scrollIntoView({block:"nearest"});

// Same doctors, calendar and day as the other dashboards.
const CLINIC=(()=>{
// Sample data for the design. In the real site this comes from the database.
const SPECS=[
 {id:"medicine",n:"Medicine",say:"Fever, diabetes, blood pressure",see:["Fever that won’t settle","Diabetes and blood pressure","Stomach pain and acidity","Tiredness with no clear reason"],text:"The place to start when you don’t know where to start. If it needs someone else, you’ll be sent to the right room.",not:["Chest pain when you walk","heart"]},
 {id:"heart",n:"Heart",say:"Chest pain, racing heartbeat",see:["Tightness when you climb stairs","A racing or skipping heartbeat","High blood pressure","A check after a heart attack"],text:"For anything you feel in your chest, and for blood pressure that stays high. Bring old ECGs if you have them.",not:["Tired, but no chest trouble","medicine"],urgent:"Severe chest pain right now? Don’t book. Call 999."},
 {id:"children",n:"Children",say:"Newborn to sixteen, vaccines",see:["Fever, cough and colds","Vaccines on time","Slow weight gain","Rashes and allergies"],text:"From the first week to the sixteenth birthday. One parent stays in the room the whole time.",not:["Older than sixteen","medicine"]},
 {id:"bones",n:"Bones and joints",say:"Back, knee and sports injuries",see:["Back and neck pain","Knees that hurt on stairs","Sprains and sports injuries","Stiff shoulders"],text:"For pain that comes when you move, lift or play. Wear loose clothes so the joint can be examined.",not:["Swollen joints with fever","medicine"]},
 {id:"women",n:"Women’s health",say:"Pregnancy, periods, menopause",see:["Pregnancy check-ups","Painful or irregular periods","Trouble getting pregnant","Menopause"],text:"Both doctors are women. You can bring someone with you, or come in alone.",not:["A baby who needs a check","children"]},
 {id:"skin",n:"Skin",say:"Rash, acne, hair loss",see:["Acne and marks","Itching and rashes","Hair loss","Moles that change"],text:"For skin, hair and nails. Come without make-up or nail polish so the doctor can see properly.",not:["A child with a rash","children"]}];
const spec=id=>SPECS.find(s=>s.id===id);
// on: weekdays (0 is Sunday). from/to: minutes since midnight. w/y: how the cutout sits in its frame.
const D=(slug,n,sp,g,fee,room,on,from,to,c,img,w,y,since,more)=>({slug,n:"Dr. "+n,sp,g,fee,room,on,from,to,c,img,w,y,since,...more});
const DOCS=[
 D("farhana-islam","Farhana Islam","medicine","w",800,"201, first floor",[0,1,3,4,6],580,780,"sky",2,.78,"7%",2011),
 D("tanvir-ahmed","Tanvir Ahmed","heart","m",1200,"203, first floor",[1,3,6],660,840,"portrait-blue",1,1,"5%",2008),
 D("sabina-yasmin","Sabina Yasmin","heart","w",1200,"203, first floor",[0,2,4],960,1140,"sky-tint",0,0,0,2006),
 D("nusrat-jahan","Nusrat Jahan","children","w",900,"102, ground floor",[0,2,4,6],600,780,"portrait-peach",4,.92,"6%",2013),
 D("imran-chowdhury","Imran Chowdhury","medicine","m",800,"201, first floor",[0,2,4,5],1020,1200,"sky-tint",0,0,0,2015),
 D("mahbub-karim","Mahbub Karim","bones","m",1000,"204, first floor",[1,3,5,6],960,1140,"portrait-lilac",3,.96,"6%",2010),
 D("shirin-akter","Shirin Akter","women","w",1000,"205, first floor",[0,1,3,6],930,1110,"crimson",5,1.04,"6%",2009),
 D("arif-hossain","Arif Hossain","children","m",900,"102, ground floor",[1,3,5],1020,1200,"sky-tint",0,0,0,2014),
 D("rafiq-hasan","Rafiq Hasan","skin","m",900,"104, ground floor",[0,2,4,5],1020,1200,"portrait-mint",6,1.04,"7%",2012),
 D("laila-karim","Laila Karim","women","w",1000,"205, first floor",[2,4],600,780,"sky-tint",0,0,0,2005),
 D("sadia-haque","Sadia Haque","skin","w",900,"104, ground floor",[1,3,6],600,760,"sky-tint",0,0,0,2016),
 D("tahmina-rahman","Tahmina Rahman","bones","w",1000,"204, first floor",[0,2,4],600,780,"sky-tint",0,0,0,2012,{away:12})];
const doc=slug=>DOCS.find(d=>d.slug===slug),short=d=>d.n.split(" ").slice(0,2).join(" ");
const initials=d=>d.n.split(" ").slice(1).map(x=>x[0]).join("");
const tk=n=>"Tk "+n.toLocaleString("en-US");
// Clinic days, always in Dhaka time, starting tomorrow.
const today=new Date(2026,11,26,11,42);
const dayAt=i=>{const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i),f=o=>d.toLocaleDateString("en-GB",o),p=x=>String(x).padStart(2,"0");
 return{i,dow:d.getDay(),key:`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}`,wd:f({weekday:"short"}),n:d.getDate(),long:f({weekday:"long",day:"numeric",month:"long"}),name:i===1?"tomorrow":f({weekday:"long"})}};
const DAYS=[1,2,3,4,5,6,7].map(dayAt);
const clock=t=>`${(t/60|0)%12||12}:${String(t%60).padStart(2,"0")}`,ap=t=>clock(t)+(t<720?"\u00a0am":"\u00a0pm");
const busy=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt())>>>0;return h%100<48};
const sits=(d,day)=>!(d.away>=day.i)&&d.on.includes(day.dow);
function slots(d,day){if(!sits(d,day))return[];const o=[];for(let t=d.from;t<d.to;t+=20)o.push({t,no:o.length+1,free:!busy(d.slug+day.key+t)});return o}
const free=(d,day)=>slots(d,day).filter(s=>s.free);
const nextDay=d=>DAYS.find(x=>free(d,x).length);
const slotHash=(d,day,t)=>`${d.slug}-${day.key}-${String(t/60|0).padStart(2,"0")}${String(t%60).padStart(2,"0")}`;
// One Saturday at the clinic, held at 11:42 am. The three dashboards show the same day.
const NOW=702,at=t=>ap(t),serial=(slug,t)=>String((t-doc(slug).from)/20+1).padStart(2,"0");
const LABEL={booked:"Booked",wait:"Waiting",in:"With doctor",done:"Seen",missed:"Didn’t come",cancelled:"Cancelled"};
const METHOD={bKash:"bKash",Card:"Local card",Stripe:"International card",Cash:"Cash",Desk:"Card at the desk"};
const DAY=[
["farhana-islam",580,"Kamal Uddin",58,"done","bKash","Blood pressure check"],["farhana-islam",600,"Rehana Begum",45,"done","Cash","Stomach pain after meals"],["farhana-islam",620,"Imran Hossain",29,"done","Card","Cough for two weeks"],["farhana-islam",640,"Mizan Rahman",41,"missed","Stripe","Back pain"],["farhana-islam",660,"Salma Khatun",52,"done","Cash","Diabetes check"],["farhana-islam",680,"Jahid Hasan",36,"in","bKash","Fever for three days"],["farhana-islam",700,"Hasina Parvin",61,"wait","Card","Dizzy in the mornings"],["farhana-islam",720,"Ruma Sultana",33,"wait","Cash","Always tired"],["farhana-islam",740,"Abdul Karim",67,"booked","bKash","Diabetes and blood pressure, three-month check"],
["tanvir-ahmed",660,"Rafiqul Islam",54,"done","Card",""],["tanvir-ahmed",680,"Nasima Akter",48,"in","bKash",""],["tanvir-ahmed",700,"Delwar Khan",63,"wait","Stripe",""],["tanvir-ahmed",740,"Shafiq Ahmed",59,"booked","",""],["tanvir-ahmed",760,"Monira Yasmin",50,"booked","bKash",""],["tanvir-ahmed",800,"Harun Rashid",66,"booked","",""],
["nusrat-jahan",600,"Maliha Noor",4,"done","bKash",""],["nusrat-jahan",620,"Tasnim Alam",2,"done","Cash",""],["nusrat-jahan",640,"Arib Hasan",9,"done","bKash",""],["nusrat-jahan",680,"Zara Chowdhury",7,"in","Card",""],["nusrat-jahan",720,"Ayaan Rahman",5,"wait","Cash",""],["nusrat-jahan",740,"Inaya Haque",1,"booked","bKash",""],["nusrat-jahan",760,"Fahim Ahmed",11,"booked","",""],
["sadia-haque",600,"Lamia Chowdhury",24,"done","bKash",""],["sadia-haque",640,"Tariq Aziz",31,"done","Card",""],["sadia-haque",680,"Mim Akter",19,"in","bKash",""],["sadia-haque",720,"Sabbir Alam",27,"booked","",""],["sadia-haque",740,"Nabila Islam",38,"booked","Stripe",""],
["shirin-akter",930,"Ayesha Siddiqua",30,"booked","bKash",""],["shirin-akter",950,"Farzana Haque",35,"booked","Stripe",""],["shirin-akter",990,"Sumaiya Noor",28,"booked","",""],["shirin-akter",1030,"Tania Sultana",42,"booked","Card",""],
["mahbub-karim",960,"Selim Reza",44,"booked","",""],["mahbub-karim",980,"Jamal Hossain",57,"booked","bKash",""],["mahbub-karim",1040,"Roksana Parvin",49,"booked","Card",""],["mahbub-karim",1080,"Nayeem Islam",22,"booked","",""]
].map(([slug,t,n,age,st,pay,why],id)=>({id,slug,t,n,age,st,pay,why,ph:"01700 0000"+String(id+10)}));
const NAMES=["Kamal Uddin","Rehana Begum","Imran Hossain","Salma Khatun","Jahid Hasan","Hasina Parvin","Ruma Sultana","Nasima Akter","Delwar Khan","Shafiq Ahmed","Monira Yasmin","Harun Rashid","Tariq Aziz","Farzana Haque","Selim Reza","Roksana Parvin","Jamal Hossain","Tania Sultana"];
// Who has a booking on a coming day: the times the public calendar shows as taken.
const taken=(d,day)=>slots(d,day).filter(s=>!s.free).map(s=>({t:s.t,n:NAMES[(day.n*3+s.no*5)%NAMES.length]}));
const dose=m=>m.d.join("+");
const rxPaper=(d,who,age,date,r)=>`<article class="rx-paper"><header><div><b>${d.n}</b><br><span>${d.sp==="medicine"?"MBBS, FCPS, ":""}${spec(d.sp).n}</span></div><div><b>Care.IO</b><br><span>Room ${d.room.split(",")[0]}</span></div></header><p class="for"><b>${esc(who)}, ${age}</b><span>${date}</span></p>${r.found?`<p>${esc(r.found)}</p>`:""}${r.meds.filter(m=>m.n.trim()).length?`<ol>${r.meds.filter(m=>m.n.trim()).map(m=>`<li><b>${esc(m.n)}</b><span>${dose(m)}, ${m.food} food, ${m.days} days</span></li>`).join("")}</ol>`:""}${r.tests?`<p><b>Tests:</b> ${esc(r.tests)}</p>`:""}${r.advice?`<p>${esc(r.advice)}</p>`:""}${r.back?`<p><b>Come back in ${esc(r.back)}</b></p>`:""}<footer>${r.signed?`<svg viewBox="0 0 220 70" aria-hidden="true"><path d="M8 48C24 10 36 8 34 34S20 66 44 44 66 16 62 40s14 8 24-6 14-6 10 8 20 0 28-10 8 18 22 6 18-14 26-4 18 4 34-8"/></svg><span>${d.n}</span>`:"<span>Not signed yet</span>"}</footer></article>`;

return{DOCS,DAY,spec,initials}})();

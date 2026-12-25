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
const today=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Dhaka"}));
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

return{tk,spec,doc,DOCS,DAYS,free,nextDay,slotHash,clock}})();

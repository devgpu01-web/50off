/* EDIT: listings, price in lakh. REPLACE with real inventory */
const L=JSON.parse(document.getElementById("dp-listings").textContent);
const A=JSON.parse(document.getElementById("dp-areas").textContent);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pic=(x,k)=>x.img?`<img src="${x.img}" alt="${x.t}" loading="lazy" decoding="async">`:art(x.ty,k);
const pz=x=>x.lt==="rent"?inr(Math.round(x.p*1e5))+" / month":money(x.p);
const csrf=()=>(document.cookie.match(/csrftoken=([^;]+)/)||[])[1]||"";
const vid=(()=>{try{let v=localStorage.getItem("dp_v");if(!v){v=Math.random().toString(16).slice(2)+Date.now().toString(16);localStorage.setItem("dp_v",v)}return v}catch(e){return"anon"}})();
function track(id,k){if(!id)return;try{fetch("/track/",{method:"POST",headers:{"Content-Type":"application/json","X-CSRFToken":csrf()},body:JSON.stringify({p:id,k,v:vid}),keepalive:true}).catch(()=>{})}catch(e){}}
function wireCb(x){const f=$("#cbf");if(!f)return;f.onsubmit=async e=>{e.preventDefault();const n=f.n.value.trim(),p=f.p.value.trim(),er=$("#cbe");er.textContent="";if(!n||p.replace(/\D/g,"").length<10){er.textContent="Please enter your name and a 10-digit mobile number.";return}
try{const r=await fetch("/enquiry/",{method:"POST",headers:{"Content-Type":"application/json","X-CSRFToken":csrf()},body:JSON.stringify({name:n,phone:p,interest:x.lt==="rent"?"Rent":"Buy",property:x.id,website:f.website.value,source:"property",message:"Call-back request from the property page: "+x.t}),credentials:"same-origin"});const d=await r.json().catch(()=>({}));
if(r.ok&&d.ok){f.innerHTML=`<b>Thank you, ${esc(n)}.</b><p class="note">We will call you shortly.</p>`}else{er.textContent=(d.errors&&Object.values(d.errors)[0])||"Something went wrong. Please use WhatsApp."}}catch(_){er.textContent="Could not send. Please use WhatsApp."}}}
/* areas: x,y on schematic map */

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],WA="917984078909";
const money=l=>l>=100?"₹"+(l/100).toFixed(2).replace(/\.?0+$/,"")+" Cr":"₹"+l+" Lakh",inr=n=>"₹"+Math.round(n).toLocaleString("en-IN");
/* elevation drawings by property type (placeholders). REPLACE with real photos */
function art(ty,s){const sd=["#e6d3b0","#dcc59b","#eadcc0"][s%3],n=(a,b,c)=>a+Math.floor(b*c);let o=`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="${sd}"/><rect y="250" width="400" height="50" fill="#c4a574"/>`;
if(ty==="Pol House")o+=`<rect x="120" y="50" width="160" height="200" fill="#a85a3c"/><rect x="108" y="40" width="184" height="14" fill="#5e3426"/><path d="M185 250V215a15 15 0 0 1 30 0V250z" fill="#2f211b"/><rect x="163" y="115" width="74" height="58" fill="#6b3b2a"/><rect x="171" y="125" width="58" height="38" fill="#e9c97d"/><path d="M157 115h86l-12-16h-62z" fill="#3f261b"/><path d="M138 90v-12a9 9 0 0 1 18 0v12zM244 90v-12a9 9 0 0 1 18 0v12z" fill="#2f211b"/><path d="M138 200v-12a9 9 0 0 1 18 0v12zM244 200v-12a9 9 0 0 1 18 0v12z" fill="#2f211b"/>`;
else if(ty==="Apartment")o+=`<rect x="250" y="90" width="90" height="160" fill="#7c81a0"/><rect x="130" y="30" width="110" height="220" fill="#2d3558"/>`+[...Array(8)].map((_,r)=>[...Array(4)].map((_,c)=>`<rect x="${142+c*25}" y="${44+r*24}" width="14" height="14" fill="${(r+c+s)%3?"#e3c57e":"#4a5380"}"/>`).join("")).join("");
else if(ty==="Villa")o+=`<rect x="70" y="150" width="260" height="100" fill="#f4ecd9"/><path d="M58 152L200 85 342 152z" fill="#7a4d3c"/><rect x="95" y="175" width="50" height="40" fill="#46557a"/><rect x="255" y="175" width="50" height="40" fill="#46557a"/><rect x="180" y="185" width="40" height="65" fill="#5a3a2c"/><circle cx="50" cy="205" r="30" fill="#6f8a5b"/><circle cx="360" cy="215" r="24" fill="#6f8a5b"/>`;
else if(ty==="Shop")o+=`<rect x="50" y="85" width="300" height="165" fill="#cdb48a"/><rect x="65" y="98" width="270" height="38" fill="#1c2340"/><rect x="75" y="114" width="120" height="4" fill="#e3c57e"/><path d="M60 140h280l-14 26H74z" fill="#9a4430"/><rect x="90" y="172" width="220" height="78" fill="#8c92a3"/>`+[...Array(11)].map((_,i)=>`<rect x="${90+i*20}" y="172" width="2" height="78" fill="#6d7384"/>`).join("");
else if(ty==="Office")o+=`<rect x="105" y="40" width="190" height="210" fill="#46557a"/>`+[...Array(7)].map((_,r)=>`<rect x="105" y="${62+r*28}" width="190" height="2" fill="#8d9bc0"/>`).join("")+[...Array(5)].map((_,c)=>`<rect x="${140+c*35}" y="40" width="2" height="210" fill="#8d9bc0"/>`).join("");
else o+=`<rect x="60" y="150" width="280" height="90" fill="none" stroke="#6b5a3c" stroke-width="3" stroke-dasharray="10 7"/><path d="M200 150V100" stroke="#3a2a22" stroke-width="3"/><path d="M200 100l32 12-32 12z" fill="#9a4430"/><circle cx="320" cy="70" r="24" fill="#e3c57e"/>`;
return o+"</svg>"}
$("#h1").innerHTML="Own a piece of Ahmedabad’s skyline.".split(" ").map((w,i)=>`<span aria-hidden="true"><i style="transition-delay:${.5+i*.1}s">${w}</i></span> `).join("");
const types=[...new Set(L.map(x=>x.ty))],names=A.map(a=>a[0]).sort();
names.forEach(l=>["#hl","#fl"].forEach(s=>$(s).add(new Option(l,l))));["#ht","#ft"].forEach(s=>types.forEach(t=>$(s).add(new Option(t,t))));
let SV0=[];try{SV0=JSON.parse(localStorage.getItem("dp_sl")||"[]")}catch(e){}
const SAVED=new Set(L.map((x,i)=>SV0.includes(x.id)?i:-1).filter(i=>i>=0));const saveSaved=()=>{try{localStorage.setItem("dp_sl",JSON.stringify([...SAVED].map(i=>L[i].id)))}catch(e){}};
const ppsf=x=>Math.round(x.p*1e5/x.a).toLocaleString("en-IN"),HP="M12 21C7 17 3 13.500 3 9.500A4.500 4.500 0 0 1 12 7.500 4.500 4.500 0 0 1 21 9.500C21 13.500 17 17 12 21z";
const row=(x,i)=>{const k=L.indexOf(x),on=SAVED.has(k);return `<article class="row" data-i="${k}" tabindex="0" style="animation-delay:${i*60}ms"><div class="th">${pic(x,k)}<button class="hrt${on?" on":""}" data-h="${k}" aria-label="Shortlist ${x.t}" aria-pressed="${on}"><svg viewBox="0 0 24 24"><path d="${HP}"/></svg></button></div><div><h3>${x.t}</h3><div class="rm"><span>${x.l}</span><span>${x.ty}</span>${x.b?`<span>${x.b} BHK</span>`:""}<span>${x.a.toLocaleString("en-IN")} sq.ft</span></div><span class="st">${x.s}</span>${x.v?`<span class="vf">Verified</span>`:""}</div><div class="pr">${pz(x)}<small>₹${ppsf(x)} / sq.ft${x.lt==="rent"?" / mo":""}</small></div></article>`};
{const fl=L.filter(x=>x.f),pk=(fl.length?fl:L).slice(0,4);$("#feat").innerHTML=pk.map((x,i)=>row(x,i)).join("")}
function render(){const a=$("#fl").value,t=$("#ft").value,b=$("#fb").value,s=$("#fs").value,m=+$("#fr").value;$("#bv").textContent=m>=1000?"Any":money(m);let r=L.filter(x=>(!a||x.l===a)&&(!t||x.ty===t)&&(!b||x.b>=+b)&&(m>=1000||x.p<=m)&&(!window.LT||x.lt===window.LT));if(s)r.sort((u,v)=>s==="a"?u.p-v.p:v.p-u.p);
$("#grid").innerHTML=r.length?r.map(row).join(""):`<p class="lead">Nothing listed here yet. Message us your requirement; we also search off-market.</p>`}
["#fl","#ft","#fb","#fs","#fr"].forEach(s=>$(s).addEventListener("input",render));render();
function go(loc){$("#fl").value=loc||"";$("#ft").value="";$("#fb").value="";$("#fr").value=1000;render();location.hash="properties"}
$("#hg").onclick=()=>{$("#fl").value=$("#hl").value;$("#ft").value=$("#ht").value;$("#fr").value=$("#hb").value;render();location.hash="properties"};
$("#cOld").innerHTML=A.filter(a=>a[3]==="Old city").map(a=>`<button>${a[0]}</button>`).join("");$("#cNew").innerHTML=A.filter(a=>a[3]==="West").map(a=>`<button>${a[0]}</button>`).join("");
$$(".chips button").forEach(b=>b.onclick=()=>{sel(b.textContent);location.hash="areas"});
/* map */
const ZV={all:[0,0,800,520],old:[385,130,420,273],west:[0,40,585,380]},LEFT=["Shahpur","Lal Darwaza","Jamalpur","Ellisbridge","Navrangpura","Satellite","Prahlad Nagar","SG Highway","Thaltej","Gota","Bopal","Vastrapur"];
let vb=ZV.all.slice(),mode="all",cur=null,zoomed=false;const mapEl=$("#map");
$("#pins").innerHTML=A.map(a=>`<g class="pin ${a[3]==="West"?"w":"o"}" tabindex="0" role="button" aria-label="${a[0]}" data-n="${a[0]}"><circle class="ha"/><circle class="dt"/><g class="lb"><rect/><text>${a[0]}</text></g></g>`).join("");
function fit(){const w=mapEl.clientWidth;if(!w)return;mapEl.setAttribute("viewBox",vb.join(" "));const u=vb[2]/w;mapEl.classList.toggle("nolab",mode==="all"&&w<640);
$$("#pins .pin").forEach(g=>{const a=A.find(x=>x[0]===g.dataset.n),on=g.dataset.n===cur,r=(on?8:5.5)*u,fs=12*u,lf=LEFT.includes(a[0])&&a[3]==="West",lf2=["Shahpur","Lal Darwaza","Jamalpur"].includes(a[0]),L2=lf||lf2,tw=a[0].length*6.6*u+14*u,x=a[1],y=a[2];
[".ha",".dt"].forEach((c,i)=>{const e=g.querySelector(c);e.setAttribute("cx",x);e.setAttribute("cy",y);e.setAttribute("r",i?r:r*2.2)});
const rc=g.querySelector("rect"),gap=r+5*u,rx=L2?x-gap-tw:x+gap;rc.setAttribute("x",rx);rc.setAttribute("y",y-fs*.95);rc.setAttribute("width",tw);rc.setAttribute("height",fs*1.75);rc.setAttribute("rx",fs*.87);
const t=g.querySelector("text");t.setAttribute("x",rx+tw/2);t.setAttribute("y",y+fs*.36);t.setAttribute("text-anchor","middle");t.style.fontSize=fs+"px"})}
function zone(z){mode=z;$$(".mzs button").forEach(b=>b.classList.toggle("on",b.dataset.z===z));const to=ZV[z];if(document.hidden||matchMedia("(prefers-reduced-motion:reduce)").matches||!mapEl.clientWidth){vb=to.slice();fit();return}const f0=vb.slice(),t0=performance.now();(function st(n){const k=Math.min(1,(n-t0)/650),e=1-Math.pow(1-k,3);vb=f0.map((v,i)=>v+(to[i]-v)*e);fit();if(k<1)requestAnimationFrame(st)})(t0)}
function sel(n){const a=A.find(x=>x[0]===n);cur=n;$$("#pins .pin").forEach(g=>g.classList.toggle("on",g.dataset.n===n));
if(mapEl.clientWidth&&mapEl.clientWidth<640&&mode==="all")zone(a[3]==="West"?"west":"old");else fit();
const ls=L.map((x,i)=>[x,i]).filter(([x])=>x.l===n),near=A.filter(b=>b[0]!==n).sort((p,q)=>Math.hypot(p[1]-a[1],p[2]-a[2])-Math.hypot(q[1]-a[1],q[2]-a[2])).slice(0,3),ap=$("#ap");
ap.innerHTML=`<span class="st">${a[3]==="West"?"West of the river":"Walled old city"}</span><h3>${n}</h3><p>${a[4]}</p>${ls.length?`<div class="mini">${ls.map(([x,i])=>`<button data-i="${i}"><span>${x.t}<small>${x.ty}${x.b?" · "+x.b+" BHK":""}</small></span><b>${pz(x)}</b></button>`).join("")}</div>`:`<p class="note">No sample listing here yet. We may have off-market options.</p>`}<div class="near"><span>Nearby</span>${near.map(b=>`<button data-n="${b[0]}">${b[0]}</button>`).join("")}</div><button class="btn" id="ag">See all homes in ${n}</button>`;
$("#ag").onclick=()=>go(n);$$("#ap .mini button").forEach(b=>b.onclick=()=>openL(+b.dataset.i));$$("#ap .near button").forEach(b=>b.onclick=()=>sel(b.dataset.n));ap.classList.remove("pop");void ap.offsetWidth;ap.classList.add("pop")}
$$("#pins .pin").forEach(p=>{p.onclick=()=>sel(p.dataset.n);p.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();sel(p.dataset.n)}}});
$$(".mzs button").forEach(b=>b.onclick=()=>zone(b.dataset.z));addEventListener("resize",fit);
$("#idx").innerHTML=["Old city","West"].map(z=>`<div><h3>${z==="West"?"West Ahmedabad":"Walled old city"}</h3>${A.filter(a=>a[3]===z).map(a=>`<button data-n="${a[0]}">${a[0]}</button>`).join("")}</div>`).join("");
$$(".ai button").forEach(b=>b.onclick=()=>{sel(b.dataset.n);mapEl.scrollIntoView({behavior:"smooth",block:"center"})});
if(A.length)sel(A[0][0]);
function areasShown(){if(!zoomed&&mapEl.clientWidth&&mapEl.clientWidth<640){zoomed=true;zone("old")}fit()}
/* page banners: turns each inner page's first heading into a dark title band */
function banner(p){if(!p||p.dataset.b)return;p.dataset.b=1;const h=p.querySelector("h2");if(!h)return;let ld=h.nextElementSibling;ld=ld&&ld.classList.contains("lead")?ld:null;const d=document.createElement("header");d.className="pbn";d.innerHTML=`<div class="w"><span class="kk">${p.id}</span><h1>${h.textContent}</h1>${ld?`<p>${ld.textContent}</p>`:""}<svg class="dm" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 7H398M2 1V13M398 1V13M10 3L2 7l8 4M390 3l8 4-8 4"/></svg></div>`;h.remove();if(ld)ld.remove();p.prepend(d)}
/* dialog */
function openL(i){const x=L[i],P=x.p*1e5*.8,r=.085/12,N=240,em=P*r*Math.pow(1+r,N)/(Math.pow(1+r,N)-1),on=SAVED.has(i),mk=a=>a.map((v,k)=>`<button class="${k?"":"on"}">${v}</button>`).join("");
$("#dv").innerHTML=`<div class="dimg">${pic(x,i)}<button class="hrt big${on?" on":""}" data-h="${i}" aria-label="Shortlist ${x.t}" aria-pressed="${on}"><svg viewBox="0 0 24 24"><path d="${HP}"/></svg></button></div>${x.imgs&&x.imgs.length>1?`<div class="gal">${x.imgs.map(u=>`<img src="${u}" alt="" loading="lazy">`).join("")}</div>`:""}<div class="dc"><span class="st">${x.s}</span>${x.v?`<span class="vf">Verified</span>`:""}<div class="pr" style="margin-top:6px">${pz(x)}</div><h3>${x.t}</h3><dl class="fx"><div><dt>Locality</dt><dd>${x.l}</dd></div><div><dt>Type</dt><dd>${x.ty}</dd></div>${x.b?`<div><dt>Bedrooms</dt><dd>${x.b} BHK</dd></div>`:""}<div><dt>Area</dt><dd>${x.a.toLocaleString("en-IN")} sq.ft</dd></div><div><dt>Rate</dt><dd>₹${ppsf(x)}<small> /sq.ft${x.lt==="rent"?"/mo":""}</small></dd></div>${x.lt==="rent"?"":`<div><dt>Est. EMI</dt><dd>${inr(em)}<small> /mo*</small></dd></div>`}${(x.fx||[]).map(f=>`<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join("")}</dl>${x.d?`<p class="pd">${x.d}</p>`:""}${x.am&&x.am.length?`<div class="am">${x.am.map(a=>`<span>${a}</span>`).join("")}</div>`:""}${x.lt==="rent"?"":`<p class="note">*80% loan at 8.5% for 20 years. Indicative only.</p>`}<div class="vis"><b>Book a site visit</b><div class="pk" data-g="d">${mk(["Today","Tomorrow","This weekend"])}</div><div class="pk" data-g="t">${mk(["Morning","Afternoon","Evening"])}</div></div><form class="cb" id="cbf" novalidate><b>Prefer a call back?</b><div class="cbr"><input name="n" placeholder="Your name" autocomplete="name" aria-label="Your name" required><input name="p" type="tel" inputmode="tel" placeholder="Mobile number" autocomplete="tel" aria-label="Mobile number" required><input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" type="submit">Request call</button></div><span class="err" id="cbe"></span></form><div class="acts"><a class="btn g" id="bvw" target="_blank" rel="noopener" href="#">Book visit on WhatsApp</a><a class="btn o" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(`Hello Dream Properties, I have a question about: ${x.t}, ${x.l} (${pz(x)}).`)}">Ask a question</a><button class="btn o" onclick="dlg.close()">Close</button></div></div>`;
const upd=()=>{const d=$("#dv .pk[data-g=d] .on").textContent,t=$("#dv .pk[data-g=t] .on").textContent;$("#bvw").href=`https://wa.me/${WA}?text=${encodeURIComponent(`Hello Dream Properties, I would like to visit: ${x.t}, ${x.l} (${pz(x)}). Preferred: ${d}, ${t}.`)}`};
$$("#dv .pk button").forEach(b=>b.onclick=()=>{[...b.parentNode.children].forEach(c=>c.classList.remove("on"));b.classList.add("on");upd()});upd();$$("#dv .acts a").forEach(a=>a.addEventListener("click",()=>track(x.id,a.id==="bvw"?"visit":"whatsapp")));wireCb(x);track(x.id,"view");$("#dlg").showModal()}
document.addEventListener("click",e=>{const h=e.target.closest(".hrt");if(h){toggleSaved(+h.dataset.h);return}const c=e.target.closest(".row");if(c)openL(+c.dataset.i);if(e.target===$("#dlg"))$("#dlg").close()});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList.contains("row"))openL(+e.target.dataset.i)});
/* tools */
function emi(){const P=+$("#la").value,r=+$("#li").value/1200,n=+$("#ly").value*12,e=P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1),t=e*n;$("#lav").textContent=inr(P);$("#liv").textContent=$("#li").value+"%";$("#lyv").textContent=$("#ly").value+" yrs";$("#emi").textContent=inr(e)+" / month";$("#tot").textContent="Total interest "+inr(t-P);const k=P/t*100;$("#dc").setAttribute("stroke-dasharray",k+" "+(100-k))}
["#la","#li","#ly"].forEach(s=>$(s).addEventListener("input",emi));emi();
function conv(){const v=+$("#av").value*+$("#au").value,f=n=>n.toLocaleString("en-IN",{maximumFractionDigits:1});$("#ao").innerHTML=`${f(v)} sq.ft · ${f(v/9)} sq.yd<br>${f(v/10.7639)} sq.m · ${(v/17424).toFixed(3)} vigha`}
["#av","#au"].forEach(s=>$(s).addEventListener("input",conv));conv();
/* forms */
function saveEnq(kind,d){const body=kind==="vf"?{name:d.n,phone:d.p,interest:"Sell",message:"Valuation request: "+d.m,source:"valuation"}:{name:d.n,phone:d.p,email:d.e||"",interest:d.i,budget:d.b||"",message:d.m||"",source:"form"};
const c=(document.cookie.match(/csrftoken=([^;]+)/)||[])[1]||"";fetch("/enquiry/",{method:"POST",headers:{"Content-Type":"application/json","X-CSRFToken":c},body:JSON.stringify(body),keepalive:true}).catch(()=>{})}
const wa=t=>window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`,"_blank");
function bind(f,b){f.addEventListener("submit",e=>{e.preventDefault();let ok=1;f.querySelectorAll("[required]").forEach(i=>{const bad=!i.value.trim()||(i.type==="tel"&&i.value.replace(/\D/g,"").length<10);i.nextElementSibling.textContent=bad?(i.type==="tel"?"Enter a 10-digit phone number":"This field is required"):"";if(bad)ok=0});if(ok){const d=Object.fromEntries(new FormData(f));saveEnq(f.id,d);wa(b(d))}})}
bind($("#vf"),d=>`Hello, I would like a free valuation.\nName: ${d.n}\nPhone: ${d.p}\nProperty: ${d.m}`);
bind($("#cf"),d=>`Hello Dream Properties,\nName: ${d.n}\nPhone: ${d.p}\nEmail: ${d.e||"-"}\nInterest: ${d.i}\nBudget: ${d.b||"-"}\nMessage: ${d.m||"-"}`);
$("#mt").addEventListener("click",function(){const d=Object.fromEntries(new FormData($("#cf")));this.href=`mailto:dreamproperties91@gmail.com?subject=${encodeURIComponent("Enquiry: "+d.i)}&body=${encodeURIComponent(`Name: ${d.n}\nPhone: ${d.p}\nBudget: ${d.b}\n${d.m}`)}`});
/* router: five pages */
const PG=["home","properties","areas","sell","contact"];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,n=+el.dataset.n,t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1800);el.textContent=Math.round(n*(1-Math.pow(1-k,4)))+(k===1?el.dataset.s:"");if(k<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});
function route(){const h=PG.includes(location.hash.slice(1))?location.hash.slice(1):"home";$$(".pg").forEach(p=>p.classList.toggle("on",p.id===h));$$("[data-r]").forEach(a=>a.classList.toggle("on",a.dataset.r===h));document.title=(h==="home"?"":h[0].toUpperCase()+h.slice(1)+" | ")+"Dream Properties, Ahmedabad";scrollTo({top:0,behavior:"instant"});if(h!=="home")banner($("#"+h));if(h==="areas")areasShown();if(h==="properties"&&window.syncQF)syncQF();$$(".rv").forEach(x=>io.observe(x));$$("[data-n]").forEach(x=>{if(x.dataset.s)co.observe(x)})}
addEventListener("hashchange",route);route();
/* Dubai-style hero: layered night skyline with parallax */
const hero=$("#hero"),hd=$("#hd");
function sk(min,max,col,seed,win){let r=seed,R=()=>(r=(r*9301+49297)%233280)/233280,x=-10,o="";while(x<1210){const w=30+R()*56,h=min+R()*(max-min),y=500-h;o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;if(R()>.72)o+=`<rect x="${x+w/2-1}" y="${y-24}" width="2" height="24" fill="${col}"/>`;if(win)for(let wy=y+10;wy<495;wy+=13)for(let wx=x+5;wx<x+w-6;wx+=9)if(R()>.8)o+=`<rect class="wn" x="${wx}" y="${wy}" width="3" height="5" fill="#f1d38a"/>`;x+=w+R()*5}return o}
const TW=`<path d="M760 500V190L772 60 784 190V500Z" fill="#080b1f" stroke="#e3c57e" stroke-width="1.2"/><path d="M772 60V0" stroke="#e3c57e" stroke-width="1.5"/><circle cx="772" cy="196" r="3" fill="#f1d38a"/>`;
const sv=(c,b)=>`<svg class="ly ${c}" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${b}</svg>`;
/* Hand-drawn pencil sketch hero on canvas: lines draw themselves, then keep wobbling like a live sketch */
(function(){return;const cv=document.createElement("canvas");cv.className="sk";cv.setAttribute("aria-hidden","true");hero.insertBefore(cv,hero.firstChild);const ctx=cv.getContext("2d"),PEN="#f5ecd9",GOLD="#e3c57e",still=matchMedia("(prefers-reduced-motion:reduce)").matches;
let S=[],T=[],W=0,H=0,sc=1,seed=0,END=0,t0=performance.now()+900,lastSeed=-1;
if(document.fonts)document.fonts.load("600 20px Caveat");
const J=(i,k,p)=>{let a=(i*73856093^k*19349663^(seed+p*131)*83492791)>>>0;a=Math.imul(a^a>>>15,2246822519)>>>0;return((a^a>>>13)>>>0)/4294967296*2-1};
function build(){W=hero.clientWidth;H=hero.clientHeight;if(!W)return;const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
const m=W<760,bx=m?0:W*.5,bw=m?W:W*.5,bb=m?H*.985:H*.93,bh=m?H*.4:H*.62;sc=Math.min(bw/940,bh/600);const ox=bx+(bw-940*sc)/2,oy=bb-600*sc;S=[];T=[];let g=0,gi=0;const grp=t=>{g=t;gi=0};
const add=(pts,c=PEN,w=1.5,a=.9)=>{const p=pts.map(q=>[ox+q[0]*sc,oy+q[1]*sc]);let tot=0;for(let k=1;k<p.length;k++)tot+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);S.push({p,tot,c,w:w*(.7+sc*.4),a,t0:g+gi*22,dur:Math.max(160,tot*1.1)});gi++};
const R=(x,y,w,h,wd=1.6,c=PEN)=>{add([[x-3,y],[x+w+2,y]],c,wd);add([[x+w,y-2],[x+w+1,y+h+3]],c,wd);add([[x+w+3,y+h],[x-2,y+h+1]],c,wd);add([[x,y+h+2],[x+1,y-3]],c,wd)};
const A=(x,y,w,h)=>{const r=w/2,p=[[x,y+h],[x,y+r]];for(let k=1;k<8;k++){const a=Math.PI*(1-k/8);p.push([x+r+r*Math.cos(a),y+r-r*Math.sin(a)])}p.push([x+w,y+r],[x+w,y+h]);add(p,PEN,1.4)};
const TW=(x,y,w,sp,sp2)=>{R(x,y,w,560-y,1.8);for(let yy=y+sp;yy<556;yy+=sp)add([[x,yy],[x+w,yy]],PEN,.8,.35);[1,2].forEach(i=>add([[x+w*i/3,y],[x+w*i/3,560]],PEN,.8,.3));if(sp2)add([[x+w/2,y],[x+w/2,y-sp2]],GOLD,1.6,.95)};
const lab=(s,x,y,t)=>T.push({s,x:ox+x*sc,y:oy+y*sc,t0:t,dur:s.length*70});
grp(0);add([[0,560],[940,560]],PEN,2,.95);[60,300,520,760].forEach(x=>add([[x,562],[x+30,570]],PEN,.8,.4));
grp(250);R(40,350,170,210);add([[28,350],[222,350]]);add([[28,337],[222,337]]);add([[40,420],[210,420]],PEN,1,.5);add([[40,490],[210,490]],PEN,1,.5);R(80,430,70,55,1.4);add([[74,430],[155,430],[145,413],[84,413],[74,430]]);[97,115,133].forEach(x=>add([[x,430],[x,485]],PEN,.9,.5));A(55,360,24,48);A(168,360,24,48);A(50,432,24,50);A(170,432,24,50);A(103,500,34,60);
grp(900);R(225,400,170,160);add([[218,400],[402,400]]);for(let i=0;i<4;i++){A(236+i*40,505,30,55);R(238+i*40,430,22,32,1.2)}{const p=[];for(let k=0;k<=10;k++){const a=Math.PI*(1-k/10);p.push([310+22*Math.cos(a),400-22*Math.sin(a)])}add(p);add([[310,378],[310,360]],GOLD,1.6)}
grp(1500);TW(410,250,92,24,0);
grp(2000);TW(530,60,92,26,50);for(let yy=70;yy<550;yy+=14)add([[516+92,yy+12],[530+92,yy]],PEN,.7,.3);
grp(2800);TW(640,180,100,25,0);
grp(3400);[765,805,845].forEach(x=>{add([[x,560],[x,340]]);add([[x,340],[x,322]],PEN,1,.5)});[340,390,440,490].forEach(y=>add([[758,y],[852,y]]));add([[765,490],[805,440],[845,490]],PEN,1,.5);
let z=[[880,560]];for(let yy=536,k=0;yy>200;yy-=24,k++)z.push([k%2?880:890,yy]);add([[880,560],[880,190]],GOLD,1.6);add([[890,560],[890,190]],GOLD,1.6);add(z,GOLD,1,.7);add([[800,190],[960,190]],GOLD,1.6);add([[880,190],[885,160],[890,190]],GOLD,1.4);add([[885,160],[810,190]],GOLD,.9,.7);add([[885,160],[950,190]],GOLD,.9,.7);R(945,190,16,16,1.2,GOLD);add([[820,190],[820,300]],GOLD,.9,.7);add([[814,300],[820,312],[826,300]],GOLD,1.2);
grp(4300);{const p=[];for(let k=0;k<=32;k++){const a=k/32*Math.PI*2;p.push([880+28*Math.cos(a),80+28*Math.sin(a)])}add(p,GOLD,1.6)}for(let k=0;k<12;k++){const a=k*Math.PI/6;add([[880+36*Math.cos(a),80+36*Math.sin(a)],[880+48*Math.cos(a),80+48*Math.sin(a)]],GOLD,1.2,.8)}
grp(4800);[[350,120],[385,98],[422,126]].forEach(([x,y])=>add([[x-12,y+5],[x-6,y-2],[x,y+2],[x+6,y-2],[x+12,y+5]],PEN,1.2,.8));
lab("Pols of Dariyapur",30,322,5000);add([[110,330],[118,340]],GOLD,1,.8);lab("Towers of Shela",340,72,5600);add([[462,66],[520,84]],GOLD,1.1,.9);lab("New launch",738,302,6200);add([[792,308],[802,334]],GOLD,1.1,.9);
END=Math.max(...S.map(s=>s.t0+s.dur),...T.map(t=>t.t0+t.dur))}
function path(s,i,prog,pass){const a=(.9+sc*.9)*(pass?1.3:1),lim=prog*s.tot;let w=0,first=true;ctx.beginPath();for(let k=1;k<s.p.length;k++){const[x1,y1]=s.p[k-1],[x2,y2]=s.p[k],d=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.ceil(d/18));for(let q=0;q<=n;q++){const f=q/n;if(w+d*f>lim){if(!first){const f2=Math.max(0,(lim-w)/d);ctx.lineTo(x1+(x2-x1)*f2,y1+(y2-y1)*f2)}return}const x=x1+(x2-x1)*f+J(i,k*60+q,pass)*a,y=y1+(y2-y1)*f+J(i,k*60+q+999,pass)*a;if(first){ctx.moveTo(x,y);first=false}else ctx.lineTo(x,y)}w+=d}}
function draw(el){ctx.clearRect(0,0,W,H);ctx.lineCap="round";ctx.lineJoin="round";S.forEach((s,i)=>{const p=Math.min(1,(el-s.t0)/s.dur);if(p<=0)return;for(let ps=0;ps<2;ps++){ctx.globalAlpha=s.a*(ps?.5:1);ctx.lineWidth=s.w*(ps?.8:1);ctx.strokeStyle=s.c;path(s,i,p,ps);ctx.stroke()}});ctx.globalAlpha=.95;ctx.fillStyle=GOLD;ctx.font=`600 ${Math.max(15,24*sc)}px Caveat,cursive`;T.forEach(t=>{const n=Math.floor(Math.max(0,Math.min(1,(el-t.t0)/t.dur))*t.s.length);if(n){ctx.save();ctx.translate(t.x,t.y);ctx.rotate(-.04);ctx.fillText(t.s.slice(0,n),0,0);ctx.restore()}})}
function frame(now){requestAnimationFrame(frame);if(!hero.clientWidth)return;if(hero.clientWidth!==W||hero.clientHeight!==H)build();if(scrollY>hero.offsetHeight)return;const el=still?1e9:now-t0,sd=still?0:Math.floor(now/130);if(el>END&&sd===lastSeed)return;seed=sd;lastSeed=sd;draw(el)}
build();requestAnimationFrame(frame)})();
/* v2 sketch: fewer details, fits one screen, mobile-aware */
(function(){const cv=document.createElement("canvas");cv.className="sk";cv.setAttribute("aria-hidden","true");hero.insertBefore(cv,hero.firstChild);const ctx=cv.getContext("2d"),PEN="#f5ecd9",GOLD="#e3c57e",still=matchMedia("(prefers-reduced-motion:reduce)").matches;
let S=[],T=[],W=0,H=0,sc=1,seed=0,END=0,last=-1;let t0=1e12;
const J=(i,k,p)=>{let a=(i*73856093^k*19349663^(seed+p*131)*83492791)>>>0;a=Math.imul(a^a>>>15,2246822519)>>>0;return((a^a>>>13)>>>0)/4294967296*2-1};
function build(){W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);
const m=getComputedStyle(cv).position==="relative",bx=m?0:W*.57,bw=m?W:W*.41,bb=m?H*.97:H*.9,bh=m?H*.9:H*.7;sc=Math.min(bw/720,bh/560);const ox=bx+(bw-720*sc)/2,oy=bb-560*sc;S=[];T=[];let g=0,gi=0;const grp=t=>{g=t;gi=0};
const add=(pts,c=PEN,w=1.6,a=.92)=>{const p=pts.map(q=>[ox+q[0]*sc,oy+q[1]*sc]);let tot=0;for(let k=1;k<p.length;k++)tot+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);S.push({p,tot,c,w:w*(.8+sc*.5),a,t0:g+gi*30,dur:Math.max(200,tot*1.3)});gi++};
const R=(x,y,w,h,wd=1.8,c=PEN)=>{add([[x-3,y],[x+w+2,y]],c,wd);add([[x+w,y-2],[x+w+1,y+h+3]],c,wd);add([[x+w+3,y+h],[x-2,y+h+1]],c,wd);add([[x,y+h+2],[x+1,y-3]],c,wd)};
const A=(x,y,w,h)=>{const r=w/2,p=[[x,y+h],[x,y+r]];for(let k=1;k<8;k++){const a=Math.PI*(1-k/8);p.push([x+r+r*Math.cos(a),y+r-r*Math.sin(a)])}p.push([x+w,y+r],[x+w,y+h]);add(p,PEN,1.5)};
const fl=(x,y,w)=>{for(let yy=y+44;yy<552;yy+=44)add([[x+4,yy],[x+w-4,yy]],PEN,.9,.4)};
const lab=(s,x,y,t)=>T.push({s,x:ox+x*sc,y:oy+y*sc,t0:t,dur:s.length*75});
grp(0);add([[0,560],[720,560]],PEN,2.2);
grp(300);R(30,340,170,220);add([[18,340],[212,340]],PEN,2);add([[18,326],[212,326]],PEN,1.2,.7);R(72,420,86,60,1.5);add([[66,420],[164,420],[152,402],[78,402],[66,420]],PEN,1.5);A(44,356,26,52);A(160,356,26,52);A(94,500,42,60);
grp(1100);R(215,410,160,150);add([[208,410],[382,410]],PEN,2);for(let i=0;i<3;i++)A(230+i*48,500,34,60);{const p=[];for(let k=0;k<=10;k++){const a=Math.PI*(1-k/10);p.push([295+24*Math.cos(a),410-24*Math.sin(a)])}add(p,PEN,1.6);add([[295,386],[295,366]],GOLD,1.8)}
grp(1900);R(415,90,100,470,2);fl(415,90,100);add([[465,90],[465,50]],GOLD,2);
grp(2600);R(545,230,92,330,2);fl(545,230,92);
grp(3300);{const p=[];for(let k=0;k<=32;k++){const a=k/32*Math.PI*2;p.push([590+26*Math.cos(a),120+26*Math.sin(a)])}add(p,GOLD,1.8)}for(let k=0;k<10;k++){const a=k*Math.PI/5;add([[590+34*Math.cos(a),120+34*Math.sin(a)],[590+46*Math.cos(a),120+46*Math.sin(a)]],GOLD,1.4,.85)}
lab("Pols of Dariyapur",24,312,3900);lab("Towers of Shela",300,72,4600);add([[420,76],[450,84]],GOLD,1.2,.9);
END=Math.max(...S.map(s=>s.t0+s.dur),...T.map(t=>t.t0+t.dur))}
function path(s,i,prog,pass){const a=(.8+sc*.9)*(pass?1.3:1),lim=prog*s.tot;let w=0,first=true;ctx.beginPath();for(let k=1;k<s.p.length;k++){const[x1,y1]=s.p[k-1],[x2,y2]=s.p[k],dd=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.ceil(dd/18));for(let q=0;q<=n;q++){const f=q/n;if(w+dd*f>lim){if(!first){const f2=Math.max(0,(lim-w)/dd);ctx.lineTo(x1+(x2-x1)*f2,y1+(y2-y1)*f2)}return}const x=x1+(x2-x1)*f+J(i,k*60+q,pass)*a,y=y1+(y2-y1)*f+J(i,k*60+q+999,pass)*a;if(first){ctx.moveTo(x,y);first=false}else ctx.lineTo(x,y)}w+=dd}}
function draw(el){ctx.clearRect(0,0,W,H);ctx.lineCap="round";ctx.lineJoin="round";S.forEach((s,i)=>{const p=Math.min(1,(el-s.t0)/s.dur);if(p<=0)return;for(let ps=0;ps<2;ps++){ctx.globalAlpha=s.a*(ps?.5:1);ctx.lineWidth=s.w*(ps?.8:1);ctx.strokeStyle=s.c;path(s,i,p,ps);ctx.stroke()}});ctx.globalAlpha=.95;ctx.fillStyle=GOLD;ctx.font=`600 ${Math.max(14,26*sc)}px Caveat,cursive`;T.forEach(t=>{const n=Math.floor(Math.max(0,Math.min(1,(el-t.t0)/t.dur))*t.s.length);if(n){ctx.save();ctx.translate(t.x,t.y);ctx.rotate(-.04);ctx.fillText(t.s.slice(0,n),0,0);ctx.restore()}})}
setInterval(()=>frame(performance.now()),33);
function frame(now){if(!cv.clientWidth)return;if(cv.clientWidth!==W||cv.clientHeight!==H)build();const r=cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(t0>1e11&&document.body.classList.contains("ready"))t0=now+200;const el=(still||document.hidden)?1e9:now-t0,sd=still?0:Math.floor(now/130);if(el>END&&sd===last)return;seed=sd;last=sd;draw(el)}
build();requestAnimationFrame(frame)})();
if(matchMedia("(pointer:fine)").matches)hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();hero.style.setProperty("--px",((e.clientX-r.left)/r.width-.5).toFixed(3))});
addEventListener("scroll",()=>{hd.style.setProperty("--sp",(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)).toFixed(3));hero.style.setProperty("--sy",Math.min(scrollY,600))},{passive:true});
/* ===== Shortlist (hearts), quick filters ===== */
const slp=document.createElement("button");slp.className="slp";slp.id="slp";slp.hidden=true;slp.setAttribute("aria-label","Open your shortlist");document.body.appendChild(slp);
function pill(){slp.hidden=!SAVED.size;slp.innerHTML=`<svg viewBox="0 0 24 24"><path d="${HP}"/></svg>Shortlist · ${SAVED.size}`}
function toggleSaved(k){if(SAVED.has(k))SAVED.delete(k);else{SAVED.add(k);track(L[k].id,"save")}saveSaved();$$(`[data-h="${k}"]`).forEach(b=>{b.classList.toggle("on",SAVED.has(k));b.setAttribute("aria-pressed",SAVED.has(k))});pill();slp.classList.remove("bump");void slp.offsetWidth;slp.classList.add("bump");if($("#dlg").open&&$("#dv .sl-list"))showSL()}
function showSL(){const a=[...SAVED],msg="Hello Dream Properties, I have shortlisted these properties:\n"+a.map((k,n)=>`${n+1}. ${L[k].t}, ${L[k].l} (${pz(L[k])})`).join("\n")+"\nPlease share details and suggest visit times.";
$("#dv").innerHTML=`<div class="dc sl-list"><h3>Your shortlist</h3>${a.length?a.map(k=>`<div class="sli"><div><b>${L[k].t}</b><small>${L[k].l} · ${pz(L[k])}</small></div><button class="btn o rmv" data-r="${k}" aria-label="Remove ${L[k].t}">Remove</button></div>`).join(""):`<p class="lead">Tap the heart on any property to save it here.</p>`}<div class="acts">${a.length?`<a class="btn g" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">Send on WhatsApp</a>`:""}<button class="btn o" onclick="dlg.close()">Close</button></div></div>`;
$$("#dv .rmv").forEach(b=>b.onclick=()=>toggleSaved(+b.dataset.r));if(!$("#dlg").open)$("#dlg").showModal()}
slp.onclick=showSL;pill();
(function(){const qf=document.createElement("div");qf.className="qf";$("#grid").parentNode.insertBefore(qf,$("#grid"));
const B=[["Any",1000],["Under ₹1 Cr",100],["Under ₹2.5 Cr",250],["Under ₹5 Cr",500]],K=["Any","2","3","4","5"],T=["All",...types],ch=(v,t)=>`<button data-v="${v}">${t}</button>`;
qf.innerHTML=`<div class="qr" data-q="l"><span>Deal</span>${[["","All"],["sale","Buy"],["rent","Rent"]].map(a=>ch(a[0],a[1])).join("")}</div><div class="qr" data-q="b"><span>Budget</span>${B.map(b=>ch(b[1],b[0])).join("")}</div><div class="qr" data-q="k"><span>BHK</span>${K.map(k=>ch(k==="Any"?"":k,k==="5"?"5+":k)).join("")}</div><div class="qr" data-q="t"><span>Type</span>${T.map(t=>ch(t==="All"?"":t,t)).join("")}</div>`;
const tg={b:"#fr",k:"#fb",t:"#ft"};qf.onclick=e=>{const b=e.target.closest("button");if(!b)return;const q=b.parentNode.dataset.q;if(q==="l"){window.LT=b.dataset.v;render();syncQF();return}const el=$(tg[q]);el.value=b.dataset.v;el.dispatchEvent(new Event("input"))};
window.syncQF=()=>Object.keys(tg).forEach(q=>$$(`.qr[data-q=${q}] button`).forEach(b=>b.classList.toggle("on",b.dataset.v===String($(tg[q]).value))));
["#fl","#ft","#fb","#fs","#fr"].forEach(s=>$(s).addEventListener("input",syncQF));syncQF()})();
{const s0=window.syncQF;window.syncQF=()=>{s0();$$(".qr[data-q=l] button").forEach(b=>b.classList.toggle("on",b.dataset.v===(window.LT||"")))};syncQF()}
/* ===== Preloader: animated floor-plan sketches (3 BHK, 2 BHK, 1 BHK) with length and width arrows ===== */
let PD=false,LD=false;const goReady=()=>{if(PD&&LD)document.body.classList.add("ready")};
addEventListener("load",()=>{LD=true;goReady()});setTimeout(()=>document.body.classList.add("ready"),9000);
$("#skip").onclick=()=>document.body.classList.add("ready");
(function(){const cv=$("#pc"),ctx=cv.getContext("2d"),PEN="#f5ecd9",GOLD="#e3c57e",FIX="#aeb3c8",still=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* Plans in feet. Rooms [name,x,y,w,h,type]; Doors [x,y,'h'|'v',hinge,swing]; Windows [x,y,'h'|'v',length] */
const PL=[{t:"3 BHK",w:36,l:30,R:[["Master Bed",0,0,12,12,"bed"],["Bed 2",12,0,12,12,"bed"],["Bed 3",24,0,12,12,"bed"],["Living / Dining",0,12,20,18,"hall"],["Kitchen",20,12,16,10,"kit"],["Bath",20,22,8,8,"bath"],["Balcony",28,22,8,8,"bal"]],
D:[[9.5,12,"h",-1,-1],[21.5,12,"h",-1,-1],[33.5,12,"h",-1,-1],[20,19,"v",-1,1],[20,26,"v",-1,1],[32,22,"h",-1,-1],[5,30,"h",1,-1]],Wn:[[4,0,"h",4],[16,0,"h",4],[28,0,"h",4],[0,21,"v",6],[36,14,"v",5],[14,30,"h",6],[22,30,"h",2.5]]},
{t:"2 BHK",w:30,l:28,R:[["Bed 1",0,0,15,12,"bed"],["Bed 2",15,0,15,12,"bed"],["Living / Dining",0,12,18,16,"hall"],["Kitchen",18,12,12,8,"kit"],["Bath",18,20,6,8,"bath"],["Balcony",24,20,6,8,"bal"]],
D:[[12.5,12,"h",-1,-1],[27.5,12,"h",-1,-1],[18,17,"v",-1,1],[18,25,"v",-1,1],[27,20,"h",-1,-1],[5,28,"h",1,-1]],Wn:[[5.5,0,"h",4],[20.5,0,"h",4],[0,19,"v",6],[30,14,"v",4],[10,28,"h",5],[20,28,"h",2.5]]},
{t:"1 BHK",w:24,l:24,R:[["Bedroom",0,0,16,11,"bed"],["Bath",16,0,8,11,"bath"],["Living",0,11,14,13,"hall"],["Kitchen",14,11,10,8,"kit"],["Balcony",14,19,10,5,"bal"]],
D:[[12.5,11,"h",-1,-1],[16,7,"v",-1,1],[14,16,"v",-1,1],[19,19,"h",-1,-1],[4,24,"h",1,-1]],Wn:[[6,0,"h",4],[19,0,"h",2.5],[0,16,"v",5],[24,12,"v",4]]}];
let S=[],T=[],W=0,H=0,k=1,seed=0,END=0,last=-1,timer;const t0=performance.now()+250;
const J=(i,q,p)=>{let a=(i*73856093^q*19349663^(seed+p*131)*83492791)>>>0;a=Math.imul(a^a>>>15,2246822519)>>>0;return((a^a>>>13)>>>0)/4294967296*2-1};
const mg=a=>{a.sort((u,v)=>u[0]-v[0]);const o=[];a.forEach(i=>{const t=o[o.length-1];if(t&&i[0]<=t[1]+1e-6)t[1]=Math.max(t[1],i[1]);else o.push(i.slice())});return o};
function build(){W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);S=[];T=[];
const land=W>=820&&W>H*1.1,top=H*(land?.2:.17),bot=H*(land?.1:.09),aw=W*.94,ah=H-top-bot,bw=land?aw/3:aw,bh=land?ah:ah/3,mR=46,mT=32,mB=36;k=Math.min((bw-mR-12)/36,(bh-mT-mB)/30);
PL.forEach((p,i)=>{const bx=(W-aw)/2+(land?i*bw:0),by=top+(land?0:i*bh),ox=bx+(bw-mR-p.w*k)/2,oy=by+mT+(bh-mT-mB-p.l*k)/2,b=i*300;let gi=0,g=0;const grp=t=>{g=b+t;gi=0};
const ad=(pts,c=PEN,w=1.5,a=.92)=>{const q=pts.map(z=>[ox+z[0]*k,oy+z[1]*k]);let tot=0;for(let n=1;n<q.length;n++)tot+=Math.hypot(q[n][0]-q[n-1][0],q[n][1]-q[n-1][1]);S.push({p:q,tot,c,w,a,t0:g+Math.min(gi*16,650),dur:Math.max(120,tot*.65)});gi++};
const tx=(s,x,y,t,col,sz,rot)=>T.push({s,x:ox+x*k,y:oy+y*k,t0:b+t,dur:s.length*42,c:col,sz,r:rot||0});
const bxx=(x,y,w,h,wd=1)=>ad([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],FIX,wd,.85),cc=(x,y,r)=>{const q=[];for(let n=0;n<=12;n++){const a=n/12*Math.PI*2;q.push([x+r*Math.cos(a),y+r*Math.sin(a)])}ad(q,FIX,.9,.85)},lf=(a,b2,c,d2)=>ad([[a,b2],[c,d2]],FIX,.9,.75);
/* wall lines from room edges, merged, then cut by doors, windows and balcony railings */
const ln={},ops={},K=(o,c)=>o+"|"+c,add=(o,c,a2,b2)=>(ln[K(o,c)]=ln[K(o,c)]||[]).push([a2,b2]),cut=(o,c,s2,e,ty)=>(ops[K(o,c)]=ops[K(o,c)]||[]).push([s2,e,ty]),bd=(o,c)=>o==="h"?(c===0||c===p.l):(c===0||c===p.w);
p.R.forEach(r=>{const x=r[1],y=r[2],w=r[3],h=r[4];add("h",y,x,x+w);add("h",y+h,x,x+w);add("v",x,y,y+h);add("v",x+w,y,y+h);if(r[5]==="bal"){[["h",y,x,x+w],["h",y+h,x,x+w],["v",x,y,y+h],["v",x+w,y,y+h]].forEach(e=>{if(bd(e[0],e[1]))cut(e[0],e[1],e[2],e[3],"r")})}});
p.D.forEach(q=>cut(q[2],q[2]==="h"?q[1]:q[0],(q[2]==="h"?q[0]:q[1])-1.5,(q[2]==="h"?q[0]:q[1])+1.5,"d"));
p.Wn.forEach(q=>cut(q[2],q[2]==="h"?q[1]:q[0],q[2]==="h"?q[0]:q[1],(q[2]==="h"?q[0]:q[1])+q[3],"w"));
const pieces=(bnd)=>{Object.keys(ln).forEach(key=>{const[o,cs]=key.split("|"),c=+cs,isb=bd(o,c);if(isb!==bnd)return;const th=isb?.75:.4,inw=c===0?1:-1,l1=isb?c:c-th/2,l2=isb?c+inw*th:c+th/2,cuts=(ops[key]||[]).slice().sort((u,v)=>u[0]-v[0]);
mg(ln[key]).forEach(([a2,b2])=>{let cur=a2;const ps=[];cuts.forEach(([s2,e])=>{if(e<=a2||s2>=b2)return;if(s2>cur)ps.push([cur,s2]);cur=Math.max(cur,e)});if(cur<b2)ps.push([cur,b2]);
ps.forEach(([p1,p2])=>ad(o==="h"?[[p1,l1],[p2,l1],[p2,l2],[p1,l2],[p1,l1]]:[[l1,p1],[l1,p2],[l2,p2],[l2,p1],[l1,p1]],PEN,isb?2.3:1.6));
if(isb)cuts.forEach(([s2,e,ty])=>{if(e<=a2||s2>=b2)return;const A1=Math.max(s2,a2),B1=Math.min(e,b2);if(ty==="w"){[.3,.7].forEach(f=>{const l=c+inw*th*f;ad(o==="h"?[[A1,l],[B1,l]]:[[l,A1],[l,B1]],GOLD,1,.9)})}else if(ty==="r"){const l=c+inw*th*.5;ad(o==="h"?[[A1,l],[B1,l]]:[[l,A1],[l,B1]],PEN,1.1,.8)}})})})};
grp(0);pieces(true);grp(320);pieces(false);
grp(820);p.D.forEach(([x,y,o,hs,ss])=>{const c=o==="h"?y:x,m=o==="h"?x:y,Hh=o==="h"?[m+hs*1.5,c]:[c,m+hs*1.5],Jj=o==="h"?[m-hs*1.5,c]:[c,m-hs*1.5],sv=o==="h"?[0,ss]:[ss,0],a0=Math.atan2(Jj[1]-Hh[1],Jj[0]-Hh[0]);let da=Math.atan2(sv[1],sv[0])-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;const q=[];for(let n=0;n<=8;n++){const a=a0+da*n/8;q.push([Hh[0]+3*Math.cos(a),Hh[1]+3*Math.sin(a)])}ad(q,PEN,1,.7);ad([Hh,[Hh[0]+sv[0]*3,Hh[1]+sv[1]*3]],PEN,1.4,.9)});
grp(1050);p.R.forEach(r=>{const x=r[1],y=r[2],w=r[3],h=r[4],ty=r[5];
if(ty==="bed"){const bw=Math.min(5.5,w*.42),bx2=x+w/2-bw/2,by2=y+1.2;bxx(bx2,by2,bw,6.6,1.1);bxx(bx2+.3,by2+.3,bw/2-.45,1.3);bxx(bx2+bw/2+.15,by2+.3,bw/2-.45,1.3);lf(bx2,by2+2.9,bx2+bw,by2+2.9);bxx(bx2-1.8,by2+.2,1.4,1.4);bxx(bx2+bw+.4,by2+.2,1.4,1.4)}
else if(ty==="hall"){bxx(x+1,y+3,2.8,6.8,1.1);bxx(x+1.2,y+3.2,.8,6.4);bxx(x+5.2,y+4.4,1.8,3.8);if(w>=18){const dx=x+w-8.8,dy=y+h-8.2;bxx(dx,dy,5.5,3.2,1.1);[1.1,3.2].forEach(o2=>{bxx(dx+o2,dy-1.1,.95,.9);bxx(dx+o2,dy+3.4,.95,.9)});bxx(dx-1.1,dy+1.1,.9,.95);bxx(dx+5.7,dy+1.1,.9,.95)}}
else if(ty==="kit"){bxx(x+.9,y+.9,w-1.8,2,1.1);bxx(x+w*.2,y+1.2,1.7,1.4);cc(x+w*.2+.85,y+1.9,.4);cc(x+w*.62,y+1.9,.45);cc(x+w*.62+1.3,y+1.9,.45)}
else if(ty==="bath"){bxx(x+w-3,y+.9,2.2,1.3);cc(x+w-1.9,y+2.9,.95);bxx(x+.8,y+.9,2.2,1.5);cc(x+1.9,y+1.65,.45);bxx(x+w-3.8,y+h-3.4,3.2,2.6,1);lf(x+w-3.8,y+h-3.4,x+w-.6,y+h-.8)}
else if(ty==="bal"){cc(x+w-1.3,y+h-1.3,.6);cc(x+1.3,y+h-1.3,.6)}});
grp(1500);const o1=16/k;
const DM=(x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n,hs=6/k,vx=-uy,vy=ux,tk=7/k;ad([[x1,y1],[x2,y2]],GOLD,1.1,.9);[[x1,y1,1],[x2,y2,-1]].forEach(([x,y,s2])=>{ad([[x+ux*s2*hs+vx*hs*.45,y+uy*s2*hs+vy*hs*.45],[x,y],[x+ux*s2*hs-vx*hs*.45,y+uy*s2*hs-vy*hs*.45]],GOLD,1.1,.95);ad([[x+vx*tk,y+vy*tk],[x-vx*tk,y-vy*tk]],GOLD,.9,.7)})};
DM(0,-o1,p.w,-o1);DM(p.w+o1,0,p.w+o1,p.l);
tx(p.w+" ft",p.w/2,-(o1+7/k),1900,GOLD,14,0);tx(p.l+" ft",p.w+o1+12/k,p.l/2,1950,GOLD,14,Math.PI/2);
if(k>=7.5)p.R.forEach((r,j)=>{const x=r[1],y=r[2],w=r[3],h=r[4],ty=r[5],fs=Math.min(15,k*1.45),cx=ty==="bed"?x+w*.3:x+w/2,cy=ty==="bed"?y+h-2.5:ty==="hall"?y+2.2:ty==="kit"?y+h-2.5:y+h/2+.4;if(ty==="bath")return;tx(r[0],cx,cy,2050+j*70,PEN,fs,0);if(k>=9&&(ty==="bed"||ty==="hall"||ty==="kit"))tx(w+"×"+h+" ft",cx,cy+1.5,2150+j*70,FIX,fs*.8,0)});
tx(p.t+" · "+p.w*p.l+" sq.ft",p.w/2,p.l+26/k,2500,GOLD,Math.max(15,Math.min(24,k*2.3)),0)});
END=Math.max(...S.map(s2=>s2.t0+s2.dur),...T.map(t=>t.t0+t.dur))}
function path(s2,i,pr,ps){const a=(.6+k*.07)*(ps?1.3:1),lim=pr*s2.tot;let w=0,f=true;ctx.beginPath();for(let n=1;n<s2.p.length;n++){const[x1,y1]=s2.p[n-1],[x2,y2]=s2.p[n],dd=Math.hypot(x2-x1,y2-y1),m=Math.max(1,Math.ceil(dd/20));for(let q=0;q<=m;q++){const fr=q/m;if(w+dd*fr>lim){if(!f){const f2=Math.max(0,(lim-w)/dd);ctx.lineTo(x1+(x2-x1)*f2,y1+(y2-y1)*f2)}return}const x=x1+(x2-x1)*fr+J(i,n*60+q,ps)*a,y=y1+(y2-y1)*fr+J(i,n*60+q+999,ps)*a;if(f){ctx.moveTo(x,y);f=false}else ctx.lineTo(x,y)}w+=dd}}
function draw(el){ctx.clearRect(0,0,W,H);ctx.lineCap="round";ctx.lineJoin="round";S.forEach((s2,i)=>{const pr=Math.min(1,(el-s2.t0)/s2.dur);if(pr<=0)return;for(let ps=0;ps<2;ps++){ctx.globalAlpha=s2.a*(ps?.5:1);ctx.lineWidth=s2.w*(ps?.8:1);ctx.strokeStyle=s2.c;path(s2,i,pr,ps);ctx.stroke()}});
ctx.textAlign="left";T.forEach(t=>{const n=Math.floor(Math.max(0,Math.min(1,(el-t.t0)/t.dur))*t.s.length);if(!n)return;ctx.globalAlpha=.95;ctx.fillStyle=t.c;ctx.font=`600 ${t.sz}px Caveat,cursive`;const w=ctx.measureText(t.s).width;ctx.save();ctx.translate(t.x,t.y);ctx.rotate(t.r);ctx.fillText(t.s.slice(0,n),-w/2,0);ctx.restore()});
const na=Math.max(0,Math.min(1,(el-1400)/700));if(na>0){ctx.globalAlpha=na;ctx.strokeStyle=GOLD;ctx.fillStyle=GOLD;ctx.lineWidth=1.3;const cx=W-34,cy=46;ctx.beginPath();ctx.arc(cx,cy,15,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(cx,cy-11);ctx.lineTo(cx+4.5,cy+6);ctx.lineTo(cx,cy+2);ctx.lineTo(cx-4.5,cy+6);ctx.closePath();ctx.fill();ctx.font="600 13px Caveat,cursive";ctx.textAlign="center";ctx.fillText("N",cx,cy-20)}}
function tick(){if(document.body.classList.contains("ready")){clearInterval(timer);return}if(!cv.clientWidth)return;if(cv.clientWidth!==W||cv.clientHeight!==H)build();const now=performance.now(),el=(still||document.hidden)?1e9:now-t0,sd=still?0:Math.floor(now/140);if(el>END&&sd===last)return;seed=sd;last=sd;draw(el)}
build();timer=setInterval(tick,33);setTimeout(()=>{PD=true;goReady()},(still||document.hidden)?300:END+900)})();

/* logo: transparent, upscaled from the brand artwork */
const LOGO="assets/logo.webp";
document.querySelectorAll("[data-logo]").forEach(i=>i.src=LOGO);
const PLAT="assets/plat.webp",SHEEP="assets/sheep.webp";
document.querySelectorAll("[data-plat]").forEach(i=>i.src=PLAT);
document.querySelectorAll("[data-sheep]").forEach(i=>i.src=SHEEP);
/* ---------- content (from the printed Kabul menu) ---------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const S=" served with paratha / rice / rumali roti, green chutney, fresh mint & onion salad.";
const M={
"Mutton":[
["Mutton Seekh Kebab",105,"2 mutton seekhs served with paratha / rumali roti, green chutney and fresh mint salad."],
["Lucknowi Tundey Kebab",165,"3 pcs of cutlets, minced meat with special Lucknowi spices, served with paratha / rice / rumali roti, chutney and fresh mint salad."],
["Kabuli Tikka Kebab",165,"6 pcs of boneless meat tikka in our special chef's marination, served with paratha / rice, green chutney and fresh mint salad."],
["Afghan Kofta",160,"2 pcs of meat balls, minced meat with our chef's special mix,"+S],
["Mutton Chap",215,"About 180 to 200 gms of meat piece marinated in red mix spices, served with paratha / rice, chutney and fresh mint salad."],
["Mutton Chap (White gravy)",250,"About 180 to 200 gms of meat pieces marinated in Kabuli mix spices, served with paratha / rice / rumali roti, chutney and fresh mint salad."]],
"Chicken":[
["Chicken Seekh Kebab",125,"2 chicken seekh kebab served with paratha / rumali roti, green chutney and fresh mint salad."],
["Sultani Tikka Kebab",230,"5 pcs approx 3 inches of chicken boneless tikka, marinated in yellow mix spices, served with paratha / rice / rumali roti, chutney and fresh mint salad."],
["Passay Tikka Kebab",230,"6 pcs approx of chicken boneless juicy tikka, marinated in our special white sauce, served with paratha / rice / rumali roti, chutney and fresh mint salad."],
["Saifi Tikka Kebab",230,"6 pcs approx of chicken boneless juicy tikka, marinated in our special yellow sauce, served with paratha / rice / rumali roti, chutney and fresh mint salad."],
["Potli Kebab",215,"Approx 200 to 250 gms of chicken layer stuffed with shredded chicken, served with paratha / rice / rumali roti, green chutney and fresh mint salad."],
["Shahri Kebab",215,"6 pcs of chicken boneless medium spicy tikka, in our chef's special red mix marination, served with paratha / rice, chutney and fresh mint salad."],
["Paston Kebab",215,"Boneless chicken tikka (6 pieces) in our green marination,"+S],
["Pathani Tikka Kebab",215,"Boneless chicken tikka (6 pieces) in our special yellow marination,"+S],
["Peshawari Tikka Kebab",215,"Boneless chicken tikka (6 pieces) in our special orange marination,"+S],
["Peri Peri Tikka",215,"6 pcs of chicken boneless spicy tikka, in peri peri special red mix marination, served with paratha / rice / rumali roti, chutney and fresh mint salad."]],
"Curries":[
["Chicken Angara",325,"Full leg pieces, grilled in tandoor, cooked in our chef's special red mix gravy, served with paratha / rumali roti, chutney and fresh mint salad."],
["Chicken Paston Masala",315,"3 pcs of chicken drum stick cooked in green spices mix gravy, served with paratha / rumali roti, chutney and fresh mint salad."]],
"Sea Food":[
["Prawns Tikka",520,"Prawns tikka (8 pieces) grilled in tandoor in our special orange spicy marination,"+S],
["Fish Tikka",410,"Fish tikka (8 pieces) grilled in tandoor, in our special orange red marination,"+S],
["Prawns Curry Tikka Masala",570,"Prawns tikka (8 pieces) in our special orange spicy marination gravy,"+S],
["Fish Curry Tikka Masala",480,"Fish tikka (8 pieces) in our special orange red marination gravy,"+S]],
"Platter & Thaal":[
["Boneless Tikka Platter",730,"18 pcs of tikkas in 3 flavours: 6 pcs chicken boneless spicy Shahri tikka, 6 pcs boneless chicken tikka special yellow marination, 6 pcs boneless juicy Saifi tikka. Served with paratha / rice / rumali roti, chutney and fresh mint salad."],
["Mix Jumbo Platter",1600,"18 pcs tikka in 3 flavours, 3 full leg pcs in 3 different flavours, 1 potli kebab. Served with paratha / rice / rumali roti, chutney and fresh mint salad."],
["Arabi Bazooka",2345,"4 chicken seekh, 18 pcs of tikkas in 3 different flavours, 1 Shaheri tikka (6 pcs), 2 Sultani tikka (6 pcs), 2 Pathani tikka (6 pcs), 1 potli kebab, full leg pcs in 3 different flavours, 1 Sawai leg, 2 golden leg, 1 tandoori leg, 1 full chicken, 2 parantha / rumali roti, 2 bowl gravy, 2 plate dry fruit mixed rice, salad, chutney, fudina, onion."],
["Seekh Kebab Platter",1645,"4 mutton seekh, 4 chicken seekh kebab, 1 malayee chicken seekh (4 pcs), 1 Gilafi chicken seekh (4 pcs), 1 tandoori chicken seekh (4 pcs)."]],
"Rolls":[
["Chicken Seekh Roll",125,"2 chicken seekh rolled in with paratha / rumali roti with green chutney, fresh mint and onion."],
["Mutton Seekh Roll",105,"2 mutton seekh rolled in with paratha / rumali roti with green chutney, fresh mint and onion."],
["Kabuli Roll",230,"5 chicken boneless tikkas rolled in with paratha or rumali roti with green chutney, fresh mint and onion."],
["Malai Chicken Seekh Roll",175,"2 pieces of chicken seekh grilled and tossed in white sauce and rolled in rumali / paratha."]],
"Whole Chicken":[
["Afghan Pathani",515,"About 1.2 to 1.3 kg whole chicken marinated in a cheesy sauce and spices, grilled in tandoor. Served with paratha / rice / rumali roti, green chutney, fresh mint & onion salad.",300],
["Afghan Tandoori",515,"About 1.2 to 1.3 kg whole chicken marinated in a spicy red sauce and grilled in tandoor. Served with paratha / rice / rumali roti, green chutney, fresh mint & onion salad.",300],
["Afghan Sawai",515,"About 1.2 to 1.3 kg whole chicken marinated in our chef's special mix and grilled in tandoor. Served with 2 parantha / rice, chutney and fresh mint salad.",300],
["Peshawari Chargha",570,"About 1.2 to 1.3 kg whole chicken marinated in our chef's special mix, grilled in tandoor. Served with paratha / rice / rumali roti, green chutney, fresh mint & onion salad.",330],
["Peshawari Special",665,"About 1.2 to 1.3 kg whole chicken marinated in our chef's special orange mix, thick spicy cream and cheese, grilled in tandoor. Served with paratha / rice / rumali roti, fresh mint & onion salad.",365],
["Butter Tandoori",600,"About 1.2 to 1.3 kg whole chicken marinated in special masala, grilled and double treated with spices and butter. Served with rice / roti / paratha.",330]],
"Roti":[["Single paratha",30],["Single rumali roti",30],["Butter rumali roti",35],["Butter tandoori roti",25],["Tandoori roti",20],["Garlic naan",40],["Kabuli naan",65],["Cheese naan",240],["Chicken cheese naan",320],["Kulcha",30],["Butter kulcha",35]],
"Extra":[["Single mutton seekh",40],["Single chicken seekh",50],["Extra gravy",80],["Extra rice",70],["Water 1 ltr",20],["Water 500 ml",10],["Cold drink",20]]
};
let tab="Mutton";
function drawMenu(){
 const q=$('#q').value.trim().toLowerCase(),all=q||tab==="All",cats=all?Object.keys(M):[tab];
 $('#tabs').innerHTML=["All",...Object.keys(M)].map(t=>`<button class="tab ${t===tab&&!q?'on':''}" role="tab" data-t="${t}">${t}${t==="All"?'':` <sup>${M[t].length}</sup>`}</button>`).join('');
 const html=cats.map(c=>{const it=M[c].filter(i=>!q||(i[0]+' '+(i[2]||'')).toLowerCase().includes(q));
  return it.length?`<h2 class="mh">${c}</h2>`+it.map(i=>`<article class="mi"><div class="mt"><h3>${i[0]}</h3><span class="mp">₹${i[1]}${i[3]?` <small>full</small> / ₹${i[3]} <small>half</small>`:''}</span></div>${i[2]?`<p>${i[2]}</p>`:''}</article>`).join(''):''}).join('');
 $('#list').innerHTML=html||'<p class="mnote">No dish matches. Try another word.</p>';
}
$('#tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;$('#q').value='';drawMenu();const on=$('#tabs .on');on&&on.scrollIntoView({inline:'center',block:'nearest'})}};
$('#q').oninput=drawMenu;drawMenu();
function setNH(){document.documentElement.style.setProperty('--nh',$('#nav').offsetHeight+'px')}
addEventListener('resize',setNH);addEventListener('load',setNH);

/* ---------- signature + gallery ---------- */
const sigs=[["Mix Jumbo Platter","","Three tikka flavours, full legs and a potli kebab."],["Mutton Chap","","Meat on the bone, in red mix or white gravy."],["Peshawari Chargha","","Whole bird, tandoor grilled."],["Lucknowi Tundey Kebab","","Minced-meat cutlets with Lucknowi spices."]];
$('#sig').innerHTML=sigs.map(s=>`<div class="it corner"><div class="arch"><div class="in khatam" style="aspect-ratio:3/4;padding:1rem;text-align:center"><h3 class="outline" style="font-size:3rem;margin:0">${s[0]}</h3></div></div><p style="margin-top:.8rem">${s[2]}</p></div>`).join('');
const gal=[["The tray","PLAT"],["Mutton, the Kabul way","SHEEP"],...sigs.map(s=>[s[0]]),["Seekh Kebab Platter"],["Kabuli Roll"],["Afghan Kofta"],["Peri Peri Tikka"]];
const src=g=>g[1]==="PLAT"?PLAT:g[1]==="SHEEP"?SHEEP:"";
$('#mos').innerHTML=gal.map((g,i)=>`<figure class="arch" tabindex="0" data-i="${i}"><div class="in">${src(g)?`<img src="${src(g)}" alt="${g[0]}" loading="lazy">`:`<h3 style="font-size:2rem;padding:1rem;text-align:center">${g[0]}</h3>`}</div><figcaption>${src(g)?g[0]:'Photo to add'}</figcaption></figure>`).join('');
const lb=$('#lb');
$('#mos').onclick=e=>{const f=e.target.closest('figure');if(f){const g=gal[f.dataset.i];$('#lbc').innerHTML=src(g)?`<img src="${src(g)}" alt="${g[0]}" style="max-width:min(88vw,520px);max-height:78vh">`:`<h2 class="big outline">${g[0]}</h2><p>Replace this tile with a real photo.</p>`;lb.classList.add('on')}};
$('#mos').onkeydown=e=>{if(e.key==='Enter')e.target.click()};
$('#lbx').onclick=()=>lb.classList.remove('on');lb.onclick=e=>{if(e.target===lb)lb.classList.remove('on')};

/* ---------- router (hash pages) ---------- */
const pages=['home','menu','story','gallery','contact'];
function route(){
 const h=(location.hash||'#home').slice(1);const id=pages.includes(h)?h:'home';
 $$('.page').forEach(p=>p.classList.remove('show'));
 const el=$('#p-'+id);el.style.opacity=0;el.classList.add('show');
 requestAnimationFrame(()=>{el.style.transition='opacity .45s';el.style.opacity=1});
 $$('.links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));
 $('#links').classList.remove('open');$('#burger').setAttribute('aria-expanded','false');$('#burger').innerHTML='&#9776;';document.body.style.overflow='';
 scrollTo(0,0);$("#cb").style.display=id==="contact"?"none":"";setNH();document.title='Kabul – '+id[0].toUpperCase()+id.slice(1);
 $$('.rv').forEach(r=>io.observe(r));
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
const dar=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const wp=$('#wipe'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
addEventListener('hashchange',()=>{if(RM){route();return}wp.classList.remove('on');void wp.offsetWidth;wp.classList.add('on');setTimeout(route,330)});
route();
/* kabul skyline: mountains, a mosque and a slow sun, drawn once and placed in the red bands */
const SKY=`<svg viewBox="0 0 1200 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 170V100L90 64 170 104 260 44 360 98 450 60 560 108 650 54 760 104 860 50 960 100 1060 64 1140 92 1200 74V170Z" fill="#000" opacity=".32"/><circle class="sky-sun" cx="860" cy="78" r="46" fill="#ffeedd"/><path d="M0 170V128L110 108 210 130 320 104 420 126 520 118H700L780 124 880 106 980 130 1090 110 1200 128V170Z" fill="#000"/><g fill="#000"><rect x="540" y="104" width="130" height="32"/><path d="M560 104a45 40 0 0 1 90 0z"/><rect x="604" y="54" width="2" height="12"/><rect x="528" y="62" width="9" height="74"/><path d="M526 62l6-12 6 12z"/><rect x="673" y="62" width="9" height="74"/><path d="M671 62l6-12 6 12z"/></g><g stroke="#000" fill="none" stroke-width="2" stroke-linecap="round"><path class="sky-b" d="M120 40q7-8 14 0q7-8 14 0"/><path class="sky-b" style="animation-delay:-5s" d="M170 58q6-7 12 0q6-7 12 0"/><path class="sky-b" style="animation-delay:-9s" d="M70 52q5-6 10 0q5-6 10 0"/></g></svg>`;
$$('.sky').forEach(e=>e.innerHTML=SKY);
/* Dari phrase strip */
const PH=['نوش جان','خوش آمدید','دسترخوان','مهمان‌نوازی','کباب','تکه'],ph=PH.map(x=>`<span>${x}</span><i></i>`).join('');
$('#t2').innerHTML=ph+ph+ph+ph;
/* Dari numerals on section headings */
$$('.page').forEach(pg=>{let n=0;pg.querySelectorAll('h2.big').forEach(h=>{if(h.closest('.sheet,.cb,.loc'))return;n++;const sp=document.createElement('span');sp.className='no';sp.textContent='۰'+dar(n);h.prepend(sp)})});
/* count-up numbers */
const so=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;so.unobserve(e.target);const n=+e.target.dataset.n,t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/900);e.target.textContent=dar(Math.round(n*k));if(k<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});
$$('.stats b').forEach(b=>so.observe(b));
/* skewer-style scroll progress */
addEventListener('scroll',()=>{const h=document.documentElement,m=h.scrollHeight-h.clientHeight;$('#prog').style.width=(m>0?scrollY/m*100:0)+'%'},{passive:true});
$('#burger').onclick=()=>{const o=$('#links').classList.toggle('open');$('#burger').setAttribute('aria-expanded',o);$('#burger').innerHTML=o?'&#10005;':'&#9776;';document.body.style.overflow=o?'hidden':''};
addEventListener('scroll',()=>{$('#nav').classList.toggle('solid',scrollY>30);
 const h=$('#heroPlat');if(h&&scrollY<700)h.style.transform=`translateY(${scrollY*.08}px) rotate(${scrollY*.03}deg)`},{passive:true});

/* ---------- embers on the hero ---------- */
(function(){const c=$('#embers'),x=c.getContext('2d');let W,H,P=[];
 const fit=()=>{W=c.width=c.offsetWidth;H=c.height=c.offsetHeight};fit();addEventListener('resize',fit);
 const mk=()=>({x:Math.random()*W,y:H+10,r:Math.random()*2+.6,v:Math.random()*.9+.3,w:Math.random()*6});
 for(let i=0;i<40;i++){const p=mk();p.y=Math.random()*H;P.push(p)}
 return;/* embers removed */
 (function f(){x.clearRect(0,0,W,H);P.forEach((p,i)=>{p.y-=p.v;p.w+=.03;p.x+=Math.sin(p.w)*.5;
  if(p.y<-10)P[i]=mk();x.fillStyle=`rgba(224,${60+p.r*30|0},30,${Math.min(1,p.y/H+.1)})`;x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()});requestAnimationFrame(f)})()})();

/* ---------- reservation form ---------- */
$('#rf').onsubmit=e=>{e.preventDefault();let ok=true;
 [['#n',v=>v.trim().length>1,'Enter your name.'],['#ph',v=>/^[+\d\s-]{10,14}$/.test(v.trim()),'Enter a valid phone number.'],['#dt',v=>v&&new Date(v)>new Date(),'Pick a future date and time.']].forEach(([s,t,m])=>{
  const i=$(s),g=t(i.value);i.classList.toggle('bad',!g);i.nextElementSibling.textContent=g?'':m;if(!g)ok=false});
 $('#ok').textContent=ok?'Request received. We will call to confirm your table.':'';if(ok)e.target.reset()};

/* ---------- skewer cursor + preloader ---------- */
/* custom cursor removed: the normal pointer is used */
const dari=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const done=()=>{$('#pre').classList.add('out');document.body.classList.add('go')};
let loaded=document.readyState==='complete';addEventListener('load',()=>loaded=true);
const t0=performance.now(),DUR=matchMedia('(prefers-reduced-motion:reduce)').matches?300:2800;
(function tick(){const p=Math.min(1,(performance.now()-t0)/DUR),e=1-Math.pow(1-p,2.2);
 $('#pw').style.clipPath=`inset(0 ${100-e*100}% 0 0)`;$('#edge').style.left=e*100+'%';$('#cnt').textContent=dari(Math.round(e*100));
 if(p<1||!loaded)requestAnimationFrame(tick);else setTimeout(done,350)})();
setTimeout(done,6000);

/* Idly Vidly - site logic: preloader, router, menu data, animations */
const IM=[
 "images/idly.jpg",
 "images/idly-sambhar.jpg",
 "images/idly-sambhar-dip.jpg",
 "images/ghee-podi-idly.jpg",
 "images/honey-podi-idly.jpg",
 "images/medu-vada.jpg",
 "images/medu-vada-sambhar.jpg",
 "images/medu-vada-sambhar-dip.jpg",
 "images/ghee-plain-dosa.jpg",
 "images/ghee-masala-dosa.jpg",
 "images/ghee-podi-masala-dosa.jpg",
 "images/ghee-honey-podi-masala-dosa.jpg",
 "images/mysore-pak.jpg",
 "images/filter-coffee.jpg",
 "images/tea.jpg",
 "images/buttermilk.jpg"
];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// PRELOADER: batter spreads into a dosa on the tava, then the page opens quickly
(function(){const pre=$('#pre');let seen=0,done=0;try{seen=sessionStorage.getItem('iv')}catch(e){}
 const fin=()=>{if(done)return;done=1;pre.classList.add('off');document.body.classList.add('go');document.body.style.overflow='';try{sessionStorage.setItem('iv',1)}catch(e){};setTimeout(()=>pre.style.display='none',900)};
 if(seen||matchMedia('(prefers-reduced-motion:reduce)').matches){pre.style.display='none';document.body.classList.add('go');return}
 document.body.style.overflow='hidden';
 const sp=$('#sp'),lad=$('#lad'),N=200,T=1300,R=84;let t0;
 const pt=i=>{const th=i/N*8*Math.PI,r=R*i/N;return[r*Math.cos(th),r*Math.sin(th),th]};
 function step(t){t0=t0||t;const k=Math.min((t-t0)/T,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,n=Math.floor(N*e);let d='';for(let i=0;i<=n;i++){const p=pt(i);d+=(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}
  sp.setAttribute('d',d);const p=pt(n);lad.setAttribute('transform',`translate(${p[0]} ${p[1]}) rotate(${p[2]*57.3+90})`);
  if(k<1)requestAnimationFrame(step);else{pre.classList.add('cook');setTimeout(fin,950)}}
 requestAnimationFrame(step);setTimeout(fin,4000)})();
$$('img').forEach(i=>{const m=(i.getAttribute('src')||'').match(/^__I(\d+)__$/);if(m)i.src=IM[+m[1]]});
const M=[["Idly",50,"Soft steamed idlis with chutneys",0,"Idly"],["Idly Sambhar",60,"Idlis in a bowl of hot sambhar",1,"Idly"],["Idly Sambhar Dip",80,"Idly dipped in rich, flavourful sambhar",2,"Idly"],["Ghee Podi Idly",90,"Tossed in ghee and spicy gunpowder",3,"Idly"],["Honey Podi Idly",100,"Sweet and spicy podi with a honey twist",4,"Idly"],
["Medu Vada",50,"Crispy outside, fluffy inside",5,"Vada"],["Medu Vada Sambhar",60,"Crisp vadas with piping hot sambhar",6,"Vada"],["Medu Vada Sambhar Dip",80,"Vada soaked in sambhar",7,"Vada"],
["Ghee Plain Dosa",100,"Golden, crisp dosa roasted in ghee",8,"Dosa"],["Ghee Masala Dosa",140,"Ghee dosa with spiced potato filling",9,"Dosa"],["Ghee Podi Masala Dosa",160,"Our famous ghee podi dosa, masala style",10,"Dosa"],["Ghee Honey Podi Masala Dosa",180,"Podi, honey and ghee in one crisp dosa",11,"Dosa"],
["Mysore Pak (Jaggery)",50,"Melt-in-mouth sweet made with jaggery",12,"Sweets & Beverages"],["Filter Coffee",40,"Strong, frothy South Indian filter coffee",13,"Sweets & Beverages"],["Tea",20,"Hot, freshly brewed chai",14,"Sweets & Beverages"],["Buttermilk",30,"Cooling spiced chaas",15,"Sweets & Beverages"]];
$('#sigs').innerHTML=[3,10,5,13].map((i,k)=>{const d=M[i];return `<div class="sr rv"><span>0${k+1}</span><div><h3>${d[0]}</h3><p>${d[2]}</p><b class="pr">₹${d[1]}</b></div><img src="${IM[d[3]]}" alt="${d[0]}" loading="lazy"></div>`}).join('');
$('#st').innerHTML=$$('.stars').length?'':'';$$('.stars').forEach(s=>s.innerHTML='<svg class="i"><use href="#star"/></svg>'.repeat(5));
const cats=["All","Idly","Vada","Dosa","Sweets & Beverages"];
$('#tabs').innerHTML=cats.map((c,i)=>`<button class="tab${i?'':' on'}" role="tab">${c}</button>`).join('');
function draw(c){$('#mc').innerHTML=cats.slice(1).filter(x=>c=="All"||x==c).map(x=>{const L=M.filter(d=>d[4]==x);return `<section class="cat"><h2>${x}<small>${L.length} items</small></h2><div class="mg">${L.map((d,k)=>`<div class="it" style="animation-delay:${k*.06}s"><img src="${IM[d[3]]}" alt="${d[0]}" loading="lazy"><div><div class="nm"><h3>${d[0]}</h3><i></i><b>₹${d[1]}</b></div><small><span class="veg"></span>${d[2]}</small></div></div>`).join('')}</div></section>`}).join('')}
draw("All");
$('#tabs').onclick=e=>{const b=e.target.closest('.tab');if(!b)return;$$('.tab').forEach(t=>t.classList.remove('on'));b.classList.add('on');b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});draw(b.textContent)};
// reviews
let qi=0;const qs=$$('#q blockquote'),ds=$$('#dots button');
function qgo(i){qi=i;qs.forEach((q,k)=>q.classList.toggle('on',k==i));ds.forEach((d,k)=>d.classList.toggle('on',k==i))}
ds.forEach((d,k)=>d.onclick=()=>qgo(k));setInterval(()=>qgo((qi+1)%qs.length),5000);
// router
const pages=['home','menu','branches','about','contact'];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target.dataset.n)count(e.target)}}),{threshold:.15});
function count(el){const n=+el.dataset.n,s=el.dataset.s||'',p=el.dataset.p||'';let t0;const st=t=>{t0=t0||t;const k=Math.min((t-t0)/1500,1);el.textContent=p+Math.round(n*(1-Math.pow(1-k,3)))+s;k<1&&requestAnimationFrame(st)};requestAnimationFrame(st)}
function route(){let h=location.hash.slice(1);if(!pages.includes(h))h='home';
 $$('.page').forEach(p=>p.classList.toggle('act',p.id==h));$$('.links a').forEach(a=>a.classList.toggle('on',a.dataset.p==h));
 scrollTo(0,0);$$('#'+h+' .rv,#'+h+' [data-n]').forEach(e=>{e.classList.remove('in');io.observe(e)});
 document.title=h=='home'?'Idly Vidly – Authentic South Indian, Ahmedabad':h[0].toUpperCase()+h.slice(1)+' · Idly Vidly'}
addEventListener('hashchange',route);route();
// overlay
const bg=$('#bg'),ov=$('#ov');
function tog(o){ov.classList.toggle('o',o);bg.classList.toggle('x',o);bg.setAttribute('aria-expanded',o);ov.setAttribute('aria-hidden',!o);document.body.style.overflow=o?'hidden':''}
bg.onclick=()=>tog(!ov.classList.contains('o'));
ov.onclick=e=>{if(e.target.closest('a'))tog(false)};
addEventListener('keydown',e=>e.key=='Escape'&&tog(false));
addEventListener('resize',()=>innerWidth>860&&tog(false));
addEventListener('scroll',()=>$('#nav').classList.toggle('sm',scrollY>30),{passive:true});
// hero parallax + live open status
(function(){let o=true;try{o=+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'numeric',hour12:false}).format(new Date())>=8}catch(e){}
 $('#st2').textContent=o?'Open now · serving till midnight':'Opens today at 8am · Mithakhali, Ahmedabad'})();
// ripple
document.addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect(),s=document.createElement('span'),d=Math.max(r.width,r.height);s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),600)});
// form
$('#f').onsubmit=e=>{e.preventDefault();let ok=true;const chk=(id,f,msg)=>{const i=$('#'+id),bad=!f(i.value.trim());i.nextElementSibling.textContent=bad?msg:'';if(bad)ok=false};
 chk('n',v=>v.length>1,'Please enter your name');chk('p',v=>/^[+\d][\d\s-]{8,14}$/.test(v),'Enter a valid phone number');chk('m',v=>v.length>4,'Please add a short message');
 $('#ok').style.display=ok?'block':'none';if(ok)e.target.reset()};

// extras: progress, cursor, spotlight, magnetic buttons, scroll-reactive marquee, page wipe, falling curry leaves
const prog=$('#prog'),ma=$('.marq div'),mq=ma&&ma.getAnimations?ma.getAnimations()[0]:null;let ly=0,vel=0;
addEventListener('scroll',()=>{const m=document.documentElement.scrollHeight-innerHeight;prog.style.transform=`scaleX(${m>0?scrollY/m:0})`;vel=Math.min(Math.abs(scrollY-ly),70);ly=scrollY;if(scrollY<1000)document.documentElement.style.setProperty('--sy',scrollY*.12+'px')},{passive:true});
(function tick(){vel*=.92;if(mq)mq.playbackRate=1+vel/5;requestAnimationFrame(tick)})();
const wipe=$('#wipe');
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey)return;const h=a.getAttribute('href').slice(1);if(!pages.includes(h))return;e.preventDefault();
 if(('#'+h)==location.hash||(!location.hash&&h=='home')){scrollTo({top:0,behavior:'smooth'});return}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){location.hash=h;return}
 wipe.className='cover';setTimeout(()=>{location.hash=h;wipe.className='leave';setTimeout(()=>wipe.className='',900)},520)});

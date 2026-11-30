const M=`Cold Coffee|Brownie Cold Coffee,370;Caramel Cookie Crumble Cold Coffee,340;Cold Coffee,280;Crunchy Peanut Butter Cold Coffee,340;Dark Matter Cold Coffee,340;Hazelnut Cold Coffee,370;Lotus Biscoff Cold Coffee,370;Mocha Blend Cold Coffee,340;Nutella Cold Coffee,350;Oreo Cold Coffee,340
Hot Coffee|Americano,220;Cafe Latte,250;Cafe Mocha,290;Cappuccino,250;Cinnamon Latte,300;Cortado,220;Espresso,190;Spanish Latte,300
Matcha|Blueberry Matcha Latte,430;Iced Matcha Latte,360;Matcha Latte,340
Iced Coffee|Espresso Cranberry,280;Espresso Ginger Ale,320;Espresso Red Bull,380;Espresso Tonic,320;Espresso Tornado,410;Fresh Orange Coffee,360;Iced Americano,220;Iced Cappuccino,280;Iced Latte Coffee,280;Thai Iced Latte,310;Vietnamese Coconut Iced Latte,310
Hot Chocolate|55% Dark Hot Chocolate,360;Ferrero Rocher Hot Chocolate,430
Non Coffee|Fresh Orange Juice,360;Lemon Iced Tea,300;Mint Mojito,240;Fresh Orange Mojito,360;Peach Iced Tea,300
Cold Brew|Cold Brew Black,260;Fresh Orange Cold Brew,360;Rum Barrel,360;Vietnamese Cold Brew,300
Thick Shake|Blueberry Granola Shake,420;Chocolate Shake,340;Kit Kat Shake,380;Lotus Biscoff Shake,370;Nutella Brownie Shake,380;Oreo Thick Shake,340
Pour Over|Iced Latte,280;Indian Hot/Iced,330;International Hot/Iced,570
Sharing Plates|Masala Scrambled Cottage Cheese,540,Toasted Shokupan Bread;Penne Alfredo Pasta,470,Toasted Sourdough;Penne Arrabbiata Pasta,470,Toasted Sourdough;Penne Creamy Pesto Pasta,470,Toasted Sourdough;Penne Pink Romesco Pasta,470,Toasted Sourdough;Sauteed Garlic Mushroom On Hummus,540,Toasted Pita bread;Spaghetti Aglio E Olio,470,Toasted Sourdough
Open Toasts|Garlic Mushroom On Hummus Toast,450,Shredded salad (Sourdough);Haas Avocado Guac On Toast,420,Shredded salad (Sourdough);Nutella Mascarpone Berry Toast,450,Crushed Hazelnut (Shokupan);Roasted Veggies On Smoked Paprika Hummus Toast,390,Shredded salad (Sourdough)
Sandwiches|Peanut Butter & Jam,360;Loaded Veggie & Cheese,510,Focaccia;New York Cheese Melt Sandwich,420;The Bombay Yorker Sandwich,450`.split('\n').map(l=>{const[c,i]=l.split('|');return{c,i:i.split(';').map(x=>{const[n,p,s]=x.split(',');return{n,p:+p,s}})}});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=n=>'₹'+n,all=M.flatMap(c=>c.i);
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
try{const t=localStorage.getItem('fc-theme');if(t)root.dataset.theme=t}catch(e){}
$('#theme').onclick=()=>{const d=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;root.dataset.theme=d?'light':'dark';try{localStorage.setItem('fc-theme',root.dataset.theme)}catch(e){}};
const h=new Date().getHours();$('#gr').textContent='Chapter I · '+(h<12?'Good morning':h<17?'Good afternoon':'Good evening');
const closeM=()=>document.body.classList.remove('menu-open');$('#burger').onclick=()=>document.body.classList.toggle('menu-open');
addEventListener('keydown',e=>e.key==='Escape'&&closeM());
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
const nav=$('#nav'),rp=$('#rp');
function upd(){nav.classList.toggle('sm',scrollY>24);nav.classList.toggle('lt',cur==='home');const m=document.documentElement.scrollHeight-innerHeight;rp.style.strokeDashoffset=1-(m>0?scrollY/m:0)}
addEventListener('scroll',upd,{passive:true});
// routing with arch wipe
const pages=['home','menu','about','gallery','contact'],W=$('#wipe');let cur='',busy=false;
const want=()=>{const x=location.hash.slice(1);return pages.includes(x)?x:'home'};
function show(x){cur=x;$$('.page').forEach(p=>p.classList.toggle('show',p.id==='p-'+x));$$('.links a').forEach(a=>a.classList.toggle('on',a.hash==='#'+x));closeM();scrollTo({top:0,behavior:'instant'});$$('#p-'+x+' .rv').forEach(e=>io.observe(e));upd()}
async function route(){const x=want();if(x===cur||busy)return;if(!cur||rm){show(x);return}busy=true;const o={duration:520,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'};
await W.animate([{clipPath:'ellipse(0% 0% at 50% 100%)'},{clipPath:'ellipse(140% 120% at 50% 100%)'}],o).finished;show(x);
await W.animate([{clipPath:'ellipse(140% 120% at 50% 0%)'},{clipPath:'ellipse(0% 0% at 50% 0%)'}],o).finished;busy=false;route()}
addEventListener('hashchange',route);
// spotlight
const hero=$('#hero'),arch=$('#arch');let tx=68,ty=34,mx=68,my=34,last=0;
function mv(e){const r=hero.getBoundingClientRect(),p=e.touches?e.touches[0]:e;tx=(p.clientX-r.left)/r.width*100;ty=(p.clientY-r.top)/r.height*100;last=performance.now()}
hero.addEventListener('pointermove',mv);hero.addEventListener('touchmove',mv,{passive:true});
(function loop(t){if(cur==='home'&&!rm){if(t-last>2500){tx=62+22*Math.sin(t/2600);ty=36+14*Math.cos(t/2100)}mx+=(tx-mx)*.06;my+=(ty-my)*.06;hero.style.setProperty('--mx',mx+'%');hero.style.setProperty('--my',my+'%');arch.style.setProperty('--px',(mx-60)*-.5+'px');arch.style.setProperty('--py',(my-34)*-.5+'px');arch.style.setProperty('--lx',(50+(mx-60)*1.1)+'%');arch.style.setProperty('--ly',(26+(my-34)*1.4)+'%');hero.style.setProperty('--gx',(mx-60)*-.7+'px')}requestAnimationFrame(loop)})(0);
for(let i=0;i<16;i++){const s=document.createElement('span'),z=2+Math.random()*4;s.className='mote';s.style.cssText='left:'+Math.random()*100+'%;top:'+(40+Math.random()*55)+'%;width:'+z+'px;height:'+z+'px;animation-duration:'+(6+Math.random()*8)+'s;animation-delay:-'+Math.random()*10+'s';hero.appendChild(s)}
// picker
const P={w:['Cortado','Short, strong and finished in three sips.'],c:['Nutella Cold Coffee','Chocolate-hazelnut blended into cold coffee.'],m:['Matcha Latte','Soft and earthy, an easy afternoon.'],h:['Penne Pink Romesco Pasta','Roasted pepper sauce with toasted sourdough.']};
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#chips button').forEach(x=>x.classList.toggle('on',x===b));const[n,d]=P[b.dataset.k];$('#res').innerHTML=`<h3>${n}</h3><span style="color:var(--mut)">${d}</span><span class="pr">${R(all.find(x=>x.n===n).p)}</span><a href="#menu">See the full menu →</a>`}
// menu
$('#tabs').innerHTML=M.map((c,i)=>`<button role="tab" data-i="${i}">${c.c}</button>`).join('');
function cat(i){$$('#tabs button').forEach((b,j)=>b.classList.toggle('on',j===i));$('#items').innerHTML=`<div class="cat"><h2 style="font-size:2.2rem">${M[i].c}</h2><span>${M[i].i.length} items</span></div>`+M[i].i.map((x,k)=>`<div class="it" style="animation-delay:${k*40}ms"><h3>${x.n}</h3><i></i><b>${R(x.p)}</b>${x.s?`<small>Served with ${x.s}</small>`:''}</div>`).join('')}
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){cat(+b.dataset.i);b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}};cat(0);
// gallery
const f='font-family="Cormorant Garamond,serif"';
const G=[['The arched front',`<svg viewBox="0 0 200 270"><rect width="200" height="270" fill="#D8A383"/><text x="100" y="92" text-anchor="middle" ${f} font-size="17" letter-spacing="5" fill="#F7EFE4">FOUR ✦ COFFEE</text><path d="M44 270V170a56 56 0 0 1 112 0v100z" fill="#2A1B14"/><path d="M56 270V172a44 44 0 0 1 88 0v98z" fill="#FFD7A1" opacity=".6"/></svg>`],
['The glowing wall',`<svg viewBox="0 0 200 270"><rect width="200" height="270" fill="#B9A999"/><path d="M-5 170C40 120 70 210 110 160S170 130 205 150" fill="none" stroke="#FFD7A1" stroke-width="12" opacity=".3"/><path d="M-5 170C40 120 70 210 110 160S170 130 205 150" fill="none" stroke="#FFF1D6" stroke-width="3"/><circle cx="60" cy="70" r="12" fill="#FFD7A1" opacity=".6"/><circle cx="140" cy="70" r="12" fill="#FFD7A1" opacity=".6"/></svg>`],
['Green leather seat',`<svg viewBox="0 0 200 270"><rect width="200" height="270" fill="#8E8074"/><rect x="48" y="150" width="104" height="40" rx="13" fill="#1F5C4B"/><path d="M56 150V100a10 10 0 0 1 10-10h68a10 10 0 0 1 10 10v50" fill="none" stroke="#5E3A24" stroke-width="9"/><path d="M62 190l-8 50M138 190l8 50" stroke="#5E3A24" stroke-width="8" stroke-linecap="round"/></svg>`],
['Leaf and clay',`<svg viewBox="0 0 200 270"><rect width="200" height="270" fill="#EBD9C4"/><g fill="#1F5C4B"><ellipse cx="100" cy="110" rx="16" ry="52"/><ellipse cx="66" cy="130" rx="13" ry="42" transform="rotate(-38 66 130)"/><ellipse cx="134" cy="130" rx="13" ry="42" transform="rotate(38 134 130)"/></g><path d="M66 168h68l-9 62H75z" fill="#B0593A"/></svg>`],
['Round table, low light',`<svg viewBox="0 0 200 270"><rect width="200" height="270" fill="#2A1B14"/><circle cx="100" cy="60" r="70" fill="#FFD7A1" opacity=".22"/><ellipse cx="100" cy="150" rx="66" ry="17" fill="#5E3A24"/><path d="M100 166v58M70 230h60" stroke="#5E3A24" stroke-width="9" stroke-linecap="round"/></svg>`]];
$('#gs').innerHTML=G.map(([t,s])=>`<figure><div class="a">${s}</div><figcaption>${t}</figcaption></figure>`).join('');
const gs=$('#gs'),step=()=>gs.firstElementChild.offsetWidth+22;$('#gn').onclick=()=>gs.scrollBy({left:step(),behavior:'smooth'});$('#gp').onclick=()=>gs.scrollBy({left:-step(),behavior:'smooth'});
// form
$('#form').onsubmit=e=>{e.preventDefault();let ok=true;const c=(id,t,m)=>{const el=$(id),er=el.nextElementSibling,bad=!t(el.value.trim());er.textContent=bad?m:'';if(bad)ok=false};
c('#fn',v=>v.length>1,'Please add your name.');c('#fp',v=>/^[+\d\s-]{8,15}$/.test(v),'Enter a valid phone number.');c('#fm',v=>v.length>4,'Write a short note.');
$('#ok').textContent=ok?'Thank you. This preview does not send yet, so please call 08780624300.':''};
route();

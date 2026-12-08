(()=>{'use strict';
const C=CONFIG,$=s=>document.querySelector(s),NS='http://www.w3.org/2000/svg';
const ICON={
crest:['M12 52h40M16 52V40h32v12M21 40V29h22v11M32 29v-6M32 23c-3-3 1-5-1-9 4 2 4 6 1 9'],
bar:['M12 14h40v36H12zM12 26h40M12 38h40M25 14v36M38 14v36'],
gift:['M12 26h40v26H12zM10 18h44v8H10zM32 18v34M32 18c-6-9-17-6-12 0M32 18c6-9 17-6 12 0'],
whisk:['M32 6v22M32 28c-15 0-15 30 0 30s15-30 0-30M32 28c-7 7-7 23 0 30M32 28c7 7 7 23 0 30'],
drop:['M0 13h56M72 13h56','M64 3c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z'],
cake:['M8 56h48M12 56V44h40v12M19 44V32h26v12M26 32V22h12v10M32 22v-6M32 16c-3-3 1-5-1-8 4 2 4 5 1 8']};
ICON.arrow=['M4 32C18 8 50 2 74 22M60 22l14 0-4 13'];ICON.scribble=['M2 10C60 2 120 14 200 6S300 12 398 4'];
function h(t,c,x,a){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(a)for(const k in a)e.setAttribute(k,a[k]);return e}
function svg(n,vb,c){const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',vb||'0 0 64 64');s.setAttribute('class','ico'+(c?' '+c:''));s.setAttribute('aria-hidden','true');
for(const d of ICON[n]){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('pathLength','1');s.appendChild(p)}return s}
const fmt=n=>'\u20B9'+n.toLocaleString('en-IN');

/* ---- CSV + sanitising ---- */
function parseCSV(t){const r=[];let row=[],f='',q=false;
for(let i=0;i<t.length;i++){const c=t[i];
if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
else if(c==='"')q=true;else if(c===','){row.push(f);f=''}
else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);f='';r.push(row);row=[]}else f+=c}
if(f!==''||row.length){row.push(f);r.push(row)}return r.filter(x=>x.some(v=>v.trim()))}
const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f]/g,' ').replace(/^[\s=+\-@]+/,'').trim().slice(0,n);
function normImg(u){u=String(u||'').trim();
const m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)||u.match(/drive\.google\.com\/[^\s#]*[?&]id=([\w-]+)/);
if(m)return 'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w1000';
if(/^https:\/\/[^\s"'<>]+$/i.test(u)||(/^\.\/assets\/[\w\-./]+$/.test(u)&&!u.includes('..')))return u;return''}
function toProducts(objs){const out=[],seen=new Set();
for(const o of objs){if(out.length>=C.maxItems)break;
const name=clean(o.name,80),price=Number(String(o.price).replace(/[\u20B9,\s]/g,''));
if(!name||o.price===''||!Number.isFinite(price)||price<0)continue;
let id=clean(o.id,30).replace(/[^\w-]/g,'')||'p'+out.length;if(seen.has(id))id+='-'+out.length;seen.add(id);
out.push({id,name,price,category:clean(o.category,30)||'Bakes',inStock:/^(true|yes|y|1|instock|available)$/i.test(String(o.inStock!==undefined?o.inStock:o.instock).trim().replace(/\s+/g,'')),description:clean(o.description,300),image:normImg(o.image)})}
return out}
function csvToObjs(rows){const hd=rows[0].map(x=>x.replace(/^\uFEFF/,'').trim().toLowerCase().replace(/[^a-z]/g,''));
return rows.slice(1).map(r=>{const o={};hd.forEach((k,i)=>o[k]=r[i]);return o})}
async function load(){
if(C.sheetCsvUrl){try{const r=await fetch(C.sheetCsvUrl,{credentials:'omit',cache:'no-store'});
if(!r.ok)throw 0;const p=toProducts(csvToObjs(parseCSV(await r.text())));if(p.length)return p}catch(e){}}
const r=await fetch('./products.json');return toProducts(await r.json())}

/* ---- motion & graphics ---- */
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
function words(el){let k=0;for(const ln of el.querySelectorAll('.ln')){const t=ln.textContent.trim();ln.replaceChildren();t.split(' ').forEach(w=>{const m=h('span','wm'),x=h('span','w',w);x.style.setProperty('--w',String(k++));m.append(x);ln.append(m,document.createTextNode(' '))})}}
const sv=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
function seal(){const s=sv('svg',{viewBox:'0 0 200 200','class':'stamp','aria-hidden':'true'}),f=sv('filter',{id:'rough'});
f.append(sv('feTurbulence',{baseFrequency:'.05',numOctaves:'2',result:'t'}),sv('feDisplacementMap',{'in':'SourceGraphic',in2:'t',scale:'3'}));
const g=sv('g',{filter:'url(#rough)'});g.append(sv('circle',{cx:100,cy:100,r:95}),sv('circle',{cx:100,cy:100,r:62,'class':'thin'}),sv('path',{id:'sp',fill:'none',stroke:'none',d:'M100 100m-79 0a79 79 0 1 1 158 0a79 79 0 1 1-158 0'}));
const t=sv('text',{textLength:'488'}),tp=sv('textPath',{href:'#sp'});tp.textContent='Certified Home Baker \u2022 Bushra Patel \u2022 ';t.append(tp);
const n=sv('text',{x:100,y:106,'class':'n','text-anchor':'middle'}),o=sv('text',{x:100,y:126,'class':'o','text-anchor':'middle'});n.textContent='500+';o.textContent='orders';
g.append(t,n,o);s.append(f,g);return s}
function scrollFx(){const hd=$('.top'),ar=$('#stage');let t=0;
const f=()=>{t=0;const y=scrollY;hd.classList.toggle('scrolled',y>8);if(!RM&&y<1400)ar.style.setProperty('--py',(y*.07).toFixed(1)+'px')};
const hh=()=>document.documentElement.style.setProperty('--hh',hd.offsetHeight+'px');hh();addEventListener('resize',hh);addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(f)},{passive:true});f()}

/* ---- state ---- */
let P=[],cat='All',query='',ref='';
let cart={};try{const s=JSON.parse(localStorage.getItem(C.cartKey));if(s&&typeof s==='object')cart=s}catch(e){}
const byId=id=>P.find(p=>p.id===id);
const save=()=>{try{localStorage.setItem(C.cartKey,JSON.stringify(cart))}catch(e){}};
const total=()=>Object.keys(cart).reduce((s,id)=>s+byId(id).price*cart[id],0);
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
function prune(){for(const id of Object.keys(cart)){const p=byId(id),n=cart[id];
if(!p||!p.inStock||!Number.isInteger(n)||n<1)delete cart[id];else cart[id]=Math.min(n,20)}save()}
function add(id,d){const p=byId(id);if(!p||!p.inStock)return;const n=(cart[id]||0)+d;
if(n<=0)delete cart[id];else cart[id]=Math.min(n,20);save();paint()}

/* ---- view ---- */
function photo(p,cls){const w=h(cls||'div','pic');
const fb=()=>w.prepend(svg('cake',0,'fb'));
if(p&&p.image){const bg=h('img','bg',0,{src:p.image,alt:'','aria-hidden':'true',referrerpolicy:'no-referrer'}),i=h('img',0,0,{src:p.image,alt:p.name,loading:'lazy',decoding:'async',referrerpolicy:'no-referrer'});
const ok=()=>{const r=i.naturalWidth/i.naturalHeight;if(r<.62||r>1.02)w.classList.add('fit');i.classList.add('ok');bg.classList.add('ok')};
i.addEventListener('load',ok);i.addEventListener('error',()=>{i.remove();bg.remove();fb()});if(i.complete&&i.naturalWidth)ok();w.append(bg,i)}else fb();return w}
function stockBadge(p){return h('span','badge'+(p.inStock?'':' out'),p.inStock?'In Stock':'Sold Out')}
function fill(c){const p=byId(c.dataset.id);c.replaceChildren();if(!p)return;const n=cart[p.id]||0;c.className='ctl'+(p.inStock&&n?' st':'');
if(!p.inStock||!n){const b=h('button','add',p.inStock?'Add':'Sold out',{type:'button'});b.disabled=!p.inStock;b.addEventListener('click',e=>{e.stopPropagation();add(p.id,1)});c.append(b);return}
const m=h('button',0,'\u2212',{type:'button','aria-label':'Remove one'}),pl=h('button',0,'+',{type:'button','aria-label':'Add one'});
m.addEventListener('click',()=>add(p.id,-1));pl.addEventListener('click',()=>add(p.id,1));c.append(m,h('span',0,String(n)),pl)}
const ctl=p=>{const c=h('div','ctl',0,{'data-id':p.id});fill(c);return c};
function renderTabs(){const t=$('#tabs');t.replaceChildren();
for(const c of ['All',...new Set(P.map(p=>p.category))]){const b=h('button',0,c,{type:'button',role:'tab','aria-selected':String(c===cat)});
b.append(h('small',0,String(c==='All'?P.length:P.filter(x=>x.category===c).length)));b.addEventListener('click',()=>{cat=c;renderTabs();renderGrid()});t.append(b)}}
function renderGrid(){const g=$('#grid');g.replaceChildren();
const q=query.toLowerCase(),list=P.filter(p=>(cat==='All'||p.category===cat)&&(!q||(p.name+' '+p.description+' '+p.category).toLowerCase().includes(q)));
const e=$('#empty');e.hidden=list.length>0;e.textContent='Nothing matches that search. Try another word or pick All.';
for(const [i,p] of list.entries()){const c=h('article','card rv'),pic=photo(p,'button');pic.type='button';pic.setAttribute('aria-label','View '+p.name);
pic.append(stockBadge(p));pic.addEventListener('click',()=>quick(p));
const b=h('div','card-b');b.append(h('span','cat',p.category),h('h3',0,p.name));
const r=h('div','row');r.append(h('span','price',fmt(p.price)),ctl(p));b.append(r);c.append(pic,b);g.append(c);c.style.setProperty('--i',String(Math.min(i,8)));io.observe(c)}}
function print(x,c,big){const f=h('figure','print '+c),ph=h('div','ph');ph.append(photo(x));ph.addEventListener('click',()=>quick(x));f.append(h('span','tape'),ph);
if(big)f.append(h('span','sticker',fmt(x.price)));const cp=h('figcaption');cp.append(h('span','cap',x.name));if(big)cp.append(ctl(x));f.append(cp);return f}
function renderHero(){const st=$('#stage');st.replaceChildren();const ins=P.filter(x=>x.inStock),L=ins.length?ins:P;if(!L.length)return;
st.append(print(L[0],'p1',1));if(L[1])st.append(print(L[1],'p2',0));
const nt=h('div','note');nt.append(h('span',0,'pick of the day'),svg('arrow','0 0 80 44'));st.append(nt,seal())}
function quick(p){const b=$('#qvb');b.replaceChildren();const pic=photo(p);pic.append(stockBadge(p));
b.append(pic,h('h2',0,p.name),h('p','cat',p.category),h('p',0,p.description||'Baked fresh to order.'),h('p','price',fmt(p.price)),ctl(p));$('#qv').showModal()}

let prevN=0;
function paint(){const n=count();$('#dock').hidden=n===0;if(n>prevN){const d=$('#dock');d.classList.remove('bump');void d.offsetWidth;d.classList.add('bump')}prevN=n;document.querySelectorAll('.ctl').forEach(fill);$('#dcount').textContent=n;$('#dtotal').textContent=fmt(total());
if($('#co').open)paintCheckout()}
function paintCheckout(){const L=$('#lines');L.replaceChildren();const ids=Object.keys(cart);
if(!ids.length){$('#co').close();return}
for(const id of ids){const p=byId(id),l=h('div','line'),q=h('div','qty');
const m=h('button',0,'\u2212',{type:'button','aria-label':'Remove one '+p.name}),pl=h('button',0,'+',{type:'button','aria-label':'Add one '+p.name});
m.addEventListener('click',()=>add(id,-1));pl.addEventListener('click',()=>add(id,1));
q.append(m,h('span',0,String(cart[id])),pl);l.append(h('span',0,p.name),q,h('b',0,fmt(p.price*cart[id])));L.append(l)}
const t=total();$('#ctotal').textContent=fmt(t);$('#ref').textContent=ref;
const uri=upiUri(t);$('#upi').href=uri;$('#qr').src='https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data='+encodeURIComponent(uri)}

/* ---- checkout ---- */
function newRef(){const a=new Uint32Array(1);let n;do{crypto.getRandomValues(a);n=a[0]}while(n>=4294967000-4294967000%9000);return '#ZY-'+(1000+n%9000)}
function upiUri(t){return 'upi://pay?pa='+encodeURIComponent(C.upiId)+'&pn='+encodeURIComponent(C.upiName)+'&am='+t.toFixed(2)+'&cu=INR&tn='+encodeURIComponent('Order '+ref.slice(1))}
function openCheckout(){ref=newRef();const d=new Date(),z=n=>String(n).padStart(2,'0');
$('#fd').min=d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());$('#co').showModal();paintCheckout()}
function sendWA(){const f=$('#f');if(!f.reportValidity())return;
const lines=Object.keys(cart).map((id,i)=>(i+1)+'. '+byId(id).name+' x'+cart[id]+' = '+fmt(byId(id).price*cart[id]));
const msg=['Hi Bake Incare, I would like to place an order.','Order ref: '+ref,'','Items:',...lines,'','Total: '+fmt(total()),'Name: '+clean($('#fn').value,60),'Delivery: '+clean($('#fa').value,200)+', Ahmedabad','Date: '+$('#fd').value,'Note: '+(clean($('#fo').value,160)||'None'),'','I have paid via UPI (UPI ID '+C.upiId+'). Screenshot attached.'].join('\n');
window.open('https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(msg),'_blank','noopener')}

/* ---- boot ---- */
function init(){
$('#crest').append(svg('crest'));$('#div1').append(svg('drop','0 0 128 26'));$('#cico').append(svg('gift'));words($('h1'));{const u=svg('scribble','0 0 400 16','scr');u.setAttribute('preserveAspectRatio','none');$('h1 .ln.it').append(u)}for(const e of document.querySelectorAll('.rv:not(.card),.dv'))io.observe(e);scrollFx();{const g=$('#grid');for(let i=0;i<6;i++){const k=h('div','card sk');k.append(h('div','pic'),h('div','sk-l'),h('div','sk-l s'));g.append(k)}}
$('#cwa').href='https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent('Hi Bake Incare, I would like a custom cake. Date: , Size: , Flavours: ');
$('#q').addEventListener('input',e=>{query=e.target.value.trim().slice(0,60);renderGrid()});
$('#dock').addEventListener('click',openCheckout);$('#send').addEventListener('click',sendWA);
$('#copy').addEventListener('click',async e=>{try{await navigator.clipboard.writeText(C.upiId);e.target.textContent='Copied'}catch(x){e.target.textContent=C.upiId}setTimeout(()=>e.target.textContent='Copy UPI ID',1800)});
for(const d of document.querySelectorAll('dialog')){d.addEventListener('click',e=>{if(e.target===d||e.target.hasAttribute('data-close'))d.close()})}
load().then(p=>{P=p;prune();renderHero();renderTabs();renderGrid();paint()}).catch(()=>{$('#empty').hidden=false;$('#empty').textContent='The menu could not load. Please refresh or message us on WhatsApp.'})}
init()})();

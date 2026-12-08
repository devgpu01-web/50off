'use strict';
(function(){
var C=CONFIG,$=function(s){return document.querySelector(s);};
var enc=encodeURIComponent;
function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function inr(n){return '\u20B9'+Number(n).toLocaleString('en-IN');}
var byId=new Map(),catalog=[],cart=new Map(),cat='All',query='',ref='',obs=null,spotBtn=null;

/* ---------- catalog ingestion (client-side re-validation) ---------- */
function clean(s){return String(s==null?'':s).replace(/^[=+\-@\s]+/,'').slice(0,500);}
function truthy(v){return v===true||String(v).toLowerCase()==='true';}
function sanitize(p){
  if(!p||typeof p!=='object')return null;
  var id=String(p.id==null?'':p.id),price=Number(p.price),name=clean(p.name);
  if(!/^[a-z0-9-]{1,40}$/.test(id)||!isFinite(price)||price<0||!name)return null;
  var im=String(p.image==null?'':p.image),image='';
  if(/^images\/[\w.-]+$/.test(im))image=im;
  else{try{var u=new URL(im);if(u.protocol==='https:')image=u.href;}catch(e){}}
  return {id:id,name:name,category:clean(p.category)||'Other',price:price,description:clean(p.description),image:image,inStock:truthy(p.inStock),featured:truthy(p.featured)};
}
async function getCatalog(url){
  var ctl=new AbortController(),t=setTimeout(function(){ctl.abort();},6000);
  try{
    var r=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw new Error('bad status');
    var j=await r.json(),arr=Array.isArray(j)?j:j.products;
    var out=arr.map(sanitize).filter(Boolean);
    if(!out.length)throw new Error('empty');
    return out;
  }finally{clearTimeout(t);}
}
async function loadCatalog(){
  if(C.catalogApiUrl){try{return await getCatalog(C.catalogApiUrl);}catch(e){}}
  return getCatalog(C.fallbackCatalog);
}

/* ---------- cart (prices only from frozen catalog) ---------- */
function total(){var t=0;cart.forEach(function(q,id){t+=byId.get(id).price*q;});return Math.round(t*100)/100;}
function count(){var n=0;cart.forEach(function(q){n+=q;});return n;}
function change(id,d){
  var p=byId.get(id);if(!p||(d>0&&!p.inStock))return;
  var q=Math.max(0,Math.min(20,(cart.get(id)||0)+d));
  if(q)cart.set(id,q);else cart["delete"](id);
  sync(true);
}

/* ---------- ui builders ---------- */
function fallback(p,compact){var f=h('div','fallback');
  if(compact)f.append(h('span','fb-i',p.name.charAt(0)));
  else f.append(h('span','fb-b',C.brand.name),h('span','fb-p',p.name),h('span','fb-n',p.category));return f;}
function media(p,cls){
  var m=h('div','media '+(cls||''));
  if(p.image){var i=document.createElement('img');i.alt=p.name;i.loading='lazy';i.referrerPolicy='no-referrer';
    i.addEventListener('error',function(){i.replaceWith(fallback(p,cls==='ringm'));},{once:true});i.src=p.image;m.append(i);}
  else m.append(fallback(p,cls==='ringm'));
  return m;
}
function badge(p){return h('span','glass badge'+(p.inStock?'':' out'),p.inStock?'In Stock':'Sold Out');}
function stepper(p){
  var q=cart.get(p.id)||0,w=h('div','ctl');
  if(!p.inStock){w.append(h('span','muted','Currently unavailable'));return w;}
  if(!q){var b=h('button','btn primary sm','Add to order');b.type='button';b.dataset.action='inc';w.append(b);return w;}
  var m=h('button','qb','\u2212'),a=h('button','qb','+');
  m.type=a.type='button';m.dataset.action='dec';a.dataset.action='inc';
  m.setAttribute('aria-label','Remove one');a.setAttribute('aria-label','Add one');
  w.classList.add('on');w.append(m,h('span','qn num',String(q)),a);return w;
}
function card(p,i){
  var a=h('article','card d'+(i%6)+(cart.has(p.id)?' in-cart':''));a.dataset.id=p.id;
  var m=media(p);m.dataset.action='open';m.append(badge(p));
  var t=h('button','ctitle',p.name);t.type='button';t.dataset.action='open';
  var b=h('div','cbody');b.append(h('span','ccat',p.category),t,h('span','price num',inr(p.price)),stepper(p));
  a.append(m,b);if(obs)obs.observe(a);else a.classList.add('in');return a;
}
function renderGrid(){
  var q=query.toLowerCase(),list=catalog.filter(function(p){
    return (cat==='All'||p.category===cat)&&(!q||(p.name+' '+p.description+' '+p.category).toLowerCase().indexOf(q)>-1);});
  var g=$('#grid');g.replaceChildren();
  if(!list.length)g.append(h('p','muted','Nothing matches that search. Try another word or category.'));
  list.forEach(function(p,i){g.append(card(p,i));});
  $('#count').textContent=list.length+(list.length===1?' piece':' pieces');
}
function renderStories(){
  var s=$('#stories');s.replaceChildren();
  ['All'].concat(Array.from(new Set(catalog.map(function(p){return p.category;})))).forEach(function(c){
    var first=catalog.find(function(p){return c==='All'||p.category===c;});
    var b=h('button','story'+(c===cat?' act':''));b.type='button';b.dataset.action='cat';b.dataset.cat=c;
    var ring=h('span','ring');ring.append(media(first,'ringm'));b.append(ring,h('span','sl',c));s.append(b);});
}
function renderSpot(){
  var p=catalog.find(function(x){return x.featured&&x.inStock;})||catalog.find(function(x){return x.inStock;})||catalog[0];
  var s=$('#spot');s.dataset.id=p.id;s.replaceChildren();
  var m=media(p,'fill');m.dataset.action='open';
  var o=h('div','spot-over');o.append(h('span','glass tag','Signature bestseller'),h('h2','',p.name),h('span','price num',inr(p.price)));
  spotBtn=null;
  if(p.inStock){spotBtn=h('button','btn glassbtn','Quick add');spotBtn.type='button';spotBtn.dataset.action='inc';o.append(spotBtn);}
  s.append(m,o);
}
function openQV(id){
  var p=byId.get(id);if(!p)return;var b=$('#qvBody');b.replaceChildren();b.dataset.id=id;
  var m=media(p,'qvm');m.append(badge(p));
  var d=h('div','qvd');d.append(h('span','ccat',p.category),h('h2','',p.name),h('span','price num',inr(p.price)),
    h('p','',p.description||''),h('p','muted',p.inStock?'Baked to order. Available now.':'Sold out for now. Message us to be first in line.'),stepper(p));
  b.append(m,d);show('#qv');
}
function renderCO(){
  var l=$('#coItems');l.replaceChildren();
  cart.forEach(function(q,id){var p=byId.get(id),r=h('div','corow');r.dataset.id=id;
    var n=h('div','conm');n.append(h('strong','',p.name),h('span','muted num',inr(p.price)+' each'));
    r.append(n,stepper(p),h('span','num lt',inr(p.price*q)));l.append(r);});
  $('#coTotal').textContent=inr(total());$('#coRef').textContent='#'+ref;drawQR(upiUri());
}

/* ---------- state sync ---------- */
function sync(bump){
  document.querySelectorAll('.card').forEach(function(a){
    var p=byId.get(a.dataset.id);a.classList.toggle('in-cart',cart.has(p.id));a.querySelector('.ctl').replaceWith(stepper(p));});
  var qv=$('#qv');if(!qv.hidden){var id=$('#qvBody').dataset.id;qv.querySelector('.ctl').replaceWith(stepper(byId.get(id)));}
  if(spotBtn){var sq=cart.get($('#spot').dataset.id)||0;spotBtn.textContent=sq?'In your order ('+sq+')':'Quick add';}
  var d=$('#dock');d.hidden=!cart.size;$('#dCount').textContent=count()+(count()===1?' item':' items');$('#dTotal').textContent=inr(total());
  if(bump&&cart.size){d.classList.remove('bump');void d.offsetWidth;d.classList.add('bump');}
  if(!$('#co').hidden){if(!cart.size)closeSheets();else renderCO();}
}

/* ---------- sheets ---------- */
function show(sel){$(sel).hidden=false;document.body.classList.add('lock');}
function closeSheets(){$('#qv').hidden=true;$('#co').hidden=true;document.body.classList.remove('lock');}
var ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRef(){var b=new Uint8Array(4);crypto.getRandomValues(b);return C.orderPrefix+'-'+Array.from(b).map(function(x){return ALPHA[x%32];}).join('');}
function upiUri(){return 'upi://pay?pa='+enc(C.upi.id)+'&pn='+enc(C.upi.name)+'&am='+total().toFixed(2)+'&cu=INR&tn='+enc('Order '+ref);}
function drawQR(text){
  var box=$('#qr');box.replaceChildren();
  if(typeof qrcode!=='function'){box.append(h('p','muted small','QR unavailable. Use the UPI ID.'));return;}
  var q=qrcode(0,'M');q.addData(text);q.make();
  var n=q.getModuleCount(),s=6,m=2,cv=document.createElement('canvas');cv.width=cv.height=(n+m*2)*s;
  var g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#000';
  for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))g.fillRect((c+m)*s,(r+m)*s,s,s);
  cv.setAttribute('role','img');cv.setAttribute('aria-label','UPI payment QR code');box.append(cv);
}
function openCO(){if(!cart.size)return;ref=newRef();$('#coErr').textContent='';renderCO();show('#co');}
async function copyUpi(btn){
  try{await navigator.clipboard.writeText(C.upi.id);btn.textContent='Copied';}catch(e){btn.textContent='Copy failed';}
  setTimeout(function(){btn.textContent='Copy UPI ID';},1800);
}
function send(){
  if(!cart.size)return;
  var name=$('#fName').value.trim().slice(0,60),err=$('#coErr');
  if(!name){err.textContent='Add your name so we know who the order is for.';$('#fName').focus();return;}
  var lines=['*New order #'+ref+'*'];
  cart.forEach(function(q,id){var p=byId.get(id);lines.push(q+' x '+p.name+' = '+inr(p.price*q));});
  lines.push('Total: '+inr(total())+' (UPI note: Order '+ref+')','Name: '+name);
  var a=$('#fArea').value.trim().slice(0,80),d=$('#fDate').value,n=$('#fNote').value.trim().slice(0,240);
  if(a)lines.push('Area: '+a);if(d)lines.push('Delivery date: '+d);if(n)lines.push('Note: '+n);
  window.open('https://wa.me/'+enc(C.whatsapp)+'?text='+enc(lines.join('\n')),'_blank','noopener,noreferrer');
}

/* ---------- events (delegated) ---------- */
document.addEventListener('click',function(e){
  var el=e.target.closest('[data-action]');if(!el)return;
  var act=el.dataset.action,host=el.closest('[data-id]'),id=host&&host.dataset.id;
  if(act==='close'&&el.classList.contains('sheet')&&e.target!==el)return;
  if(act==='inc')change(id,1);
  else if(act==='dec')change(id,-1);
  else if(act==='open')openQV(id);
  else if(act==='cat'){cat=el.dataset.cat;renderStories();renderGrid();}
  else if(act==='cart')openCO();
  else if(act==='close')closeSheets();
  else if(act==='copy')copyUpi(el);
  else if(act==='send')send();
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheets();});
$('#q').addEventListener('input',function(e){query=e.target.value.slice(0,60);renderGrid();});
$('#dock').addEventListener('animationend',function(e){e.currentTarget.classList.remove('bump');});

/* ---------- init ---------- */
function text(sel,v){$(sel).textContent=v;}
function init(){
  var B=C.brand,H=C.hero,S=C.stats,K=C.concierge;
  document.title=B.name+' | '+B.niche+' in '+B.city;
  text('#brand',B.name);text('#chip',H.chip);text('#headline',H.headline);text('#tagline',H.tagline);
  text('#ctaP',H.primary);text('#ctaS',H.secondary);
  text('#stRate',S.rating);text('#stRateN',S.ratingNote);text('#stCraft',S.craft);text('#stCraftN',S.craftNote);
  text('#cTitle',K.title);text('#cText',K.text);text('#cCta',K.cta);text('#upiId',C.upi.id);
  $('#cCta').href='https://wa.me/'+enc(C.whatsapp)+'?text='+enc(K.prefill);
  $('#ctaS').addEventListener('click',function(e){e.preventDefault();window.open($('#cCta').href,'_blank','noopener,noreferrer');});
  text('#foot',B.name+', '+B.city+'. Made to order. Prices in INR.');
  $('#fDate').min=new Date().toISOString().slice(0,10);
  var st=$('#steps');
  C.steps.forEach(function(s){var li=h('li','step');li.append(h('strong','',s[0]),h('span','muted',s[1]));st.append(li);});
  var rv=$('#reviews');
  C.reviews.forEach(function(r){var f=h('figure','rev');
    f.append(h('span','stars','\u2605'.repeat(r.stars)),h('blockquote','',r.text),h('figcaption','',r.name+', '+r.area+'. Verified buyer'));rv.append(f);});
  if('IntersectionObserver' in window)obs=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');obs.unobserve(x.target);}});},{threshold:0.08});
  loadCatalog().then(function(list){
    catalog=Object.freeze(list.map(function(p){return deepFreeze(p);}));
    catalog.forEach(function(p){byId.set(p.id,p);});
    renderSpot();renderStories();renderGrid();sync(false);
  })["catch"](function(){$('#grid').replaceChildren(h('p','muted',location.protocol==='file:'
    ?'Open this site through a web server (for example: npx serve .) or after deploying. Browsers block local file access.'
    :'The collection could not load. Please refresh, or message us on WhatsApp.'));});
}
init();
})();

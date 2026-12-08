(()=>{'use strict';document.documentElement.classList.add('js');
const C=CONFIG,NS='http://www.w3.org/2000/svg';
function svg(ds,vb){const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',vb);s.setAttribute('class','ico');s.setAttribute('aria-hidden','true');
for(const d of ds){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('pathLength','1');s.appendChild(p)}return s}
document.getElementById('crest').append(svg(['M12 52h40M16 52V40h32v12M21 40V29h22v11M32 29v-6M32 23c-3-3 1-5-1-9 4 2 4 6 1 9'],'0 0 64 64'));
document.getElementById('dv').append(svg(['M0 13h56M72 13h56','M64 3c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12z'],'0 0 128 26'));
const items=[['Order from the menu','Cakes, brownies, jars and gift boxes','index.html#menu',0],
['Custom and celebration cakes','Tiered cakes with 3 days\u2019 notice','https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent('Hi Bake Incare, I would like a custom cake.'),1],
['Message on WhatsApp','Ask about flavours, dates and delivery','https://wa.me/'+C.whatsapp,1],
['Follow on Instagram','@'+C.handle,C.instagram,1]];
const L=document.getElementById('list');
for(const [t,s,u,ext] of items){const a=document.createElement('a');a.className='lk-item';a.style.setProperty('--i',String(L.children.length));a.href=u;if(ext){a.target='_blank';a.rel='noopener'}
const b=document.createElement('b');b.textContent=t;const sp=document.createElement('span');sp.textContent=s;a.append(b,sp);L.append(a)}})();

(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const csrf=()=>($("meta[name=csrf]")||{}).content||"";
const post=(url,body)=>fetch(url,{method:"POST",credentials:"same-origin",headers:{"X-CSRFToken":csrf(),"Content-Type":"application/json"},body:JSON.stringify(body||{})}).then(r=>r.json().catch(()=>({})).then(j=>({ok:r.ok,...j})));
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches,fmt=n=>Number(n).toLocaleString("en-IN");
const SC={new:"#0a84ff",contacted:"#ff9f0a",visit:"#af52de",negotiation:"#d4a000",won:"#30b350",lost:"#8e8e93"},PAL=["#b8924a","#1c2340","#0a84ff","#30b350","#af52de"];
const dshort=d=>new Date(d+"T00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"});
/* count-up numbers */
$$(".num[data-n]").forEach(el=>{const n=+el.dataset.n,f=el.dataset.fmt;if(f==="raw"||reduce||!n)return;const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/900),v=Math.round(n*(1-Math.pow(1-k,3)));el.textContent=f==="pct"?v+"%":fmt(v);if(k<1)requestAnimationFrame(s)})(t0)});
/* sparklines */
$$(".spark[data-spark]").forEach(el=>{const v=el.dataset.spark.split(",").map(Number),w=120,h=34,mx=Math.max(...v,1),p=v.map((y,i)=>[(i/(v.length-1||1)*w).toFixed(1),(h-3-y/mx*(h-8)).toFixed(1)]),l=p.map(q=>q.join(" ")).join(" L");el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="sp-a" d="M0 ${h} L${l} L${w} ${h}Z"/><path class="sp-l" d="M${l}"/></svg>`});
/* charts */
function area(el,series){const W=el.clientWidth||600,H=230,pl=34,pb=26,pt=10,pr=8,mx=Math.max(...series.map(s=>s.v),3),x=i=>pl+i/(series.length-1||1)*(W-pl-pr),y=v=>pt+(1-v/mx)*(H-pt-pb);
const line=series.map((s,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(s.v).toFixed(1)).join("");let g="";for(let i=0;i<=3;i++){const v=Math.round(mx*i/3),yy=y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" class="gl"/><text x="${pl-8}" y="${yy+4}" class="ax" text-anchor="end">${v}</text>`}
const step=Math.ceil(series.length/6);let lb="";series.forEach((s,i)=>{if(i%step===0||i===series.length-1)lb+=`<text x="${x(i)}" y="${H-6}" class="ax" text-anchor="middle">${dshort(s.d)}</text>`});
el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Leads per day"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8924a" stop-opacity=".35"/><stop offset="1" stop-color="#b8924a" stop-opacity="0"/></linearGradient></defs>${g}<path d="${line}L${x(series.length-1)} ${H-pb}L${pl} ${H-pb}Z" fill="url(#ag)"/><path d="${line}" class="ln" pathLength="1"/>${lb}<g class="hv" style="display:none"><line class="vl" y1="${pt}" y2="${H-pb}"/><circle r="5" class="dot"/></g></svg><div class="tip" hidden></div>`;
const svg=$("svg",el),hv=$(".hv",el),tip=$(".tip",el);
svg.addEventListener("pointermove",e=>{const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,i=Math.max(0,Math.min(series.length-1,Math.round((px-pl)/(W-pl-pr)*(series.length-1)))),vl=$(".vl",hv),d=$(".dot",hv);hv.style.display="";vl.setAttribute("x1",x(i));vl.setAttribute("x2",x(i));d.setAttribute("cx",x(i));d.setAttribute("cy",y(series[i].v));tip.hidden=false;tip.textContent=`${dshort(series[i].d)}: ${series[i].v} lead${series[i].v===1?"":"s"}`;tip.style.left=Math.min(Math.max(x(i)/W*100,12),88)+"%"});
svg.addEventListener("pointerleave",()=>{hv.style.display="none";tip.hidden=true})}
function donut(el,data){const tot=data.reduce((a,d)=>a+d.v,0),R=54,C=2*Math.PI*R;if(!tot){el.innerHTML='<p class="empty">No leads in this period.</p>';return}let off=0;const arcs=data.map((d,i)=>{const len=d.v/tot*C,s=`<circle r="${R}" cx="70" cy="70" fill="none" stroke="${PAL[i%PAL.length]}" stroke-width="18" stroke-dasharray="${Math.max(0,len-2)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=len;return s}).join("");
el.innerHTML=`<div class="donut"><svg viewBox="0 0 140 140" role="img" aria-label="Leads by interest"><circle r="${R}" cx="70" cy="70" fill="none" class="trk" stroke-width="18"/>${arcs}<text x="70" y="68" class="dn" text-anchor="middle">${tot}</text><text x="70" y="86" class="ax" text-anchor="middle">leads</text></svg><ul class="lg">${data.map((d,i)=>`<li><i style="background:${PAL[i%PAL.length]}"></i>${d.k}<b>${d.v}</b></li>`).join("")}</ul></div>`}
function hbars(el,data,color){const mx=Math.max(...data.map(d=>d.v),1);el.innerHTML=data.length?data.map(d=>`<div class="hb"><span>${d.label||d.k}</span><div class="tr"><i style="width:${d.v/mx*100}%;background:${d.c||color}"></i></div><b>${d.v}</b></div>`).join(""):'<p class="empty">Nothing here yet.</p>'}
const dj=$("#dash-data");if(dj){const D=JSON.parse(dj.textContent),draw=()=>{area($("#c-area"),D.series)};draw();let t;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(draw,150)});
donut($("#c-interest"),D.interest);hbars($("#c-source"),D.source,"#b8924a");hbars($("#c-place"),D.area,"#1c2340");hbars($("#c-funnel"),D.funnel.map(f=>({label:f.label,v:f.v,c:SC[f.key]})))}
/* kanban */
const count=()=>$$(".col").forEach(c=>{$(".n",c).textContent=$$(".lcard",c).length});
function move(card,status){const from=card.closest(".col"),to=$(`.col[data-status="${status}"]`);if(!to||from===to)return;$(".items",to).prepend(card);count();post(card.dataset.url,{status}).then(r=>{if(!r.ok){$(".items",from).prepend(card);count();$(".mv",card).value=from.dataset.status}else $(".mv",card).value=status})}
$$(".lcard").forEach(c=>{c.addEventListener("dragstart",e=>{c.classList.add("drag");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",c.dataset.url)});c.addEventListener("dragend",()=>c.classList.remove("drag"))});
$$(".col").forEach(col=>{col.addEventListener("dragover",e=>{e.preventDefault();col.classList.add("over")});col.addEventListener("dragleave",()=>col.classList.remove("over"));col.addEventListener("drop",e=>{e.preventDefault();col.classList.remove("over");const c=$(".lcard.drag");if(c)move(c,col.dataset.status)})});
$$(".mv").forEach(s=>s.addEventListener("change",()=>move(s.closest(".lcard"),s.value)));
/* switches */
$$("[data-toggle]").forEach(b=>b.addEventListener("click",()=>{b.disabled=true;post(b.dataset.toggle).then(r=>{b.disabled=false;if(r.ok){b.setAttribute("aria-pressed",r.value);if(b.dataset.field==="is_published")b.closest(".prow").classList.toggle("off",!r.value)}else alert(r.error||"Could not update. Please try again.")})}));
$$("[data-autosubmit]").forEach(el=>el.addEventListener("change",()=>el.form.submit()));
$$("[data-confirm]").forEach(f=>f.addEventListener("submit",e=>{if(!confirm(f.dataset.confirm))e.preventDefault()}));
/* property form: live price check, type rule, photo previews */
const inr=(n,rent)=>rent?"₹"+n.toLocaleString("en-IN")+" / month":n>=1e7?"₹"+(+(n/1e7).toFixed(2))+" Cr":n>=1e5?"₹"+(+(n/1e5).toFixed(2))+" Lakh":"₹"+n.toLocaleString("en-IN");
function hint(){const out=$("#price-hint"),P=$("#id_price");if(!out||!P)return;const p=+P.value||0,a=+($("#id_area_sqft").value||0),rent=$("#id_listing_type").value==="rent";if(!p){out.textContent="";return}let t=inr(p,rent),bad=false;if(a){const r=p/a,lo=rent?5:300,hi=rent?5000:1e6;t+=` · ₹${Math.round(r).toLocaleString("en-IN")} per sq.ft${rent?" per month":""}`;bad=r<lo||r>hi;if(bad)t+=" · check price and area"}out.textContent=t;out.classList.toggle("bad",bad)}
["#id_price","#id_area_sqft","#id_listing_type"].forEach(s=>{const e=$(s);if(e){e.addEventListener("input",hint);e.addEventListener("change",hint)}});hint();
const T=$("#id_property_type");if(T){const RES=["Apartment","Villa","Row House","Pol House","Penthouse"],rule=()=>{const b=$("#id_bedrooms"),r=RES.includes(T.value);if(!r){b.value=0;b.readOnly=true}else{b.readOnly=false;if(+b.value<1)b.value=2}};T.addEventListener("change",rule)}
const ph=$("#photos"),dz=$("#dropzone");if(ph&&dz){const show=()=>{$("#previews").innerHTML=[...ph.files].map(f=>`<div class="thumb"><img alt="" src="${URL.createObjectURL(f)}"></div>`).join("")};ph.addEventListener("change",show);
["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("over")}));["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("over")}));dz.addEventListener("drop",e=>{ph.files=e.dataTransfer.files;show()})}
setTimeout(()=>$$(".msg").forEach(m=>{m.style.transition="opacity .6s";m.style.opacity=0;setTimeout(()=>m.remove(),700)}),6000);
})();

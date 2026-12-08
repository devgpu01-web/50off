// Cloudflare Worker: hides the Google Sheet URL, locks CORS, sanitises rows.
// Secrets/vars: SHEET_CSV_URL (secret), ALLOWED_ORIGIN (e.g. https://yourshop.com)
const LEAD=/^[=+\-@\t\r\s]+/;
function parseCSV(t){const rows=[];let r=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
    else if(c==='"')q=true;
    else if(c===','){r.push(f);f='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f='';}
    else f+=c;}
  if(f||r.length){r.push(f);rows.push(r);}return rows;}
const txt=(v,n=500)=>String(v??'').replace(LEAD,'').slice(0,n);
function image(v){try{const u=new URL(String(v).trim());return u.protocol==='https:'?u.href:'';}catch{return '';}}
export default{async fetch(req,env,ctx){
  const origin=req.headers.get('Origin')||'',ok=!!env.ALLOWED_ORIGIN&&origin===env.ALLOWED_ORIGIN;
  const base={'Vary':'Origin','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
  if(req.method==='OPTIONS')return new Response(null,{status:ok?204:403,headers:{...base,...(ok&&{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET','Access-Control-Max-Age':'86400'})}});
  if(req.method!=='GET'||!ok)return new Response('Forbidden',{status:403,headers:base});
  try{
    const res=await fetch(env.SHEET_CSV_URL,{cf:{cacheTtl:60,cacheEverything:true}});
    if(!res.ok)throw new Error('sheet');
    const rows=parseCSV(await res.text()).filter(r=>r.some(c=>c.trim()));
    const head=(rows.shift()||[]).map(s=>s.trim().toLowerCase()),ix=k=>head.indexOf(k);
    const products=[],seen=new Set();
    for(const r of rows.slice(0,200)){
      const get=k=>ix(k)>-1?r[ix(k)]:'';
      const id=String(get('id')).trim().toLowerCase(),price=Number(String(get('price')).replace(/[\u20B9,\s]/g,''));
      const name=txt(get('name'),120);
      if(!/^[a-z0-9-]{1,40}$/.test(id)||seen.has(id)||!name||get('price')===''||!Number.isFinite(price)||price<0)continue;
      seen.add(id);
      products.push({id,name,category:txt(get('category'),40)||'Other',price,description:txt(get('description')),
        image:image(get('image')),inStock:/^(yes|true|1|in stock)$/i.test(String(get('instock')||get('stock')).trim()),
        featured:/^(yes|true|1)$/i.test(String(get('featured')).trim())});
    }
    return new Response(JSON.stringify({products}),{headers:{...base,'Content-Type':'application/json','Access-Control-Allow-Origin':origin,'Cache-Control':'public, max-age=60'}});
  }catch{return new Response(JSON.stringify({error:'unavailable'}),{status:502,headers:{...base,'Content-Type':'application/json','Access-Control-Allow-Origin':origin}});}
}};

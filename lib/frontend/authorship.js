const {destinationSlug,list}=require('./text');
const ids=d=>[...new Set([d?.author,...(Array.isArray(d?.coAuthors)?d.coAuthors:[])].filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim()))];
const lookup=(slug,authors)=>Array.isArray(authors)?authors.find(a=>a.slug===slug):authors?.[slug];
const resolve=(d,authors)=>ids(d).map(slug=>({...lookup(slug,authors),slug,name:lookup(slug,authors)?.name||slug,registered:!!lookup(slug,authors)}));
const by=(posts,slug)=>(posts||[]).filter(p=>ids(p.data).includes(slug));
const published=(posts,authors)=>[...new Set((posts||[]).filter(p=>!p.data.draft).flatMap(p=>ids(p.data)))].map(slug=>({slug,name:lookup(slug,authors)?.name||slug,count:by(posts,slug).filter(p=>!p.data.draft).length,registered:!!lookup(slug,authors)})).filter(a=>a.registered).sort((a,b)=>a.name.localeCompare(b.name));
const more=(posts,url,slug,n=3)=>by(posts,slug).filter(p=>p.url!==url&&!p.data.draft).sort((a,b)=>b.date-a.date).slice(0,n);
function km(value){
 if(typeof value==='number')return Number.isFinite(value)&&value>=0?value:null;
 const m=String(value||'').trim().match(/^([\d,]+(?:\.\d+)?)\s*(km|kilometres?|kilometers?|mi|miles?)?$/i);
 if(!m)return null;const n=Number(m[1].replace(/,/g,''));return Number.isFinite(n)?n*(/^(mi|mile)/i.test(m[2]||'')?1.609344:1):null;
}
function stats(posts){
 const places=new Set();let total=0,routes=0;
 for(const p of (posts||[]).filter(p=>!p.data.draft)){
  for(const dest of list(p.data.destination)) {const key=destinationSlug(dest);if(key)places.add(key);}
  const seen=new Set();
  for(const r of p.data.routeGallery||[]){
   const n=km(r.distance);if(n===null)continue;
   const key=String(r.mapUrl||r.src||r.title||'')+'|'+n;
   if(seen.has(key))continue;seen.add(key);total+=n;routes++;
  }
 }
 return {places:places.size,kilometres:Math.round(total),routes,stories:(posts||[]).filter(p=>!p.data.draft).length};
}
module.exports={ids,lookup,resolve,by,published,more,km,stats};

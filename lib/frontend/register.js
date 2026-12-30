const text=require('./text'), groups=require('./collections'), images=require('./images');
const site=require('../../src/_data/site');
const {hideDrafts}=require('./environment');
const authorship=require('./authorship');
const absolute=(site,url)=>url ? new URL(url,site.url).href : undefined;
function schema(d,s){
 const url=absolute(s,d.url), people=(d.writers||[]).map(a=>({'@type':'Person',name:a.name,...(a.registered?{url:absolute(s,'/authors/'+a.slug+'/')}:{} )})), person=people[0]||{'@type':'Person',name:d.writer?.name||d.author}, context='https://schema.org';
 const graph=[{'@type':['Article','BlogPosting'],headline:d.title,description:d.description,image:absolute(s,d.featuredImage),author:people.length>1?people:person,publisher:{'@type':'Organization',name:s.title,logo:{'@type':'ImageObject',url:absolute(s,'/assets/images/logo.png')}},datePublished:d.date,dateModified:d.lastModified||d.date,mainEntityOfPage:{'@type':'WebPage','@id':url},keywords:[...text.list(d.categories),...text.topics(d.tags)]}];
 const itemList=(name,items)=>({'@type':'ItemList',name,itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,item}))});
 if(d.destination&&d.coordinates&&Number.isFinite(+d.coordinates.latitude)&&Number.isFinite(+d.coordinates.longitude)) graph.push({'@type':'TouristDestination',name:d.destination,description:d.description,url,geo:{'@type':'GeoCoordinates',latitude:+d.coordinates.latitude,longitude:+d.coordinates.longitude}});
 if(d.gallery?.length) graph.push({'@type':'ImageGallery',headline:'Photo Gallery for '+d.title,associatedMedia:d.gallery.map(i=>({'@type':'ImageObject',contentUrl:absolute(s,i.src),description:i.alt,caption:i.caption,creditText:i.credit}))});
 const t=d.tripDetails||{};
 if(t.itinerary?.length) graph.push({'@type':'Trip',name:'Itinerary for '+d.title,itinerary:itemList('Trip itinerary',t.itinerary.map(i=>({'@type':'Place',name:i.location,description:[i.time,i.activity,i.duration,i.notes].filter(Boolean).join(' — ')})))});
 if(d.activities?.length) graph.push(itemList('Activities in '+(d.destination||d.title),text.list(d.activities).map(a=>({'@type':'Thing',name:a}))));
 if(t.seasonal?.bestSeason?.length) graph.push({'@type':'TravelAction',name:'Travel to '+(d.destination||d.title),description:[text.list(t.seasonal.bestSeason).join(', '),t.seasonal.notes].filter(Boolean).join('. ')});
 if(t.difficulty?.overall) graph.push({'@type':'Rating',name:'Trip difficulty',ratingValue:({easy:1,moderate:2,challenging:3,difficult:4})[t.difficulty.overall],bestRating:4,worstRating:1,author:person,description:t.difficulty.notes});
 if(d.routeGallery?.length) graph.push(itemList('Route maps for '+d.title,d.routeGallery.map(i=>({'@type':'Place',name:i.title,description:i.alt,image:absolute(s,i.src),hasMap:i.mapUrl}))));
 if(t.costs) {const items=Object.entries(t.costs).filter(([k,v])=>v&&!['total','notes'].includes(k)).map(([name,value])=>({'@type':'Thing',name,description:String(value)}));if(items.length) graph.push(itemList('Travel expenses for '+d.title,items));}
 return {'@context':context,'@graph':graph};
}
module.exports=function(config){
 config.addPassthroughCopy({'src/assets/css':'assets/css'});
 config.addPassthroughCopy({'src/assets/vendor':'assets/vendor'});
 config.addFilter('mapPoints',list=>(list||[]).filter(g=>g.at&&Number.isFinite(+g.at.latitude)&&Number.isFinite(+g.at.longitude)).map(g=>({name:g.name,url:g.url,lat:+g.at.latitude,lng:+g.at.longitude})));
 config.on('eleventy.before',()=>images.measure());
 for(const [name,fn] of Object.entries(text)) if(name!=='isoDate') config.addFilter(name,fn);
 for(const name of ['nextPost','getRelatedPosts','newest','uniq','chart','onMap','byMonth','visitedBy']) config.addFilter(name,groups[name]);
 config.addFilter('kmFrom',(at,home)=>at?groups.distance(home,at):0);
 config.addFilter('nearest',(places,me,n=3)=>me.at?places.filter(p=>p.at&&p.slug!==me.slug&&p.image).sort((a,b)=>groups.distance(me.at,a.at)-groups.distance(me.at,b.at)).slice(0,n):[]);
 config.addFilter('take',(l,n)=>(l||[]).slice(0,n));config.addFilter('not',(l,others)=>(l||[]).filter(p=>!(others||[]).includes(p)));
 config.addFilter('featured',l=>(l||[]).filter(p=>p.data.featured));config.addFilter('by',authorship.by);
 config.addFilter('authorIds',authorship.ids);
 config.addFilter('postWriters',authorship.resolve);
 config.addFilter('publishedWriters',authorship.published);
 config.addFilter('moreByAuthor',authorship.more);
 config.addFilter('authorStats',authorship.stats);
 config.addFilter('writerNames',(d,a)=>authorship.resolve(d,a).map(w=>w.name).join(' '));
 config.addFilter('excludeUrls',(posts,others)=>{const urls=new Set((others||[]).map(p=>p.url));return (posts||[]).filter(p=>!urls.has(p.url));});
 config.addFilter('values',o=>Object.values(o||{}));config.addFilter('inCategory',(l,c)=>l.filter(g=>g.category===c).sort((a,b)=>(a.order||999)-(b.order||999)));
 for(const name of ['exists','ratio']) config.addFilter(name,images[name]);
 config.addFilter('wh',src=>{const s=images.size(src);return s?'width="'+s.w+'" height="'+s.h+'"':''});
 config.addFilter('rideKm',routes=>(routes||[]).reduce((n,r)=>n+(parseFloat(String(r.distance).replace(/,/g,''))||0),0));
 config.addFilter('json',v=>(JSON.stringify(v) || "null").replace(/</g,'\\u003c'));
 config.addFilter('articleSchema',schema);
 config.addFilter('cut',(s,n)=>String(s).slice(0,n));
 config.addFilter('findAuthor',(slug,authors)=>Array.isArray(authors)?authors.find(a=>a.slug===slug):authors?.[slug]);
 const posts=api=>api.getFilteredByTag('post').filter(p=>!hideDrafts||!p.data.draft);
 for(const [name,make] of Object.entries(groups.GROUPS)) config.addCollection(name,api=>make(posts(api)));
  // Photo helpers for Markdown. Plain Markdown images and <figure> work too: see COMPONENTS.md.
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const at = (f) => (/^(\/|https?:)/.test(f) ? f : "/assets/images/" + f);
  const figure = (f, caption, credit, cls = "") => { const src = at(f), s = images.size(src); return `<figure class="shot ${cls}" style="--r:${images.ratio(src)}"><a href="${src}" data-lightbox="story" data-caption="${esc(caption)}" data-credit="${esc(credit)}"><img src="${src}" alt="${esc(caption)}" loading="lazy"${s ? ` width="${s.w}" height="${s.h}"` : ""}></a>${caption || credit ? `<figcaption>${esc(caption)}${credit ? ` <span class="credit">Photo: ${esc(credit)}</span>` : ""}</figcaption>` : ""}</figure>`; };
  config.addShortcode("photo", (f, caption, credit) => figure(f, caption, credit));
  config.addShortcode("panorama", (f, caption, credit) => figure(f, caption, credit, "pan"));
  config.addPairedShortcode("photos", (inner) => `<div class="shots">${inner.replace(/<\/?p>/g, "").trim()}</div>`);


 config.addGlobalData('preview',false);
 config.addTransform('normalizeImageUrls',function(html){ if(typeof this.page.outputPath!=='string'||!this.page.outputPath.endsWith('.html'))return html;return html.replace(/(\b(?:src|href)=[\"'])(\/assets\/images\/[^\"']+)([\"'])/g,(all,a,url,b)=>a+url.trim()+b); });
};

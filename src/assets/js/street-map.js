import { $, $$ } from './core.js';
let loading;
function leaflet(){
 if(window.L) return Promise.resolve(window.L);
 if(!loading) loading=new Promise((resolve,reject)=>{
  const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/vendor/leaflet/leaflet.css';document.head.append(css);
  const js=document.createElement('script');js.src='/assets/vendor/leaflet/leaflet.js';js.onload=()=>resolve(window.L);js.onerror=()=>{js.remove();css.remove();loading=null;reject(new Error('Map library unavailable'));};document.head.append(js);
 });
 return loading;
}
export const streetMap={select:'[data-street-map]',mount(el,c){
 const button=$('[data-load-map]',el),status=$('[data-map-status]',el),canvas=$('[data-map-canvas]',el);let map=null,gone=false;
 c.end(()=>{gone=true;map?.remove()});
 c.on(button,'click',async()=>{
  button.disabled=true;status.textContent='Loading map…';
  try {
   const L=await leaflet();if(gone)return;
   const points=JSON.parse(el.dataset.points||'[]');if(!points.length)throw new Error('No coordinates available');
   canvas.hidden=false;map=L.map(canvas,{scrollWheelZoom:false}).setView([points[0].lat,points[0].lng],points.length===1?11:7);
   L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(map);
   const markers=points.map(p=>{const popup=document.createElement('a');popup.href=p.url;popup.textContent=p.name;return {p,marker:L.marker([p.lat,p.lng]).addTo(map).bindPopup(popup)}});
   if(points.length>1)map.fitBounds(points.map(p=>[p.lat,p.lng]),{padding:[25,25],maxZoom:11});
   const apply=()=>{const cards=$$('[data-results] [data-item]');if(!cards.length)return;const visible=new Set(cards.filter(x=>!x.hidden).map(x=>x.dataset.destination));for(const {p,marker} of markers){const slug=p.url.split('/').filter(Boolean).at(-1);if(visible.has(slug)){if(!map.hasLayer(marker))marker.addTo(map)}else marker.remove();}};
   const filter=$('[data-filter]');if(filter){c.on(filter,'input',()=>requestAnimationFrame(apply));c.on(filter,'reset',()=>setTimeout(apply));apply();}
   map.invalidateSize();status.textContent='Use the + and − buttons or pinch to zoom; select any marker to open its story.';button.hidden=true;
  } catch(e){if(gone)return;map?.remove();map=null;canvas.hidden=true;status.textContent='The interactive map is unavailable. You can still use the destination links above.';button.disabled=false;}
 });
}};

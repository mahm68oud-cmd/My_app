const C="study-v26";
const A=["./","index.html","manifest.json","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;if(e.request.destination==="video"||e.request.headers.has("range"))return;
  e.respondWith(fetch(e.request).then(res=>{
    const u=new URL(e.request.url);if(res.ok&&!(res.headers.get("content-type")||"").startsWith("video/")&&(u.origin===location.origin||u.hostname==="cdnjs.cloudflare.com"||u.hostname==="cdn.jsdelivr.net"||(u.hostname.endsWith(".supabase.co")&&u.pathname.indexOf("/storage/v1/object/public/")===0))){const cl=res.clone();caches.open(C).then(c=>c.put(e.request,cl))}
    return res;
  }).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==="navigate"?caches.match("index.html"):Response.error()))));
});

self.addEventListener("push",e=>{
  let d={};try{d=e.data.json()}catch(_){d={title:"مادة جديدة",body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"مادة جديدة",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",dir:"rtl",lang:"ar",data:{url:d.url||"./"}}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const u=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if("focus" in c)return c.focus()}return clients.openWindow(u)}));
});

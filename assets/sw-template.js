/* Offline support and the Android "Share to" target.
   - Pages: network first (always fresh), saved copy when offline.
   - Versioned scripts/styles (?v=hash): saved copy first, they never change.
   - Big libraries (face detection, background removal, HEIC): saved the first time a page uses them.
   - Shared files are kept in this browser's cache only until the tool opens them. */
const VERSION='__VERSION__';
const CORE=__CORE__;
const BASE='__BASE__';
const PAGES='vpb-pages-'+VERSION, LIBS='vpb-libs', SHARE='vpb-share';

const CACHE_PREFIX = 'vpb-pages-';

// Install the same offline resources without saturating a visitor's connection.
async function installCore() {
  const cache = await caches.open(PAGES);
  const ordered = [...CORE].sort((a,b) => rank(a)-rank(b));
  function rank(url) { return url === BASE ? 0 : /\.(?:js|css|woff2)(?:\?|$)/.test(url) ? 1 : 2; }
  let next = 0;
  async function worker() {
    while (next < ordered.length) {
      const url = new URL(ordered[next++], self.location.href);
      // The v parameter is a content hash; an exact match is safe to reuse.
      const immutable = url.searchParams.has('v');
      const request = new Request(url.href, {priority: 'low', cache: immutable ? 'force-cache' : 'default'});
      if (immutable) {
        if (await cache.match(request)) continue;
        const previous = await caches.match(request);
        if (previous) { await cache.put(request, previous); continue; }
      }
      await cache.add(request);
    }
  }
  await Promise.all(Array.from({length: Math.min(6, ordered.length)}, worker));
}

async function activateCore() {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== PAGES).map(k => caches.delete(k)));
  // Start the network request while the worker starts, when the browser supports it.
  try { if (self.registration.navigationPreload) await self.registration.navigationPreload.enable(); } catch (_) {}
  await self.clients.claim();
}

async function networkResponse(event) {
  if (event.request.mode === 'navigate') {
    try { const preloaded = await event.preloadResponse; if (preloaded) return preloaded; } catch (_) {}
  }
  return fetch(event.request);
}

self.addEventListener('install', e => e.waitUntil(installCore().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(activateCore()));

async function shareTarget(req){
  try{
    const form=await req.formData(),files=form.getAll('files').filter(f=>f&&f.size);
    // a text message shared from WhatsApp / SMS goes to the scam checker (kept in the #hash, never sent to a server)
    const text=['title','text','url'].map(k=>String(form.get(k)||'').trim()).filter(Boolean).join('\n');
    if(!files.length&&text)return Response.redirect(BASE+'scam-message-checker/#t='+encodeURIComponent(text.slice(0,4000)),303);
    await caches.delete(SHARE);
    const c=await caches.open(SHARE);
    await Promise.all(files.map((f,i)=>c.put(new Request(BASE+'__shared/'+i),new Response(f,{headers:{'content-type':f.type||'application/octet-stream','x-name':encodeURIComponent(f.name||('shared-'+(i+1)))}}))));
    return Response.redirect(BASE+'share/?from=share&n='+files.length,303);
  }catch(err){
    return Response.redirect(BASE+'share/?from=share&n=0',303);
  }
}

function timeout(ms){return new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms));}

async function page(event){
  const req=event.request;
  const c=await caches.open(PAGES);
  try{
    const res=await Promise.race([networkResponse(event),timeout(6000)]);
    if(res.ok){const u=new URL(req.url);u.search='';c.put(u.href,res.clone());}
    return res;
  }catch(err){
    return (await c.match(req,{ignoreSearch:true}))||(await c.match(BASE))||Response.error();
  }
}

async function cacheFirst(req,name,opaqueOK){
  const hit=await caches.match(req);
  if(hit)return hit;
  const res=await fetch(req);
  if(res.ok||(opaqueOK&&res.type==='opaque')){const c=await caches.open(name);c.put(req,res.clone());}
  return res;
}

async function staleWhileRevalidate(req){
  const c=await caches.open(PAGES),hit=await c.match(req);
  const net=fetch(req).then(res=>{if(res.ok)c.put(req,res.clone());return res;}).catch(()=>hit);
  return hit||net;
}

self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method==='POST'&&url.origin===location.origin&&url.pathname===BASE+'share/'){e.respondWith(shareTarget(req));return;}
  if(req.method!=='GET')return;
  if(url.origin===location.origin){
    if(req.mode==='navigate'||(req.headers.get('accept')||'').includes('text/html')){e.respondWith(page(e));return;}
    if(/^\/(fd|seg|vendor)\//.test(url.pathname.slice(BASE.length-1))){e.respondWith(cacheFirst(req,LIBS));return;}
    if(url.searchParams.has('v')){e.respondWith(cacheFirst(req,PAGES));return;}
    e.respondWith(staleWhileRevalidate(req));return;
  }
  // fonts: keep a copy so the offline app looks the same (the font server never sees your files)
  if(url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com'){e.respondWith(cacheFirst(req,LIBS,true));return;}
});

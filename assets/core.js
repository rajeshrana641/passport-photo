/* Shared helpers for every page: events, downloads, sharing, settings, image loading,
   exact-size encoding, ZIP, install prompt and the offline service worker.
   Everything runs in the browser. Nothing here sends a file anywhere. */
(function(){
'use strict';
const V=window.VPB={};
const $=V.$=id=>document.getElementById(id);
V.KB=1000; // 1 KB = 1000 bytes: a file under N×1000 bytes passes portals that count either way

// ---- usage events (counted anonymously, never a file or its name) ----
V.track=function(name){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'event-'+name,title:name,event:true});}catch(e){}};
// ---- Payments (settings come from build.py as window.VPB_PAY; OFF until the owner switches them on) ----
// Visitors in India (device time zone) never pay. Exam / job form photos are always free.
// Plans: single = one document type (30 days) · family = one document type, family sheet (30 days) ·
// year = every photo document (365 days) · visafile = the print-ready Visa File PDF for one visa (90 days).
// Paid records live only on this device: localStorage 'vpb-paid' = {key:{t,plan}}; '*' = year plan.
V.pay=(function(){
  const C=window.VPB_PAY||{mode:'off'};
  let INDIA=false;try{INDIA=/Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||'');}catch(e){}
  const get=()=>{try{return JSON.parse(localStorage.getItem('vpb-paid')||'{}');}catch(e){return {};}};
  const days=pl=>((C.days||{})[pl])||30;
  const valid=r=>!!r&&typeof r==='object'&&Date.now()-r.t<days(r.plan)*864e5;
  function has(key,plans){
    const s=get(),keys=/^visa:/.test(key)?[key]:[key,'*'];
    return keys.some(k=>valid(s[k])&&(!plans||plans.includes(s[k].plan)));
  }
  const live=()=>C.mode==='live';
  const needs=key=>live()&&!INDIA&&!has(key);
  const price=pl=>((C.price||{})[pl])||'';
  const ready=pl=>live()&&!!((C.link||{})[pl]);
  function checkout(plan,key){
    const link=(C.link||{})[plan];if(!link)return false;
    try{localStorage.setItem('vpb-pay-pending',JSON.stringify({plan,key,t:Date.now()}));}catch(e){}
    const u=new URL(link);u.searchParams.set('quantity','1');
    if(!u.searchParams.has('redirect_url'))u.searchParams.set('redirect_url',new URL('paid/',document.baseURI).href);
    V.track('pay-checkout-'+plan);window.open(u.href,'_blank','noopener');return true;
  }
  function onPaid(fn){window.addEventListener('storage',e=>{if(e.key==='vpb-paid')fn();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)fn();});}
  return {C,INDIA,live,has,needs,price,ready,checkout,onPaid,days,guarantee:!!C.guarantee};
})();

// ---- face quality, measured on the original photo (used by the photo maker and the photo checker) ----
// det = one MediaPipe face detection (normalised box + 6 keypoints: eyes, nose, mouth, ears).
// Returns sharpness (variance of the Laplacian on the face, scaled to a 160 px face), how far the head
// is turned left/right (yaw: nose offset from the middle of the eyes, in eye distances), face height
// in source pixels, and the share of blown-out (glare) pixels on the face.
V.faceQuality=function(src,det){
  try{
    const W=src.width,H=src.height,b=det.boundingBox,L=det.landmarks||[];
    const fw=b.width*W,fh=b.height*H,x0=Math.max(0,Math.round((b.xCenter-b.width*0.35)*W)),y0=Math.max(0,Math.round((b.yCenter-b.height*0.35)*H));
    const cw=Math.min(W-x0,Math.round(fw*0.7)),ch=Math.min(H-y0,Math.round(fh*0.7));
    if(cw<16||ch<16)return null;
    const S=160,sc=Math.min(1,S/ch),w=Math.max(8,Math.round(cw*sc)),h=Math.max(8,Math.round(ch*sc));
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(src,x0,y0,cw,ch,0,0,w,h);const d=g.getImageData(0,0,w,h).data,Y=new Float32Array(w*h);
    let hot=0;for(let i=0;i<w*h;i++){const v=0.299*d[4*i]+0.587*d[4*i+1]+0.114*d[4*i+2];Y[i]=v;if(v>=250)hot++;}
    let s=0,s2=0,n=0;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,l=4*Y[i]-Y[i-1]-Y[i+1]-Y[i-w]-Y[i+w];s+=l;s2+=l*l;n++;}
    const m=s/n,sharp=s2/n-m*m;
    let yaw=null;
    if(L[0]&&L[1]&&L[2]){const ex=(L[0].x+L[1].x)/2,ed=Math.abs(L[1].x-L[0].x);if(ed>0)yaw=(L[2].x-ex)/ed;}
    return {sharp,yaw,facePx:Math.round(fh),glare:hot/(w*h),upscaled:ch<S};
  }catch(e){return null}
};
// thresholds for the checks above (tested on sharp and blurred portraits)
V.FQ={blurBad:8,blurWarn:15,yawWarn:0.13,glareWarn:0.06};

// ---- settings remembered on this device (never images) ----
V.settings={
  get(key,def){try{const v=JSON.parse(localStorage.getItem('vpb.'+key));return v&&typeof v==='object'?Object.assign({},def,v):Object.assign({},def);}catch(e){return Object.assign({},def);}},
  set(key,val){try{localStorage.setItem('vpb.'+key,JSON.stringify(val));}catch(e){}}
};

// ---- big one-time downloads (AI models) ----
// On mobile data, data saver or a phone with unknown connection, ask before a large first download.
// Skipped when the files are already cached (service worker) or were downloaded before on this device.
V.bigDownload=async function(key,mb,what,urls,before){
  if(V.settings.get('dl',{})[key])return true;
  try{if('caches' in window){let all=true;for(const u of urls){if(!(await caches.match(new URL(u,document.baseURI).href))){all=false;break;}}if(all)return true;}}catch(e){}
  const c=navigator.connection||{};
  const metered=c.saveData||c.type==='cellular'||/2g|3g/.test(c.effectiveType||'')||
    (!c.type&&window.matchMedia&&matchMedia('(pointer:coarse)').matches);
  if(!metered)return true;
  return new Promise(ok=>{
    const box=document.createElement('div');box.className='bigdl';box.setAttribute('role','alert');
    box.innerHTML=`<p><b>📶 One-time download: about ${mb} MB</b><br>The ${what} runs on your own device, so it needs to download once. On mobile data, Wi-Fi is better. After this it works offline and nothing is uploaded.</p>
<div class="acts"><button type="button" class="btn pri">Download now (${mb} MB)</button><button type="button" class="btn sec">Later, on Wi-Fi</button></div>`;
    const [yes,no]=box.querySelectorAll('button');
    const end=v=>{box.remove();V.track('bigdl-'+key+(v?'-yes':'-later'));ok(v);};
    yes.onclick=()=>end(true);no.onclick=()=>end(false);
    before.parentNode.insertBefore(box,before);yes.focus();
  });
};
V.bigDone=function(key){const d=V.settings.get('dl',{});d[key]=1;V.settings.set('dl',d);};

// ---- sizes ----
V.fmt=function(bytes){return bytes<1e6?(bytes/1000).toFixed(bytes<1e4?1:0)+' KB':(bytes/1e6).toFixed(2)+' MB';};

// ---- downloads ----
let dl=null;
try{window.claude&&window.claude.use&&window.claude.use('downloads').then(d=>{dl=d}).catch(()=>{})}catch(e){}
V.save=async function(name,blob){
  if(dl){try{await dl.save({filename:name,data:blob});}catch(e){}return;}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),60000);
};
// ---- application pack: files made for one application, kept on this device (IndexedDB), never uploaded ----
// Pack mode: a tool opened from /application-pack/ with ?pack=<id>&item=<id>&lab=<label> adds its result
// to the pack instead of downloading it, then returns to the pack page.
{
  const q=new URLSearchParams(location.search),pk=q.get('pack'),it=q.get('item');
  V.pack=(pk&&it&&/^[a-z0-9-]{1,40}$/.test(pk)&&/^[a-z0-9-]{1,40}$/.test(it))?{pack:pk,item:it,label:(q.get('lab')||'this file').slice(0,80)}:null;
}
function idb(){return new Promise((ok,no)=>{try{const r=indexedDB.open('vpb-pack',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);}catch(e){no(e);}});}
async function tx(mode,fn){const db=await idb();return new Promise((ok,no)=>{const t=db.transaction('files',mode),st=t.objectStore('files');let out;const r=fn(st);if(r)r.onsuccess=()=>{out=r.result;};t.oncomplete=()=>{db.close();ok(out);};t.onerror=()=>{db.close();no(t.error);};});}
V.packStore={
  put:(pack,item,rec)=>tx('readwrite',st=>st.put(Object.assign({pack,item,time:Date.now()},rec),pack+':'+item)),
  get:(pack,item)=>tx('readonly',st=>st.get(pack+':'+item)),
  all:async pack=>{const db=await idb();return new Promise((ok,no)=>{const t=db.transaction('files','readonly'),r=t.objectStore('files').openCursor(),out=[];
    r.onsuccess=()=>{const c=r.result;if(!c){db.close();ok(out);return;}if(!pack||c.value.pack===pack)out.push(c.value);c.continue();};r.onerror=()=>{db.close();no(r.error);};});},
  del:(pack,item)=>tx('readwrite',st=>st.delete(pack+':'+item))
};
// called by a tool's download button in pack mode; returns true when the file went into the pack
V.packPut=async function(blob,name){
  if(!V.pack)return false;
  try{await V.packStore.put(V.pack.pack,V.pack.item,{blob,name,type:blob.type,size:blob.size});}
  catch(e){alert('Could not save into your pack on this browser (private mode?). The file will download instead.');return false;}
  V.track('pack-add-'+V.pack.pack+'-'+V.pack.item);
  location.href='application-pack/?p='+encodeURIComponent(V.pack.pack)+'#added-'+encodeURIComponent(V.pack.item);
  return true;
};
// banner at the top of a tool opened from a pack
if(V.pack){
  const show=()=>{
    const m=document.querySelector('main')||document.body,b=document.createElement('div');b.className='packbar';b.setAttribute('role','status');
    b.innerHTML='<span>📦 Making <b></b> for your application pack. When it looks right, tap <b>Add to my pack</b>.</span> <a href="application-pack/?p='+encodeURIComponent(V.pack.pack)+'">← Back to my pack</a>';
    b.querySelector('b').textContent=V.pack.label;m.prepend(b);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show();
}
// ---- native share sheet (WhatsApp, Mail, Drive…) where the browser supports sharing files ----
V.canShare=function(files){try{return !!(navigator.canShare&&navigator.canShare({files}));}catch(e){return false;}};
V.share=async function(files,tool){
  try{await navigator.share({files});V.track('share-'+tool);V.done(tool);return true;}
  catch(e){return false;}
};

// ---- image loading ----
// Phones make 12–48 megapixel photos; iOS refuses canvases over ~16 MP, so decode to at most MAXPX.
const MAXPX=16e6*0.75, MAXSIDE=6000;
let heicLib=null;
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
function decodeUrl(url){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url;});}
V.isHeic=f=>/\.(heic|heif)$/i.test(f.name||'')||/image\/hei[cf]/i.test(f.type||'');
// returns {canvas,w,h,name,size,type} – a canvas at a safe size, white behind transparency is NOT applied here
V.loadImage=async function(file,maxSide){
  let url=URL.createObjectURL(file),im;
  try{im=await decodeUrl(url);}
  catch(e){
    URL.revokeObjectURL(url);
    if(!V.isHeic(file))throw new Error('This file is not an image the browser can open.');
    // Safari opens HEIC itself; other browsers need a converter (1.3 MB, loaded only now, from this site)
    if(!heicLib){await loadScript('vendor/heic2any.min.js');heicLib=window.heic2any;}
    let out=await heicLib({blob:file,toType:'image/jpeg',quality:0.95});if(Array.isArray(out))out=out[0];
    url=URL.createObjectURL(out);im=await decodeUrl(url);
  }
  let w=im.naturalWidth,h=im.naturalHeight,r=Math.min(1,Math.sqrt(MAXPX/(w*h)),(maxSide||MAXSIDE)/Math.max(w,h));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*r));c.height=Math.max(1,Math.round(h*r));
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);
  URL.revokeObjectURL(url);
  return {canvas:c,w,h,name:file.name||'image',size:file.size,type:file.type};
};

// ---- canvas helpers ----
V.canvas=function(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;};
// resize in halving steps so small outputs stay sharp
V.scaled=function(src,w,h,bg){
  w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));
  let cur=src;
  while(cur.width/2>=w*1.5&&cur.height/2>=h*1.5){const t=V.canvas(cur.width/2,cur.height/2),g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cur,0,0,t.width,t.height);cur=t;}
  const c=V.canvas(w,h),g=c.getContext('2d');
  if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h);}
  g.imageSmoothingQuality='high';g.drawImage(cur,0,0,w,h);return c;
};
const toBlob=(c,type,q)=>new Promise(r=>c.toBlob(r,type,q));
V.toBlob=toBlob;
// Some browsers cannot write WebP and silently return PNG instead.
let webpOK=null;
V.webpSupported=async function(){if(webpOK===null){const b=await toBlob(V.canvas(2,2),'image/webp',0.8);webpOK=!!b&&b.type==='image/webp';}return webpOK;};

/* Encode a canvas to JPEG/WebP that is at most maxBytes (and if possible at least minBytes).
   1. try the best quality; 2. binary-search quality; 3. if even low quality is too big, shrink the
   pixels and repeat. Every result is checked by its real byte count.
   opts: {type, maxBytes, minBytes, maxW, maxH, quality, fixedSize}
   returns {blob, w, h, q, ok, under} */
V.encode=async function(src,opts){
  const type=opts.type||'image/jpeg',maxB=opts.maxBytes||0,minB=opts.minBytes||0,top=opts.quality||0.92;
  let w=src.width,h=src.height;
  if(opts.maxW||opts.maxH){const r=Math.min(1,(opts.maxW||1e9)/w,(opts.maxH||1e9)/h);w=Math.max(1,Math.round(w*r));h=Math.max(1,Math.round(h*r));}
  const flat=type==='image/jpeg'?'#ffffff':null; // JPEG has no transparency: put white behind it
  let cv=(w===src.width&&h===src.height&&!flat)?src:V.scaled(src,w,h,flat);
  const enc=q=>toBlob(cv,type,q);
  let b=await enc(top);
  if(!maxB||b.size<=maxB){
    let padded=false;
    if(minB&&b.size<minB){for(const q of [0.97,1]){const t=await enc(q);if(t.size<=(maxB||1e12)){b=t;if(t.size>=minB)break;}}}
    if(minB&&b.size<minB&&opts.pad&&type==='image/jpeg'){b=await V.padJpeg(b,maxB?Math.min(maxB,minB+Math.max(256,(maxB-minB)/2)):minB+256);padded=true;}
    return {blob:b,w,h,q:top,ok:!minB||b.size>=minB,under:minB&&b.size<minB,padded};
  }
  let best=null;
  for(let round=0;round<8;round++){
    const floor=opts.fixedSize?0.05:(Math.max(w,h)<400?0.2:0.45);
    let lo=floor,hi=top,hit=null;
    const lowB=await enc(floor);
    if(lowB.size<=maxB){
      hit={b:lowB,q:floor};
      for(let i=0;i<7;i++){const m=(lo+hi)/2,t=await enc(m);if(t.size<=maxB){hit={b:t,q:m};lo=m;}else hi=m;}
      best={blob:hit.b,w,h,q:hit.q};
      // good enough: quality not crushed, or we cannot change the pixel size
      if(hit.q>=0.6||opts.fixedSize||round>=6)break;
      // quality is low: try slightly fewer pixels at better quality and keep it if it still fits
      const r=0.85,nw=Math.round(w*r),nh=Math.round(h*r);
      const c2=V.scaled(src,nw,nh,flat),t=await toBlob(c2,type,0.6);
      if(t.size<=maxB){w=nw;h=nh;cv=c2;continue;}
      break;
    }
    if(opts.fixedSize){best={blob:lowB,w,h,q:floor};break;}
    // too big even at low quality: shrink pixels by the size ratio, then search again
    const r=Math.max(0.3,Math.min(0.9,Math.sqrt(maxB/lowB.size)*0.95));
    w=Math.max(16,Math.round(w*r));h=Math.max(16,Math.round(h*r));
    cv=V.scaled(src,w,h,flat);
    if(w<=16||h<=16){const t=await enc(0.05);best={blob:t,w,h,q:0.05};break;}
  }
  if(!best){const t=await enc(0.05);best={blob:t,w,h,q:0.05};}
  best.ok=best.blob.size<=maxB&&(!minB||best.blob.size>=minB);best.under=minB&&best.blob.size<minB;
  return best;
};

// ---- paper detection: brightness of each pixel relative to the local paper colour ----
// L = luminance per pixel. Returns ratio per pixel: ~1 on paper, lower on ink, shadows evened out.
V.luma=function(c){
  const d=c.getContext('2d').getImageData(0,0,c.width,c.height),a=d.data,n=c.width*c.height,L=new Float32Array(n);
  for(let i=0,j=0;i<n;i++,j+=4)L[i]=0.299*a[j]+0.587*a[j+1]+0.114*a[j+2];
  return {L,d};
};
V.paperRatio=function(L,w,h){
  const B=Math.max(8,Math.round(Math.max(w,h)/28)),gw=Math.ceil(w/B),gh=Math.ceil(h/B),grid=new Float32Array(gw*gh),st=Math.max(1,B>>3),all=[];
  for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
    const s=[];
    for(let y=gy*B;y<Math.min(h,(gy+1)*B);y+=st)for(let x=gx*B;x<Math.min(w,(gx+1)*B);x+=st)s.push(L[y*w+x]);
    s.sort((p,q)=>p-q);const v=s[Math.floor(s.length*0.9)]||255;grid[gy*gw+gx]=v;all.push(v);
  }
  all.sort((p,q)=>p-q);const paper=all[Math.floor(all.length*0.9)]||255;
  for(let i=0;i<grid.length;i++)grid[i]=Math.max(grid[i],paper*0.6,1);
  const R=new Float32Array(w*h);
  for(let y=0;y<h;y++){
    const fy=Math.min(gh-1,Math.max(0,(y+0.5)/B-0.5)),y0=Math.floor(fy),y1=Math.min(gh-1,y0+1),ty=fy-y0;
    for(let x=0;x<w;x++){
      const fx=Math.min(gw-1,Math.max(0,(x+0.5)/B-0.5)),x0=Math.floor(fx),x1=Math.min(gw-1,x0+1),tx=fx-x0;
      const bg=(grid[y0*gw+x0]*(1-tx)+grid[y0*gw+x1]*tx)*(1-ty)+(grid[y1*gw+x0]*(1-tx)+grid[y1*gw+x1]*tx)*ty;
      R[y*w+x]=L[y*w+x]/bg;
    }
  }
  return R;
};

// Some forms demand a minimum file size that a small, simple JPG cannot reach even at full
// quality. Add comment blocks (ignored by every viewer) after the start marker; the picture is unchanged.
V.padJpeg=async function(blob,target){
  const u=new Uint8Array(await blob.arrayBuffer());
  let need=Math.max(0,Math.floor(target)-u.length);
  if(!need||u[0]!==0xFF||u[1]!==0xD8)return blob;
  const parts=[u.subarray(0,2)];
  while(need>0){
    const len=Math.max(3,Math.min(65535,need-2)),seg=new Uint8Array(len+2);
    seg[0]=0xFF;seg[1]=0xFE;seg[2]=len>>8;seg[3]=len&255;seg.fill(0x20,4);
    parts.push(seg);need-=len+2;
  }
  parts.push(u.subarray(2));
  return new Blob(parts,{type:'image/jpeg'});
};

// ---- signature cut-out: paper → transparent, ink → solid colour; cropped to the signature with a small margin
V.INK={black:[22,22,30],blue:[20,45,150]};
V.extractInk=function(c,th,ink){
  const w=c.width,h=c.height,{L,d}=V.luma(c),R=V.paperRatio(L,w,h),a=d.data;
  const hi=0.70+th*0.025,lo=hi-0.3;
  let x0=w,y0=h,x1=-1,y1=-1;
  const A=new Uint8ClampedArray(w*h);
  for(let i=0;i<w*h;i++){
    let t=(hi-R[i])/(hi-lo);t=t<0.08?0:t>1?1:t;A[i]=t*255;
    if(t>0.35){const x=i%w,y=(i/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  }
  if(x1<0)return null;
  const pad=Math.round(Math.max(x1-x0,y1-y0)*0.04)+4;
  x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w-1,x1+pad);y1=Math.min(h-1,y1+pad);
  const cw=x1-x0+1,ch=y1-y0+1,o=V.canvas(cw,ch),og=o.getContext('2d'),od=og.createImageData(cw,ch),b=od.data;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
    const i=(y+y0)*w+(x+x0),j=(y*cw+x)*4;
    if(ink){b[j]=ink[0];b[j+1]=ink[1];b[j+2]=ink[2];}
    else{const k=i*4,f=0.75;b[j]=a[k]*f;b[j+1]=a[k+1]*f;b[j+2]=a[k+2]*f;}
    b[j+3]=A[i];
  }
  og.putImageData(od,0,0);return o;
};

// ---- ZIP (stored, no compression: JPEG/PDF do not shrink further) ----
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
V.zip=async function(files){
  const parts=[],central=[],enc=new TextEncoder();let off=0;
  const d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
  const used=new Set();
  for(const f of files){
    let name=f.name,i=1;while(used.has(name)){name=f.name.replace(/(\.[^.]*)?$/,m=>'-'+(++i)+m);}used.add(name);
    const data=new Uint8Array(await f.blob.arrayBuffer()),nm=enc.encode(name),crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);
    h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
    h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
    parts.push(h,nm,data);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);
    c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);
    c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
    central.push(c,nm);
    off+=30+nm.length+data.length;
  }
  const csize=central.reduce((s,p)=>s+p.byteLength,0),e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,csize,true);e.setUint32(16,off,true);
  return new Blob([...parts,...central,e],{type:'application/zip'});
};

// ---- file input helpers: picker, drag & drop, paste ----
V.onFiles=function(opts){
  const {input,drop,accept,handler}=opts;
  const take=list=>{const fs=[...list].filter(f=>!accept||accept(f));if(fs.length)handler(fs);};
  if(input)input.addEventListener('change',()=>{take(input.files);input.value='';});
  if(drop){
    ['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over');}));
    ['dragleave','drop'].forEach(t=>drop.addEventListener(t,()=>drop.classList.remove('over')));
    drop.addEventListener('drop',e=>{e.preventDefault();if(e.dataTransfer)take(e.dataTransfer.files);});
  }
  document.addEventListener('paste',e=>{
    const fs=[...(e.clipboardData&&e.clipboardData.files||[])];
    if(fs.length){e.preventDefault();take(fs.map((f,i)=>f.name&&f.name!=='image.png'?f:new File([f],`pasted-${Date.now()}-${i+1}.${(f.type.split('/')[1]||'png').replace('jpeg','jpg')}`,{type:f.type})));}
  });
};
V.isImage=f=>/^image\//.test(f.type)||V.isHeic(f)||/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name||'');
V.base=name=>(name||'image').replace(/\.[^.]+$/,'').replace(/[^\w\-. ]+/g,'_').slice(0,80)||'image';

// ---- files shared from another app (Android share sheet → service worker → here) ----
V.takeShared=async function(){
  if(!/[?&]from=share\b/.test(location.search)||!('caches' in window))return [];
  try{
    const c=await caches.open('vpb-share'),keys=await c.keys(),out=[];
    for(const k of keys){const r=await c.match(k),b=await r.blob();out.push(new File([b],decodeURIComponent(r.headers.get('x-name')||'shared'),{type:b.type}));}
    return out;
  }catch(e){return [];}
};
V.clearShared=async function(){try{if('caches' in window)await caches.delete('vpb-share');}catch(e){}};

// ---- use counter (stays on this device) + install prompt ----
let deferred=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;});
window.addEventListener('appinstalled',()=>{V.track('pwa-installed');hideBar();});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function hideBar(){const b=$('vpb-install');if(b)b.remove();}
function showBar(){
  if($('vpb-install')||standalone())return;
  const s=V.settings.get('app',{});if(s.noInstall)return;
  if(!deferred&&!ios)return;
  const b=document.createElement('div');b.id='vpb-install';b.className='installbar';b.setAttribute('role','dialog');b.setAttribute('aria-label','Install the app');
  b.innerHTML=deferred
    ?'<span><b>Add VisaPhotoBooth to your home screen.</b> Opens like an app and works offline. Files still never leave your device.</span><button class="btn pri" id="vpb-inst">Install</button><button class="x" id="vpb-x" aria-label="Close">×</button>'
    :'<span><b>Keep it handy:</b> tap <b>Share</b> <span aria-hidden="true">⬆︎</span> then <b>Add to Home Screen</b>. Works offline, files never leave your device.</span><button class="x" id="vpb-x" aria-label="Close">×</button>';
  document.body.appendChild(b);
  if(deferred)$('vpb-inst').onclick=async()=>{V.track('pwa-install-click');deferred.prompt();try{await deferred.userChoice;}catch(e){}deferred=null;hideBar();};
  $('vpb-x').onclick=()=>{V.settings.set('app',Object.assign(V.settings.get('app',{}),{noInstall:1}));V.track('pwa-install-dismiss');hideBar();};
}
// ---- after the first finished file: offer to send the tool to a friend (once per device) ----
function showInvite(){
  if($('vpb-install')||$('vpb-invite'))return;
  const s=V.settings.get('app',{});if(s.invited)return;
  V.settings.set('app',Object.assign(s,{invited:1}));
  const url=location.origin+location.pathname;
  const msg='Free tool I just used – correct photo size and KB, PDFs too. Files never leave your phone: '+url;
  const b=document.createElement('div');b.id='vpb-invite';b.className='installbar';b.setAttribute('role','dialog');b.setAttribute('aria-label','Share this tool');
  b.innerHTML='<span><b>Know someone applying too?</b> Send them this free tool.</span>'+
    '<a class="btn pri" id="vpb-wa" href="https://wa.me/?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">WhatsApp</a>'+
    (navigator.share?'<button class="btn sec" id="vpb-sh">Share…</button>':'')+
    '<button class="x" id="vpb-ix" aria-label="Close">×</button>';
  document.body.appendChild(b);
  V.track('invite-shown');
  const close=()=>{const e=$('vpb-invite');if(e)e.remove();};
  $('vpb-wa').onclick=()=>{V.track('invite-whatsapp');setTimeout(close,300);};
  if($('vpb-sh'))$('vpb-sh').onclick=async()=>{try{await navigator.share({title:'VisaPhotoBooth',text:msg.replace(': '+url,''),url});V.track('invite-share');}catch(e){}close();};
  $('vpb-ix').onclick=()=>{V.track('invite-dismiss');close();};
}
// ---- "Your next steps" card under the tool, shown once something has been downloaded ----
function showNext(){
  const n=$('vpb-next');if(!n||!n.classList.contains('hide'))return;
  n.classList.remove('hide');V.track('next-shown');
}
// ---- tools this visitor used recently (kept on this device only) → "Pick up where you left off" ----
function remember(){
  const path=location.pathname.replace(/^\/+/,''),h=document.querySelector('h1');
  if(!h||/^share\//.test(path))return;
  const name=(document.title.split(' – ')[0]||h.textContent).trim().slice(0,60);
  const r=V.settings.get('recent',{list:[]}),list=(r.list||[]).filter(x=>x.p!==path);
  list.unshift({p:path,n:name});V.settings.set('recent',{list:list.slice(0,4)});
}
// ---- shop-like use (owner asked 17 Dec 2026): counts files made per day ON THIS DEVICE only, to learn how many
// visitors make photos/forms for customers (cyber cafés, studios) before any business plan is built.
// Sends at most one anonymous event per threshold per day; nothing about the files is stored or sent.
function shopCount(){
  const d=new Date(),day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
  const s=V.settings.get('shop',{day:'',n:0,sent:[],busy:[]});
  if(s.day!==day){s.day=day;s.n=0;s.sent=[];}
  s.n++;
  [10,25].forEach(t=>{if(s.n>=t&&!s.sent.includes(t)){s.sent.push(t);V.track('shop-'+t+'-files-a-day');}});
  if(s.n===10&&!s.busy.includes(day)){s.busy=s.busy.concat(day).slice(-30);if(s.busy.length===3)V.track('shop-3-busy-days');}
  V.settings.set('shop',s);
}
V.done=function(tool){
  try{shopCount();}catch(e){}
  const s=V.settings.get('app',{uses:0}),now=Date.now();
  if(s.last&&now-s.last>6*864e5)V.track('return-after-week');
  s.uses=(s.uses||0)+1;
  if(s.uses===2)V.track('repeat-user');
  if(standalone())V.track('use-in-app-'+tool);
  s.last=now;V.settings.set('app',s);
  remember();showNext();
  if(s.uses===1)setTimeout(showInvite,1200);
  else if(s.uses>=2)setTimeout(showBar,800);
};

// ---- offline support ----
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});
}
})();

// ---- top menu: one dropdown open at a time; close on outside tap or Escape ----
(function(){
  const dds=[...document.querySelectorAll('.topnav .dd')];if(!dds.length)return;
  dds.forEach(d=>d.addEventListener('toggle',()=>{if(d.open){dds.forEach(o=>{if(o!==d)o.open=false;});window.VPB.track("nav-open-"+d.dataset.nav);}}));
  document.addEventListener('click',e=>{if(!e.target.closest('.topnav .dd'))dds.forEach(d=>d.open=false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dds.forEach(d=>d.open=false);});
  document.querySelectorAll('.topnav .mm a').forEach(a=>a.addEventListener("click",()=>window.VPB.track('nav-click-'+(a.getAttribute('href')||'home').replace(/\//g,'')||'home')));
})();

// ---- contact address (put together here so simple spam bots can't read it), recent tools, next-step clicks ----
(function(){
  document.querySelectorAll('a.mail[data-u]').forEach(a=>{const m=a.dataset.u+'@'+a.dataset.d;a.href='mailto:'+m;a.textContent=m;
    a.addEventListener('click',()=>window.VPB.track('contact-email'));});
  const rc=document.getElementById('vpb-recent');
  if(rc){
    const list=(window.VPB.settings.get('recent',{list:[]}).list||[]).filter(x=>x&&x.p&&x.p!==location.pathname.replace(/^\/+/,'')).slice(0,3);
    if(list.length){
      rc.textContent='Pick up where you left off: ';
      list.forEach((x,i)=>{if(i)rc.append(' · ');const a=document.createElement('a');a.href=x.p;a.textContent=x.n;
        a.addEventListener('click',()=>window.VPB.track('recent-click'));rc.append(a);});
      rc.classList.remove('hide');
    }
  }
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-next]');if(a)window.VPB.track('next-click-'+a.dataset.next);});
})();

// ---- tab bar + tool sheets + "Find a tool": switch tools in one tap (phones), search all tools (all screens) ----
(function(){
  const scrim=document.querySelector('.tscrim');if(!scrim)return;
  const here=location.pathname.replace(/^\/+/,'').replace(/index\.html$/,'');
  const sheets=[...document.querySelectorAll('.tsheet')];
  let open=null,opener=null;
  // mark the current page and its section
  sheets.forEach(sh=>sh.querySelectorAll('a').forEach(a=>{if((a.getAttribute('href')||'')===here){a.classList.add('here');a.setAttribute('aria-current','page');
    const k=sh.id.slice(3);if(k!=='find'){const b=document.querySelector('.tabbar [data-sheet="'+k+'"]');if(b&&!document.querySelector('.tabbar .on'))b.classList.add('on');}}}));
  function close(back){if(!open)return;open.hidden=true;scrim.hidden=true;document.documentElement.style.overflow='';open=null;
    if(!back&&history.state&&history.state.vpbSheet)history.back();if(opener)try{opener.focus();}catch(e){}}
  function show(k,btn){
    const sh=document.getElementById('ts-'+k);if(!sh)return;
    if(open===sh){close();return;}
    if(open)close();
    opener=btn;open=sh;sh.hidden=false;scrim.hidden=false;document.documentElement.style.overflow='hidden';
    try{history.pushState({vpbSheet:1},'');}catch(e){}
    if(k==='find'){fillRecent();const q=document.getElementById('tsq');q.value='';filter('');q.focus();}
    else{const h=sh.querySelector('a.here')||sh.querySelector('a');if(h)setTimeout(()=>h.focus({preventScroll:true}),50);const c=sh.querySelector('a.here');if(c)c.scrollIntoView({block:'center'});}
    window.VPB.track('sheet-'+k);
  }
  document.querySelectorAll('[data-sheet]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.sheet,b)));
  scrim.addEventListener('click',()=>close());
  sheets.forEach(sh=>sh.querySelector('.tsx').addEventListener('click',()=>close()));
  window.addEventListener('popstate',()=>close(true));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&open){close();return;}
    const t=e.target;if(e.key==='/'&&!open&&!(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))){e.preventDefault();show('find',null);}
  });
  sheets.forEach(sh=>sh.addEventListener('click',e=>{const a=e.target.closest('a');if(a){open=null;scrim.hidden=true;document.documentElement.style.overflow='';window.VPB.track('sheet-go-'+(a.getAttribute('href')||'home').replace(/\//g,''));}}));
  // search
  const list=document.getElementById('tslist'),links=[...list.querySelectorAll('a')],none=document.getElementById('tsnone'),all=document.getElementById('tsall'),rec=document.getElementById('tsrec');
  function filter(q){
    const words=q.toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;
    const sc=a=>{const nm=a.textContent.toLowerCase();let v=0;words.forEach(w=>{if(new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(nm))v+=3;else if(nm.includes(w))v+=2;else if(new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(a.dataset.k))v+=1;});return v;};
    const ranked=links.map((a,i)=>{const ok=words.every(w=>a.dataset.k.includes(w));a.hidden=!ok;if(ok)n++;return [ok&&words.length?sc(a):0,i,a];});
    ranked.sort((x,y)=>y[0]-x[0]||x[1]-y[1]).forEach(r=>list.append(r[2]));
    none.hidden=n>0;all.textContent=words.length?n+' tool'+(n===1?'':'s'):'All tools';rec.hidden=!!words.length;
  }
  document.getElementById('tsq').addEventListener('input',e=>filter(e.target.value));
  document.getElementById('tsq').addEventListener('keydown',e=>{if(e.key==='Enter'){const a=links.find(x=>!x.hidden);if(a){window.VPB.track('find-enter');location.href=a.href;}}});
  function fillRecent(){
    const r=(window.VPB.settings.get('recent',{list:[]}).list||[]).filter(x=>x&&x.p!==undefined&&x.p!==here).slice(0,3);
    rec.innerHTML='';if(!r.length)return;
    const h=document.createElement('p');h.className='mh';h.textContent='Recently used';rec.append(h);
    r.forEach(x=>{const a=document.createElement('a');a.href=x.p;a.textContent=x.n;rec.append(a);});
  }
})();

// Language bar: on English pages, offer visitors whose browser language has its own pages (id, es, pt, hi) a link
// to that language's home page. Dismissable; remembered on this device.
(function(){
  try{
    var B=window.VPB_LANGBAR||{},d=document.documentElement;
    if((d.lang||'en')!=='en'||localStorage.getItem('vpb-langbar')==='off')return;
    var langs=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']).map(function(l){return String(l).slice(0,2).toLowerCase()});
    var L=null;for(var i=0;i<langs.length&&i<2;i++){if(langs[i]==='en')return;if(B[langs[i]]){L=langs[i];break;}}
    if(!L||(L==='hi'&&d.getAttribute('data-region')!=='in'))return;
    var show=function(){
      var bar=document.createElement('div');bar.className='langbar';bar.setAttribute('lang',L);bar.setAttribute('role','region');bar.setAttribute('aria-label','Language');
      bar.innerHTML='<span>'+B[L]+'</span><button type="button" aria-label="Close">×</button>';
      bar.querySelector('button').onclick=function(){bar.remove();try{localStorage.setItem('vpb-langbar','off')}catch(e){}};
      bar.querySelector('a').addEventListener('click',function(){try{window.goatcounter&&goatcounter.count({path:'langbar-'+L,event:true})}catch(e){}});
      document.body.insertBefore(bar,document.body.firstChild);
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show();
  }catch(e){}
})();

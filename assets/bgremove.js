/* Remove background: IS-Net (DIS general-use, Apache-2.0, 8-bit) run by onnxruntime-web inside the browser.
   The photo never leaves the device. The runtime (15 MB) and model (46 MB) download once, on first use,
   and the service worker keeps them (vendor/ is cache-first). */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const KEY='bgremove';
const ORT=new URL('vendor/ort/',document.baseURI).href;
const MODEL=new URL('vendor/bg/isnet-general-q8.onnx',document.baseURI).href;
const MODEL_MB=46,N=1024;
let S=V.settings.get(KEY,{bg:'none',col:'#2563eb',crop:false,soft:2});
let session=null,loading=null,src=null,mask=null,name='image',outs=null,busy=false;

function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
function status(t){$('st').textContent=t;}

// fetch with a progress line, so a slow phone connection shows it is working
async function fetchModel(){
  const res=await fetch(MODEL);
  if(!res.ok)throw new Error('model '+res.status);
  const total=+res.headers.get('content-length')||MODEL_MB*1e6;
  if(!res.body||!res.body.getReader)return new Uint8Array(await res.arrayBuffer());
  const rd=res.body.getReader(),buf=new Uint8Array(total);let got=0;const parts=[];
  for(;;){const {done,value}=await rd.read();if(done)break;
    if(got+value.length<=buf.length)buf.set(value,got);else parts.push(value);
    got+=value.length;status(`Getting the background remover ready (one time, about 60 MB)… ${Math.min(99,Math.round(got*100/total))}%`);}
  if(!parts.length&&got===buf.length)return buf;
  const all=new Uint8Array(got);let o=0;for(const p of [buf.subarray(0,Math.min(got,buf.length)),...parts]){all.set(p,o);o+=p.length;}return all;
}
function ready(){
  if(session)return Promise.resolve(session);
  if(loading)return loading;
  loading=(async()=>{
    status('Getting the background remover ready…');
    if(!window.ort)await loadScript(ORT+'ort.wasm.min.js');
    const ort=window.ort;
    ort.env.wasm.wasmPaths=ORT;
    ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1;
    ort.env.wasm.proxy=true;  // run in a worker so the page stays responsive
    const bytes=await fetchModel();
    status('Starting the AI model…');
    session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
    return session;
  })();
  loading.catch(()=>{loading=null;});
  return loading;
}

// 1024×1024 RGB in [-0.5, 0.5] → mask (0..1) at 1024×1024
async function segment(cv){
  const ort=window.ort,c=V.canvas(N,N),g=c.getContext('2d');
  g.imageSmoothingQuality='high';g.drawImage(cv,0,0,N,N);
  const d=g.getImageData(0,0,N,N).data,x=new Float32Array(3*N*N),P=N*N;
  for(let i=0,j=0;i<P;i++,j+=4){x[i]=d[j]/255-0.5;x[P+i]=d[j+1]/255-0.5;x[2*P+i]=d[j+2]/255-0.5;}
  const out=await session.run({input_image:new ort.Tensor('float32',x,[1,3,N,N])});
  const y=out[session.outputNames[0]].data;
  let lo=Infinity,hi=-Infinity;for(let i=0;i<P;i++){const v=y[i];if(v<lo)lo=v;if(v>hi)hi=v;}
  const r=hi-lo||1,m=new Float32Array(P);for(let i=0;i<P;i++)m[i]=(y[i]-lo)/r;
  return m;
}

// mask → alpha canvas at the photo's size; "soft" widens or tightens the edge
function alphaCanvas(m,W,H){
  const c=V.canvas(N,N),g=c.getContext('2d'),im=g.createImageData(N,N),a=im.data;
  const lo=[0.25,0.15,0.08,0.03][S.soft]??0.08,hi=[0.75,0.85,0.92,0.97][S.soft]??0.92;
  for(let i=0,j=3;i<m.length;i++,j+=4){let v=(m[i]-lo)/(hi-lo);v=v<0?0:v>1?1:v;a[j]=Math.round(v*255);}
  g.putImageData(im,0,0);
  const o=V.canvas(W,H),og=o.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(c,0,0,W,H);
  return o;
}
function bbox(c){
  const g=c.getContext('2d'),{width:W,height:H}=c,a=g.getImageData(0,0,W,H).data;
  let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(a[(y*W+x)*4+3]>12){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0)return null;
  const p=Math.round(Math.max(W,H)*0.02);
  x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(W-1,x1+p);y1=Math.min(H-1,y1+p);
  return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
const BG={none:null,white:'#ffffff',grey:'#d9dde3',blue:'#4a90d9',red:'#d71920',black:'#000000'};

async function render(){
  if(!src||!mask)return;
  const W=src.width,H=src.height;
  const cut=V.canvas(W,H),cg=cut.getContext('2d');
  cg.drawImage(src,0,0);cg.globalCompositeOperation='destination-in';cg.drawImage(alphaCanvas(mask,W,H),0,0);
  let piece=cut;
  if(S.crop){const b=bbox(cut);if(b){piece=V.canvas(b.w,b.h);piece.getContext('2d').drawImage(cut,b.x,b.y,b.w,b.h,0,0,b.w,b.h);}}
  const fill=S.bg==='custom'?S.col:BG[S.bg];
  let fin=piece;
  if(fill){fin=V.canvas(piece.width,piece.height);const fg=fin.getContext('2d');fg.fillStyle=fill;fg.fillRect(0,0,fin.width,fin.height);fg.drawImage(piece,0,0);}
  const pv=$('pv');pv.width=fin.width;pv.height=fin.height;pv.getContext('2d').drawImage(fin,0,0);pv.classList.remove('hide');
  const png=await V.toBlob(fin,'image/png');
  outs={png:{name:V.base(name)+(fill?'-new-background.png':'-no-background.png'),blob:png}};
  if(fill)outs.jpg={name:V.base(name)+'-new-background.jpg',blob:await V.toBlob(fin,'image/jpeg',0.92)};
  $('acts').classList.remove('hide');
  $('djpg').classList.toggle('hide',!outs.jpg);
  $('meta').textContent=`${fill?'PNG':'Transparent PNG'} · ${fin.width}×${fin.height} px · ${V.fmt(png.size)}`+(outs.jpg?` · JPG ${V.fmt(outs.jpg.blob.size)}`:'');
  $('shr').classList.toggle('hide',!V.canShare([new File([png],outs.png.name,{type:'image/png'})]));
}

async function add(fs){
  const f=fs.find(V.isImage);if(!f||busy)return;
  busy=true;status('Opening the photo…');V.track('bgremove-add');name=f.name;mask=null;outs=null;$('acts').classList.add('hide');
  try{src=(await V.loadImage(f,2500)).canvas;}catch(e){status('Could not open this image.');busy=false;return;}
  $('drop').classList.add('small');
  const pv=$('pv');pv.width=src.width;pv.height=src.height;pv.getContext('2d').drawImage(src,0,0);pv.classList.remove('hide');pv.classList.add('working');
  try{
    status('');
    if(!session&&!(await V.bigDownload('bgremove',60,'background remover',[MODEL,ORT+'ort-wasm-simd-threaded.wasm'],$('st')))){
      status('OK – open this page on Wi-Fi and choose the photo again. Your photo stays on this device.');return;}
    await ready();V.bigDone('bgremove');
    status('Removing the background… (10–40 seconds on a phone)');
    const t=performance.now();
    mask=await segment(src);
    V.track('bgremove-done');
    await render();
    status(`Done in ${Math.round((performance.now()-t)/1000)} s. Pick a background or download.`);
  }catch(e){
    console.error(e);V.track('bgremove-fail');
    status('Sorry – this device could not run the background remover. Try Chrome or Edge on a computer, or close other tabs and try again.');
  }finally{pv.classList.remove('working');busy=false;}
}

function syncUI(){
  document.querySelectorAll('#bgs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bg===S.bg)));
  $('col').value=S.col;$('crop').checked=!!S.crop;$('soft').value=S.soft;
}
function set(p){Object.assign(S,p);V.settings.set(KEY,S);syncUI();render();}
document.querySelectorAll('#bgs button').forEach(b=>b.onclick=()=>set({bg:b.dataset.bg}));
$('col').addEventListener('input',()=>set({bg:'custom',col:$('col').value}));
$('crop').addEventListener('change',()=>set({crop:$('crop').checked}));
$('soft').addEventListener('change',()=>set({soft:+$('soft').value}));
$('dpng').onclick=()=>{if(!outs)return;V.track('bgremove-download-png');V.save(outs.png.name,outs.png.blob);V.done('bgremove');};
$('djpg').onclick=()=>{if(!outs||!outs.jpg)return;V.track('bgremove-download-jpg');V.save(outs.jpg.name,outs.jpg.blob);V.done('bgremove');};
$('shr').onclick=()=>{if(outs)V.share([new File([outs.png.blob],outs.png.name,{type:'image/png'})],'bgremove');};
$('clr').onclick=()=>{src=mask=outs=null;$('pv').classList.add('hide');$('acts').classList.add('hide');$('drop').classList.remove('small');status('');};

V.onFiles({input:$('files'),drop:$('drop'),handler:add});
syncUI();
V.takeShared().then(fs=>{if(fs.length){add(fs);V.clearShared();}});
})();

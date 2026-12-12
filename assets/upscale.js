/* Image upscaler: ESRGAN models from UpscalerJS (MIT) run by TensorFlow.js (Apache-2.0) in the browser.
   Standard = RDN "medium" (3 MB), Best = RRDN "thick" (28 MB). Downloads once, kept by the service worker.
   The photo is processed in tiles so phones do not run out of memory, and it never leaves the device. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const KEY='upscale';
const LIB=new URL('vendor/',document.baseURI).href;
const MAX_OUT=4096,TILE=96,PAD=8;
let S=V.settings.get(KEY,{scale:2,q:'medium',fmt:'png'});
let models={},src=null,out=null,name='image',busy=false,result=null;

function loadScript(s){return new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.appendChild(e);});}
function status(t){$('st').textContent=t;}

let custom=false;
function registerLayers(tf){
  if(custom)return;custom=true;
  const get=x=>Array.isArray(x)?x[0]:x;
  class MultiplyBeta extends tf.layers.Layer{constructor(){super({});this.beta=0.2;}call(i){return tf.mul(get(i),this.beta);}static get className(){return 'MultiplyBeta';}}
  tf.serialization.registerClass(MultiplyBeta);
  [2,3,4,8].forEach(s=>{
    class PS extends tf.layers.Layer{constructor(){super({});}computeOutputShape(sh){return [sh[0],sh[1],sh[2],3];}call(i){return tf.depthToSpace(get(i),s,'NHWC');}static get className(){return 'PixelShuffle'+s+'x';}}
    tf.serialization.registerClass(PS);
  });
}
async function model(q,scale){
  const k=q+'-x'+scale;if(models[k])return models[k];
  if(!window.tf){status('Getting the upscaler ready…');await loadScript(LIB+'tfjs/tf.min.js');}
  const tf=window.tf;
  try{await tf.setBackend('webgl');}catch(e){await tf.setBackend('cpu');}
  await tf.ready();registerLayers(tf);
  const mb=q==='thick'?28:3;
  models[k]=await tf.loadLayersModel(LIB+'upscale/'+k+'/model.json',{onProgress:f=>status(`Downloading the AI model (one time, ${mb} MB)… ${Math.round(f*100)}%`)});
  return models[k];
}

async function upscale(cv,scale,q){
  const m=await model(q,scale),tf=window.tf,range=q==='thick'?1:255;
  const W=cv.width,H=cv.height,o=V.canvas(W*scale,H*scale),og=o.getContext('2d');
  const img=tf.browser.fromPixels(cv);
  const tiles=[];for(let y=0;y<H;y+=TILE)for(let x=0;x<W;x+=TILE)tiles.push([x,y]);
  const t0=performance.now();
  try{
    for(let i=0;i<tiles.length;i++){
      const [x,y]=tiles[i],tw=Math.min(TILE,W-x),th=Math.min(TILE,H-y);
      const x0=Math.max(0,x-PAD),y0=Math.max(0,y-PAD),x1=Math.min(W,x+tw+PAD),y1=Math.min(H,y+th+PAD);
      const px=await (async()=>{
        const t=tf.tidy(()=>{
          let p=tf.slice(img,[y0,x0,0],[y1-y0,x1-x0,3]).toFloat();
          if(range===1)p=p.div(255);
          let r=m.predict(p.expandDims(0)).squeeze();
          r=tf.slice(r,[(y-y0)*scale,(x-x0)*scale,0],[th*scale,tw*scale,3]);
          return r.div(range).clipByValue(0,1);
        });
        const c=V.canvas(tw*scale,th*scale);await tf.browser.toPixels(t,c);t.dispose();return c;
      })();
      og.drawImage(px,x*scale,y*scale);
      if(i%3===0||i===tiles.length-1){
        const done=(i+1)/tiles.length,el=(performance.now()-t0)/1000,left=Math.max(0,Math.round(el/done-el));
        status(`Making it sharper… ${Math.round(done*100)}%`+(i>2&&left>3?` · about ${left} s left`:''));
        await tf.nextFrame();
      }
    }
  }finally{img.dispose();}
  return o;
}

async function run(){
  if(!src||busy)return;
  busy=true;result=null;$('acts').classList.add('hide');$('go').disabled=true;status('Starting…');
  const scale=S.scale,q=S.q;
  let inp=src,shrunk=false;
  const maxIn=Math.floor(MAX_OUT/scale);
  if(Math.max(src.width,src.height)>maxIn){const k=maxIn/Math.max(src.width,src.height);inp=V.scaled(src,src.width*k,src.height*k);shrunk=true;}
  if(q==='thick'&&!models['thick-x'+scale]&&!(await V.bigDownload('upscale-thick-x'+scale,30,'“Best detail” AI model',[LIB+'upscale/thick-x'+scale+'/model.json'],$('st')))){
    status('OK – “Standard” quality needs only a 4 MB download. Switch to it, or come back on Wi-Fi.');busy=false;$('go').disabled=false;return;}
  try{
    V.track('upscale-run-'+q+'-x'+scale);
    const t=performance.now();
    out=await upscale(inp,scale,q);
    if(q==='thick')V.bigDone('upscale-thick-x'+scale);
    const pv=$('pv');pv.width=out.width;pv.height=out.height;pv.getContext('2d').drawImage(out,0,0);
    const type=S.fmt==='jpg'?'image/jpeg':'image/png';
    const blob=await V.toBlob(out,type,0.93);
    result={name:`${V.base(name)}-${scale}x.${S.fmt==='jpg'?'jpg':'png'}`,blob};
    $('meta').textContent=`${src.width}×${src.height} → ${out.width}×${out.height} px · ${V.fmt(blob.size)}`+(shrunk?` (very large photo: made ${inp.width}×${inp.height} first so the result stays under ${MAX_OUT} px)`:'');
    $('acts').classList.remove('hide');
    $('shr').classList.toggle('hide',!V.canShare([new File([blob],result.name,{type})]));
    status(`Done in ${Math.round((performance.now()-t)/1000)} s. Hold “Compare” to see the original.`);
    V.track('upscale-done');
  }catch(e){
    console.error(e);V.track('upscale-fail');
    status('Sorry – this device ran out of memory. Try Standard quality, 2×, or a smaller photo.');
  }finally{busy=false;$('go').disabled=false;}
}

async function add(fs){
  const f=fs.find(V.isImage);if(!f||busy)return;
  V.track('upscale-add');name=f.name;result=null;$('acts').classList.add('hide');
  try{src=(await V.loadImage(f,4000)).canvas;}catch(e){status('Could not open this image.');return;}
  $('drop').classList.add('small');
  const pv=$('pv');pv.width=src.width;pv.height=src.height;pv.getContext('2d').drawImage(src,0,0);pv.classList.remove('hide');
  $('go').disabled=false;
  status(`${src.width}×${src.height} px. Choose 2× or 4× and tap Upscale.`);
  run();
}

// hold to compare with the original (stretched to the same size)
function showOrig(on){
  if(!out||!src)return;const g=$('pv').getContext('2d');
  if(on){g.imageSmoothingEnabled=true;g.drawImage(src,0,0,out.width,out.height);}else g.drawImage(out,0,0);
}
['pointerdown','pointerup','pointerleave','pointercancel'].forEach(ev=>$('cmp').addEventListener(ev,e=>{e.preventDefault();showOrig(ev==='pointerdown');}));
$('cmp').addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')showOrig(true);});
$('cmp').addEventListener('keyup',()=>showOrig(false));

function syncUI(){
  document.querySelectorAll('#sc button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.s===S.scale)));
  $('q').value=S.q;$('fmt').value=S.fmt;
}
document.querySelectorAll('#sc button').forEach(b=>b.onclick=()=>{S.scale=+b.dataset.s;V.settings.set(KEY,S);syncUI();});
$('q').addEventListener('change',()=>{S.q=$('q').value;V.settings.set(KEY,S);});
$('fmt').addEventListener('change',()=>{S.fmt=$('fmt').value;V.settings.set(KEY,S);});
$('go').onclick=run;
$('dl').onclick=()=>{if(!result)return;V.track('upscale-download');V.save(result.name,result.blob);V.done('upscale');};
$('shr').onclick=()=>{if(result)V.share([new File([result.blob],result.name,{type:result.blob.type})],'upscale');};

V.onFiles({input:$('files'),drop:$('drop'),handler:add});
syncUI();
V.takeShared().then(fs=>{if(fs.length){add(fs);V.clearShared();}});
})();

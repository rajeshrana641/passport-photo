/* Image to text: reads text from photos, screenshots and scanned PDFs on this device (Tesseract, English + Hindi).
   The reader (~8 MB) loads from this site only when the first file is chosen, then works offline. Nothing is uploaded. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const tb=new URL('vendor/tesseract/',document.baseURI).href;
let worker=null,workerLangs='',cur=0,tot=0,busy=false,pdfjs=null;
const S=V.settings.get('ocr',{lang:'eng'});
$('lang').value=S.lang;
const st=t=>{$('st').textContent=t;};
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
async function getWorker(){
  const langs=$('lang').value.split('+');
  if(worker&&workerLangs===langs.join('+'))return worker;
  if(worker){try{await worker.terminate();}catch(e){}worker=null;}
  st('Getting the text reader ready (first time only, about 8 MB)…');
  if(!window.Tesseract)await loadScript(tb+'tesseract.min.js');
  worker=await window.Tesseract.createWorker(langs,1,{workerPath:tb+'worker.min.js',corePath:tb,langPath:tb+'lang',workerBlobURL:false,
    logger:m=>{if(m.status==='recognizing text')st(`Reading ${tot>1?`page ${cur} of ${tot}`:'your file'}… ${Math.round(m.progress*100)}%`);}});
  workerLangs=langs.join('+');
  return worker;
}
// greyscale; dark backgrounds flipped; small pictures enlarged so the letters are big enough to read
function prep(src){
  const k=src.width<1200?2:1,c=V.canvas(src.width*k,src.height*k),g=c.getContext('2d');
  g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);
  const d=g.getImageData(0,0,c.width,c.height),p=d.data;let sum=0;
  for(let i=0;i<p.length;i+=4){const y=0.299*p[i]+0.587*p[i+1]+0.114*p[i+2];p[i]=p[i+1]=p[i+2]=y;sum+=y;}
  if(sum/(p.length/4)<110)for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=255-p[i];
  g.putImageData(d,0,0);return c;
}
const isPdf=f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name||'');
async function pdfPages(f,max){
  if(!pdfjs){pdfjs=await import(new URL('vendor/pdfjs/pdf.min.js',document.baseURI).href);pdfjs.GlobalWorkerOptions.workerSrc=new URL('vendor/pdfjs/pdf.worker.min.js',document.baseURI).href;}
  const doc=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,enableXfa:false}).promise,out=[];
  for(let i=1;i<=Math.min(doc.numPages,max);i++){
    const pg=await doc.getPage(i),vp=pg.getViewport({scale:2}),c=V.canvas(vp.width,vp.height),g=c.getContext('2d');
    g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:g,viewport:vp}).promise;out.push(c);
  }
  return {pages:out,total:doc.numPages};
}
const tidy=t=>t.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
async function read(files){
  if(busy)return;busy=true;$('res').classList.remove('hide');
  try{
    const imgs=[];let cut=0;
    for(const f of files){
      if(isPdf(f)){st('Opening the PDF…');const r=await pdfPages(f,20);imgs.push(...r.pages);cut+=Math.max(0,r.total-20);}
      else imgs.push((await V.loadImage(f,3000)).canvas);
    }
    const w=await getWorker(),parts=[];tot=imgs.length;
    for(let i=0;i<imgs.length;i++){cur=i+1;const r=await w.recognize(prep(imgs[i]));parts.push(tidy(r.data.text||''));}
    const text=parts.filter(Boolean).join('\n\n');
    const box=$('out');box.value=(box.value.trim()?box.value.trim()+'\n\n':'')+text;
    if(!text){st('No text found. Try a sharper, straight photo in good light, or pick the right language.');V.track('ocr-none');return;}
    st(`Done – ${text.split(/\s+/).filter(Boolean).length} words. Check the text: reading from photos can get a few letters wrong.`+(cut?` Only the first 20 pages of a PDF are read.`:''));
    V.track('ocr-done-'+$('lang').value.replace('+','-'));V.done('ocr');
  }catch(e){console.error(e);st('Could not read that file on this device. Try a JPG or PNG photo of the page.');V.track('ocr-fail');}
  finally{busy=false;}
}
V.onFiles({input:$('files'),drop:$('drop'),accept:f=>V.isImage(f)||isPdf(f),handler:read});
V.takeShared().then(fs=>{fs=fs.filter(f=>V.isImage(f)||isPdf(f));if(fs.length){read(fs);V.clearShared();}});
$('lang').addEventListener('change',()=>{S.lang=$('lang').value;V.settings.set('ocr',S);});
$('copy').onclick=async()=>{const t=$('out').value;if(!t)return;try{await navigator.clipboard.writeText(t);}catch(e){$('out').select();document.execCommand('copy');}$('copy').textContent='Copied';V.track('ocr-copy');setTimeout(()=>$('copy').textContent='Copy text',1500);};
$('txt').onclick=()=>{const t=$('out').value;if(!t)return;V.save('text-from-image.txt',new Blob([t],{type:'text/plain;charset=utf-8'}));V.track('ocr-txt');};
$('clr').onclick=()=>{$('out').value='';st('');};
})();

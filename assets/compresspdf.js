/* Compress a PDF to a target size in KB, on this device.
   If the PDF already fits, the original is kept untouched (text stays selectable).
   Otherwise every page is rendered with pdf.js and stored as one JPEG per page
   (V.makePdf), with the byte budget shared across pages so the result lands just under the target. */
(function(){
'use strict';
const V=window.VPB,$=V.$,P=window.TOOL_PRESET||{};
const KEY='compresspdf';
let S=V.settings.get(KEY,{kb:200,look:'color',dpi:150});
if('kb' in P)S.kb=P.kb;
const remember=!('kb' in P);
let pdfjs=null,file=null,doc=null,out=null,busy=false,again=false;

const base=p=>new URL(p,document.baseURI).href;
async function loadPdfjs(){
  if(pdfjs)return pdfjs;
  pdfjs=await import(base('vendor/pdfjs/pdf.min.js'));
  pdfjs.GlobalWorkerOptions.workerSrc=base('vendor/pdfjs/pdf.worker.min.js');
  return pdfjs;
}

// ---------- settings ----------
function syncUI(){
  $('kb').value=S.kb||'';$('look').value=S.look;$('dpi').value=String(S.dpi);
  document.querySelectorAll('#chips button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.kb===+S.kb)));
}
function readUI(){
  S={kb:Math.max(0,Math.round(+$('kb').value||0)),look:$('look').value,dpi:+$('dpi').value};
  if(remember)V.settings.set(KEY,S);
}
syncUI();
document.querySelectorAll('#chips button').forEach(b=>b.addEventListener('click',()=>{$('kb').value=b.dataset.kb;readUI();syncUI();rerun();}));
['kb','look','dpi'].forEach(id=>$(id).addEventListener('change',()=>{readUI();syncUI();rerun();}));

// ---------- open ----------
V.onFiles({input:$('files'),drop:$('drop'),accept:f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name||''),handler:fs=>open(fs[0])});
async function open(f){
  file=f;doc=null;out=null;
  $('res').classList.remove('hide');$('outc').classList.add('hide');
  status('Opening…');
  V.track('compresspdf-open');
  try{
    const lib=await loadPdfjs();
    doc=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,enableXfa:false}).promise;
  }catch(e){
    status(e&&e.name==='PasswordException'
      ?'This PDF is password-protected. Remove the password first (for example by printing it to a new PDF), then try again.'
      :'This file could not be opened as a PDF.');
    return;
  }
  rerun();
}
function status(t){$('st').textContent=t;}
function rerun(){if(!doc)return;if(busy){again=true;return;}run().catch(e=>{busy=false;status('Something went wrong while compressing. Try a larger target size.');console.error(e);});}

// ---------- render one page to a canvas ----------
async function render(i,dpi){
  const page=await doc.getPage(i+1);
  const vp1=page.getViewport({scale:1});
  let sc=dpi/72;
  const maxSide=2400;
  if(Math.max(vp1.width,vp1.height)*sc>maxSide)sc=maxSide/Math.max(vp1.width,vp1.height);
  const vp=page.getViewport({scale:sc});
  const c=V.canvas(vp.width,vp.height),g=c.getContext('2d');
  g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height);
  await page.render({canvasContext:g,viewport:vp}).promise;
  page.cleanup();
  if(S.look==='gray'){
    const d=g.getImageData(0,0,c.width,c.height),a=d.data;
    for(let j=0;j<a.length;j+=4){const y=0.299*a[j]+0.587*a[j+1]+0.114*a[j+2];a[j]=a[j+1]=a[j+2]=y;}
    g.putImageData(d,0,0);
  }
  return {c,pw:vp1.width,ph:vp1.height};
}

// ---------- compress ----------
async function run(){
  busy=true;again=false;out=null;$('outc').classList.add('hide');
  const n=doc.numPages,target=S.kb*V.KB,orig=file.size;
  const name=(file.name||'document.pdf').replace(/\.pdf$/i,'')+(S.kb?`-${S.kb}KB`:'-compressed')+'.pdf';
  if(target&&orig<=target){
    out={blob:file,name:file.name||'document.pdf',kept:true};
    show(`Already under ${V.fmt(target)} (${V.fmt(orig)}). Your original PDF is kept as it is, so the text stays selectable.`);
    busy=false;return;
  }
  if(target&&target<V.PDF_OVERHEAD(n)+n*3000){
    status(`${V.fmt(target)} is too small for ${n} page${n>1?'s':''}. Try at least ${V.fmt(Math.ceil((V.PDF_OVERHEAD(n)+n*8000)/1000)*1000)}, or split the PDF.`);
    busy=false;return;
  }
  // byte budget per page; a second pass gives unused bytes to the pages that needed more
  let budget=target?Math.floor((target*0.97-V.PDF_OVERHEAD(n))/n):0;
  let pages=[],tight=[];
  for(let i=0;i<n;i++){
    if(again){busy=false;return rerun();}
    status(`Compressing page ${i+1} of ${n}…`);
    const r=await render(i,S.dpi);
    const e=await V.encode(r.c,{type:'image/jpeg',maxBytes:budget,quality:0.85});
    pages.push({jpeg:e.blob,pw:r.pw,ph:r.ph,x:0,y:0,w:r.pw,h:r.ph});
    if(target&&(e.q<0.8||e.w<r.c.width))tight.push(i);
  }
  if(target&&tight.length){
    const used=pages.reduce((s,p)=>s+p.jpeg.size,0),free=target*0.97-V.PDF_OVERHEAD(n)-used;
    if(free>tight.length*2000){
      const extra=Math.floor(free/tight.length);
      for(const i of tight){
        if(again){busy=false;return rerun();}
        status(`Sharpening page ${i+1}…`);
        const r=await render(i,S.dpi);
        const e=await V.encode(r.c,{type:'image/jpeg',maxBytes:pages[i].jpeg.size+extra,quality:0.85});
        if(e.blob.size>pages[i].jpeg.size)pages[i].jpeg=e.blob;
      }
    }
  }
  let blob=await V.makePdf(pages,file.name||'Document');
  // safety: if the finished file is still over, shrink every page a little and rebuild
  for(let k=0;target&&blob.size>target&&k<3;k++){
    const r=target*0.95/blob.size;
    for(let i=0;i<n;i++){
      status(`Fitting under ${V.fmt(target)}…`);
      const pg=await render(i,S.dpi);
      pages[i].jpeg=(await V.encode(pg.c,{type:'image/jpeg',maxBytes:Math.floor(pages[i].jpeg.size*r),quality:0.85})).blob;
    }
    blob=await V.makePdf(pages,file.name||'Document');
  }
  busy=false;
  if(again)return rerun();
  out={blob,name};
  V.track('compresspdf-done-'+(S.kb||0));
  const pct=Math.max(0,Math.round((1-blob.size/orig)*100));
  show(`${V.fmt(orig)} → <b>${V.fmt(blob.size)}</b> (${pct}% smaller) · ${n} page${n>1?'s':''}`+
       (target&&blob.size>target?` · could not reach ${V.fmt(target)}: try fewer pages or the greyscale look`:''));
}
function show(html){
  status('');
  $('meta').innerHTML=html;
  $('outc').classList.remove('hide');
  $('shr').classList.toggle('hide',!out||!V.canShare([new File([out.blob],out.name,{type:'application/pdf'})]));
}
$('dl').addEventListener('click',()=>{if(!out)return;V.track('compresspdf-download');V.save(out.name,out.blob);V.done('compresspdf');});
$('shr').addEventListener('click',()=>{if(out)V.share([new File([out.blob],out.name,{type:'application/pdf'})],'compresspdf');});
$('clr').addEventListener('click',()=>{file=doc=out=null;$('res').classList.add('hide');status('');});

// files shared to the installed app
V.takeShared().then(fs=>{const f=(fs||[]).find(f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name||''));if(f){open(f);V.clearShared();}}).catch(()=>{});
})();

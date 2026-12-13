/* PDF to JPG: every page (or chosen pages) → JPG at the chosen quality (DPI), optional KB limit per image, ZIP for many.
   pdf.js renders the pages in the browser; nothing is uploaded. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const PDFJS=new URL('vendor/pdfjs/',document.baseURI).href;
let pdfjs=null,doc=null,fname='document',pages=[],busy=false;
const S=V.settings.get('pdfjpg',{dpi:150,kb:'',fmt:'image/jpeg'});
$('dpi').value=S.dpi;$('kbl').value=S.kb;$('pfmt').value=S.fmt;
function save(){S.dpi=+$('dpi').value;S.kb=$('kbl').value;S.fmt=$('pfmt').value;V.settings.set('pdfjpg',S);}
['dpi','kbl','pfmt'].forEach(i=>$(i).addEventListener('change',()=>{save();if(doc)render();}));
function range(str,n){ // "1-3, 5" → [1,2,3,5]
  if(!str.trim())return [...Array(n)].map((_,i)=>i+1);
  const out=new Set();
  for(const part of str.split(',')){const m=/^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);if(!m)continue;
    const a=Math.max(1,+m[1]),b=Math.min(n,+(m[2]||m[1]));for(let i=a;i<=b;i++)out.add(i);}
  return [...out].sort((x,y)=>x-y);
}
$('prange').addEventListener('change',()=>{if(doc)render();});
async function open(f){
  if(busy)return;
  $('res').classList.remove('hide');$('st').textContent='Opening the PDF…';$('list').innerHTML='';$('acts').classList.add('hide');
  try{
    if(!pdfjs){pdfjs=await import(PDFJS+'pdf.min.js');pdfjs.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';}
    const pw=$('ppw').value||undefined;
    doc=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer()),password:pw,isEvalSupported:false,enableXfa:false}).promise;
  }catch(e){
    doc=null;
    if(e&&e.name==='PasswordException'){$('pwbox').classList.remove('hide');$('st').textContent='This PDF is password-protected. Type its password above and choose the file again.';V.track('pdfjpg-locked');}
    else{$('st').textContent='Could not open this PDF. Is it a valid PDF file?';V.track('pdfjpg-fail');}
    return;
  }
  fname=V.base(f.name);
  $('pinfo').textContent=`${doc.numPages} page${doc.numPages>1?'s':''}`;
  render();
}
async function render(){
  if(!doc||busy)return;busy=true;
  const list=range($('prange').value,doc.numPages).slice(0,300),scale=(+$('dpi').value||150)/72,kb=parseInt($('kbl').value,10)||0,type=$('pfmt').value;
  pages=[];$('list').innerHTML='';$('acts').classList.add('hide');
  for(let k=0;k<list.length;k++){
    const n=list[k];$('st').textContent=`Converting page ${n} (${k+1} of ${list.length})…`;
    const pg=await doc.getPage(n),vp=pg.getViewport({scale});
    // keep very large pages within what phones can draw
    const lim=Math.min(1,5000/Math.max(vp.width,vp.height)),v2=lim<1?pg.getViewport({scale:scale*lim}):vp;
    const c=V.canvas(v2.width,v2.height),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
    await pg.render({canvasContext:g,viewport:v2}).promise;
    const r=await V.encode(c,{type,maxBytes:kb?kb*V.KB:0,quality:0.9});
    const name=`${fname}-page-${n}.${type==='image/png'?'png':'jpg'}`;
    pages.push({name,blob:r.blob});
    const li=document.createElement('li');li.className='fitem';
    const im=document.createElement('img');im.src=URL.createObjectURL(r.blob);im.alt='Page '+n;im.loading='lazy';
    const info=document.createElement('div');info.innerHTML=`<b>Page ${n}</b><br><span class="meta">${r.w}×${r.h} px · ${V.fmt(r.blob.size)}${kb&&r.blob.size>kb*V.KB?' · <span class="bad">over '+kb+' KB</span>':''}</span>`;
    const b=document.createElement('button');b.className='btn sec one';b.textContent='Download';b.addEventListener('click',()=>{V.track('pdfjpg-one');V.save(name,r.blob);V.done('pdfjpg');});
    li.append(im,info,b);$('list').append(li);
    c.width=c.height=0;pg.cleanup();
    await new Promise(r=>setTimeout(r));
  }
  busy=false;
  $('st').textContent=`Done: ${pages.length} image${pages.length>1?'s':''}.`;
  $('acts').classList.remove('hide');$('all').textContent=pages.length>1?`Download all (${pages.length}) as ZIP`:'Download image';
  V.track('pdfjpg-done');
}
$('all').addEventListener('click',async()=>{
  if(!pages.length)return;
  if(pages.length===1){V.save(pages[0].name,pages[0].blob);}
  else{const z=await V.zip(pages.map(p=>({name:p.name,blob:p.blob})));await V.save(`${fname}-images.zip`,z);}
  V.track('pdfjpg-all');V.done('pdfjpg');
});
$('clr').addEventListener('click',()=>{doc=null;pages=[];$('list').innerHTML='';$('res').classList.add('hide');$('files').value='';});
V.onFiles({input:$('files'),drop:$('drop'),accept:f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name||''),handler:fs=>open(fs[0])});
})();

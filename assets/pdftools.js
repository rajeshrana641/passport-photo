/* Merge PDFs (and photos) into one PDF, or split / extract / remove pages.
   pdf-lib loads from this site only when it is needed. Files never leave the device. */
(function(){
'use strict';
const V=window.VPB,$=V.$,P=window.TOOL_PRESET||{},MODE=P.mode==='split'?'split':'merge';
let lib=null;
const st=t=>{$('st').textContent=t;};
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
async function pdflib(){if(!lib){await loadScript('vendor/pdf-lib.min.js');lib=window.PDFLib;}return lib;}
const isPdf=f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name||'');
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
async function openPdf(file){
  const L=await pdflib();
  try{return await L.PDFDocument.load(new Uint8Array(await file.arrayBuffer()),{updateMetadata:false});}
  catch(e){const enc=/encrypt/i.test(String(e&&e.message||e));const err=new Error(enc?'locked':'bad');throw err;}
}
const why=e=>e.message==='locked'?'is password-protected – remove the password first with Unlock PDF (in the PDF menu), then add the unlocked copy':'could not be opened as a PDF';

// ---------------- merge ----------------
if(MODE==='merge'){
  const items=[];
  const render=()=>{
    const ul=$('list');ul.innerHTML='';
    items.forEach((it,i)=>{
      const li=document.createElement('li');li.className='fitem';
      const info=it.err?`<span class="bad">This file ${why(it.err)}.</span>`:it.kind==='img'?'Photo → 1 page':it.pages==null?'Reading…':plural(it.pages,'page');
      li.innerHTML=`<span class="fnum">${i+1}</span><span class="fname"><b></b><small>${info}</small></span>`+
        `<button type="button" class="btn sec ic" data-a="up" aria-label="Move up"${i?'':' disabled'}>↑</button>`+
        `<button type="button" class="btn sec ic" data-a="down" aria-label="Move down"${i<items.length-1?'':' disabled'}>↓</button>`+
        `<button type="button" class="btn sec ic" data-a="del" aria-label="Remove">✕</button>`;
      li.querySelector('b').textContent=it.file.name;
      li.querySelectorAll('button').forEach(b=>b.onclick=()=>{
        const a=b.dataset.a;
        if(a==='up'&&i>0)[items[i-1],items[i]]=[items[i],items[i-1]];
        if(a==='down'&&i<items.length-1)[items[i+1],items[i]]=[items[i],items[i+1]];
        if(a==='del')items.splice(i,1);
        render();
      });
      ul.appendChild(li);
    });
    const ok=items.filter(it=>!it.err),pages=ok.reduce((s,it)=>s+(it.kind==='img'?1:it.pages||0),0);
    $('res').classList.toggle('hide',!items.length);
    $('go').disabled=ok.length<1;
    st(items.length?`${plural(ok.length,'file')} · ${plural(pages,'page')} in total. Use ↑ ↓ to change the order.`:'');
  };
  const add=async fs=>{
    for(const f of fs){
      const it={file:f,kind:isPdf(f)?'pdf':'img',pages:null,err:null,doc:null};items.push(it);render();
      if(it.kind==='pdf'){try{it.doc=await openPdf(f);it.pages=it.doc.getPageCount();}catch(e){it.err=e;}render();}
    }
    V.track('merge-add');
  };
  V.onFiles({input:$('files'),drop:$('drop'),accept:f=>isPdf(f)||V.isImage(f),handler:add});
  V.takeShared().then(fs=>{fs=fs.filter(f=>isPdf(f)||V.isImage(f));if(fs.length){add(fs);V.clearShared();}});
  $('clr').onclick=()=>{items.length=0;render();};
  $('go').onclick=async()=>{
    const ok=items.filter(it=>!it.err);if(!ok.length)return;
    $('go').disabled=true;st('Merging…');
    try{
      const L=await pdflib(),out=await L.PDFDocument.create();
      for(let i=0;i<ok.length;i++){
        const it=ok[i];st(`Adding file ${i+1} of ${ok.length}…`);
        if(it.kind==='pdf'){
          const doc=it.doc||await openPdf(it.file);
          (await out.copyPages(doc,doc.getPageIndices())).forEach(p=>out.addPage(p));
        }else{
          const im=await V.loadImage(it.file,2400),c=im.canvas;
          const jpg=await V.toBlob(c,'image/jpeg',0.88),emb=await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
          const land=c.width>c.height,W=land?842:595,H=land?595:842,k=Math.min((W-48)/c.width,(H-48)/c.height);
          const pg=out.addPage([W,H]);pg.drawImage(emb,{x:(W-c.width*k)/2,y:(H-c.height*k)/2,width:c.width*k,height:c.height*k});
        }
      }
      const bytes=await out.save(),blob=new Blob([bytes],{type:'application/pdf'});
      const name=(ok.length===1?V.base(ok[0].file.name):'merged')+'.pdf';
      await V.save(name,blob);V.track('merge-download');V.done('merge');
      st(`Done: ${name} – ${plural(out.getPageCount(),'page')}, ${V.fmt(blob.size)}. Too big for a form? Use Compress PDF below.`);
    }catch(e){console.error(e);st('Something went wrong while merging. Try removing the last file you added, or a password-protected one.');}
    finally{$('go').disabled=false;}
  };
}

// ---------------- split / extract / remove ----------------
if(MODE==='split'){
  let doc=null,file=null,n=0;
  const mode=()=>(document.querySelector('input[name=sm]:checked')||{}).value||'each';
  // "1-3, 5, 8-" → [0,1,2,4,7,…] (page order as typed; duplicates kept once)
  function parse(txt){
    const out=[],seen=new Set();
    for(const part of txt.split(/[,;\s]+/).filter(Boolean)){
      const m=part.match(/^(\d+)?\s*[-–]\s*(\d+)?$|^(\d+)$/);if(!m)throw new Error(`"${part}" is not a page or range`);
      let a,b;if(m[3]){a=b=+m[3];}else{a=m[1]?+m[1]:1;b=m[2]?+m[2]:n;}
      if(a<1||b>n||a>b)throw new Error(`"${part}" is outside 1–${n}`);
      for(let p=a;p<=b;p++)if(!seen.has(p)){seen.add(p);out.push(p-1);}
    }
    return out;
  }
  const sync=()=>{
    const m=mode();$('rngrow').classList.toggle('hide',m==='each');
    $('rngl').textContent=m==='remove'?'Pages to remove':'Pages to keep, in this order';
    if(doc)$('go').textContent=m==='each'?`Split into ${plural(n,'PDF')} (ZIP)`:m==='remove'?'Remove pages & download':'Extract pages & download';
  };
  document.querySelectorAll('input[name=sm]').forEach(r=>r.addEventListener('change',sync));
  const open=async fs=>{
    file=fs[0];doc=null;$('res').classList.remove('hide');st('Opening…');$('go').disabled=true;
    try{doc=await openPdf(file);n=doc.getPageCount();$('info').textContent=`${file.name} – ${plural(n,'page')}`;st('');$('go').disabled=false;V.track('split-open');}
    catch(e){$('info').textContent='';st(`This file ${why(e)}.`);}
    sync();
  };
  V.onFiles({input:$('files'),drop:$('drop'),accept:isPdf,handler:open});
  V.takeShared().then(fs=>{fs=fs.filter(isPdf);if(fs.length){open(fs);V.clearShared();}});
  const pick=async idx=>{const L=await pdflib(),o=await L.PDFDocument.create();(await o.copyPages(doc,idx)).forEach(p=>o.addPage(p));return new Blob([await o.save()],{type:'application/pdf'});};
  $('go').onclick=async()=>{
    if(!doc)return;const m=mode(),base=V.base(file.name);
    let idx;
    try{
      if(m==='each')idx=[...Array(n).keys()];
      else{const sel=parse($('rng').value||'');if(!sel.length)throw new Error('Type the page numbers first, for example 1-3, 5');
        idx=m==='remove'?[...Array(n).keys()].filter(i=>!sel.includes(i)):sel;
        if(!idx.length)throw new Error('That would leave no pages');}
    }catch(e){st(e.message+'.');$('rng').focus();return;}
    $('go').disabled=true;st('Working…');
    try{
      if(m==='each'&&n>1){
        const files=[];for(const i of idx){st(`Page ${i+1} of ${n}…`);files.push({name:`${base}-page-${i+1}.pdf`,blob:await pick([i])});}
        await V.save(`${base}-${n}-pages.zip`,await V.zip(files));st(`Done: ${plural(n,'separate PDF')} in one ZIP file.`);
      }else{
        const blob=await pick(idx),name=`${base}-${m==='remove'?'edited':'pages'}.pdf`;
        await V.save(name,blob);st(`Done: ${name} – ${plural(idx.length,'page')}, ${V.fmt(blob.size)}.`);
      }
      V.track('split-download-'+m);V.done('split');
    }catch(e){console.error(e);st('Something went wrong. Please try again.');}
    finally{$('go').disabled=false;}
  };
  sync();
}
})();

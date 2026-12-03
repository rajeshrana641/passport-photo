/* Compress images to an exact size in KB. */
(function(){
'use strict';
const V=window.VPB,$=V.$,P=window.TOOL_PRESET||{};
const KEY='compress';
const q=new URLSearchParams(location.search);
// a landing page's own target wins; otherwise ?kb=, otherwise what this person used last time
let S=V.settings.get(KEY,{kb:100,fmt:'image/jpeg',mw:'',mh:''});
if('kb' in P)S.kb=P.kb;if(P.fmt)S.fmt=P.fmt;
if(q.has('kb')&&/^\d+$/.test(q.get('kb')))S.kb=+q.get('kb');
const remember=!('kb' in P); // landing pages do not overwrite the general tool's settings

let items=[],run=0;
const list=$('list');

function syncUI(){
  $('kb').value=S.kb||'';$('kb').placeholder='No limit';
  $('fmt').value=S.fmt;$('mw').value=S.mw;$('mh').value=S.mh;
  [...$('chips').children].forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.kb===(+S.kb||0))));
}
function readUI(){
  S.kb=Math.max(0,parseInt($('kb').value,10)||0);S.fmt=$('fmt').value;
  S.mw=$('mw').value?Math.max(16,parseInt($('mw').value,10)):'';S.mh=$('mh').value?Math.max(16,parseInt($('mh').value,10)):'';
  if(remember)V.settings.set(KEY,S);
}
let timer=null;
function changed(){readUI();syncUI();clearTimeout(timer);timer=setTimeout(processAll,350);}
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('kb').value=+b.dataset.kb||'';changed();});
['kb','mw','mh'].forEach(i=>$(i).addEventListener('input',changed));
$('fmt').addEventListener('change',changed);

function ext(t){return t==='image/webp'?'webp':'jpg';}
function outName(it,type){return V.base(it.file.name)+(S.kb?`-${S.kb}kb`:'')+'.'+ext(type);}

function row(it){
  const li=document.createElement('li');li.className='fitem';
  li.innerHTML='<img alt=""><div class="fi"><b></b><span class="meta"></span><span class="note"></span></div><button class="btn sec one" disabled>Download</button>';
  li.querySelector('b').textContent=it.file.name;
  li.querySelector('.meta').textContent=V.fmt(it.file.size)+' → working…';
  li.querySelector('.one').onclick=()=>{if(it.out){V.track('compress-download-one');V.save(it.out.name,it.out.blob);V.done('compress');}};
  it.li=li;list.appendChild(li);
}
async function processAll(){
  const my=++run;
  if(!items.length)return;
  let type=S.fmt,fell=false;
  if(type==='image/webp'&&!(await V.webpSupported())){type='image/jpeg';fell=true;}
  for(const it of items){
    if(my!==run)return;
    const meta=it.li.querySelector('.meta'),note=it.li.querySelector('.note');
    meta.textContent=V.fmt(it.file.size)+' → working…';note.textContent='';it.li.querySelector('.one').disabled=true;
    try{
      const im=await V.loadImage(it.file);
      if(my!==run)return;
      // a file already under the target should never come out bigger than it went in
      const cap=S.kb?(it.file.size<=S.kb*V.KB?it.file.size:S.kb*V.KB):0;
      const r=await V.encode(im.canvas,{type,maxBytes:cap,maxW:+S.mw||0,maxH:+S.mh||0,quality:S.kb?0.92:0.9});
      if(my!==run)return;
      if(it.url)URL.revokeObjectURL(it.url);
      it.url=URL.createObjectURL(r.blob);it.out={blob:r.blob,name:outName(it,type),w:r.w,h:r.h,ok:r.ok};
      it.li.querySelector('img').src=it.url;
      const pct=Math.round((1-r.blob.size/it.file.size)*100);
      meta.textContent=`${V.fmt(it.file.size)} → ${V.fmt(r.blob.size)} · ${r.w}×${r.h} px`+(pct>0?` · ${pct}% smaller`:'');
      note.textContent=S.kb?(r.blob.size<=S.kb*V.KB?(it.file.size<=S.kb*V.KB?`✓ Was already under ${S.kb} KB – made a little smaller anyway`:`✓ Under ${S.kb} KB`):`Could not get under ${S.kb} KB – try a larger limit`):'';
      note.classList.toggle('bad',!!S.kb&&r.blob.size>S.kb*V.KB);
      it.li.querySelector('.one').disabled=false;
    }catch(err){
      meta.textContent=V.fmt(it.file.size);note.textContent=err&&err.message||'Could not open this image.';note.classList.add('bad');it.out=null;
    }
  }
  if(my!==run)return;
  const done=items.filter(i=>i.out);
  $('all').textContent=done.length>1?`Download all (${done.length}) as ZIP`:'Download';
  $('all').disabled=!done.length;
  const files=done.map(i=>new File([i.out.blob],i.out.name,{type:i.out.blob.type}));
  $('shr').classList.toggle('hide',!files.length||!V.canShare(files));
  const tot=done.reduce((s,i)=>s+i.out.blob.size,0),orig=done.reduce((s,i)=>s+i.file.size,0);
  $('sum').textContent=(done.length?`${done.length} file${done.length>1?'s':''}: ${V.fmt(orig)} → ${V.fmt(tot)}. `:'')+
    (fell?'This browser cannot save WebP, so the files are JPG. ':'')+
    'Location (GPS) and camera details are removed from every file.';
}
function add(files){
  const imgs=files.filter(V.isImage);
  if(!imgs.length){$('st').textContent='Those files are not images. Choose JPG, PNG, WebP or HEIC files.';return;}
  V.track('compress-add');
  for(const f of imgs){const it={file:f};items.push(it);row(it);}
  $('res').classList.remove('hide');
  processAll();
  $('res').scrollIntoView({behavior:'smooth',block:'start'});
}
$('all').addEventListener('click',async()=>{
  const done=items.filter(i=>i.out);if(!done.length)return;
  if(done.length===1){V.track('compress-download');await V.save(done[0].out.name,done[0].out.blob);}
  else{V.track('compress-download-zip');const z=await V.zip(done.map(i=>({name:i.out.name,blob:i.out.blob})));await V.save(`compressed-${S.kb?S.kb+'kb-':''}${done.length}-images.zip`,z);}
  V.done('compress');
});
$('shr').addEventListener('click',()=>{
  const files=items.filter(i=>i.out).map(i=>new File([i.out.blob],i.out.name,{type:i.out.blob.type}));
  V.share(files,'compress');
});
$('clr').addEventListener('click',()=>{run++;items.forEach(i=>i.url&&URL.revokeObjectURL(i.url));items=[];list.innerHTML='';$('res').classList.add('hide');});

V.onFiles({input:$('files'),drop:$('drop'),handler:add});
syncUI();
V.takeShared().then(fs=>{if(fs.length){add(fs);V.clearShared();}});
})();

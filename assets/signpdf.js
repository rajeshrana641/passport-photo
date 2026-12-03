/* Sign a PDF: draw or photograph a signature, place it (and text such as the date) on the pages,
   and save the ORIGINAL PDF with the signature added – text stays sharp and searchable.
   pdf.js (to show pages) and pdf-lib (to write the PDF) load from this site only when needed. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const KEY='signpdf';
let S=V.settings.get(KEY,{col:'black'});
let pdfjs=null,doc=null,bytes=null,fname='document.pdf',pages=[],items=[],sig=null,saved=null;
const today=()=>new Date().toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const ink=()=>V.INK[S.col]||V.INK.black;
const rgb=a=>`rgb(${a[0]},${a[1]},${a[2]})`;

// ---------- signature: draw ----------
const pad=$('pad'),pg=pad.getContext('2d');let strokes=[],cur=null;
function sizePad(){const r=pad.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);pad.width=Math.max(1,Math.round(r.width*d));pad.height=Math.max(1,Math.round(r.height*d));redrawPad();}
function redrawPad(){
  pg.clearRect(0,0,pad.width,pad.height);
  pg.lineCap='round';pg.lineJoin='round';pg.strokeStyle=rgb(ink());pg.lineWidth=Math.max(2,pad.width/260);
  for(const s of strokes){
    pg.beginPath();const p=s.map(([x,y])=>[x*pad.width,y*pad.height]);
    pg.moveTo(p[0][0],p[0][1]);
    if(p.length===1)pg.lineTo(p[0][0]+0.1,p[0][1]);
    for(let i=1;i<p.length-1;i++){const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;pg.quadraticCurveTo(p[i][0],p[i][1],mx,my);}
    if(p.length>1)pg.lineTo(p[p.length-1][0],p[p.length-1][1]);
    pg.stroke();
  }
}
const padPt=e=>{const r=pad.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];};
pad.addEventListener('pointerdown',e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);cur=[padPt(e)];strokes.push(cur);redrawPad();});
pad.addEventListener('pointermove',e=>{if(!cur)return;cur.push(padPt(e));redrawPad();});
const padEnd=()=>{if(!cur)return;cur=null;fromPad();};
pad.addEventListener('pointerup',padEnd);pad.addEventListener('pointercancel',padEnd);
$('padclr').onclick=()=>{strokes=[];redrawPad();setSig(null);};
function fromPad(){
  // crop the drawing to its ink
  const w=pad.width,h=pad.height,a=pg.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(a[(y*w+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0){setSig(null);return;}
  const m=Math.round(pg.lineWidth*2);x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(w-1,x1+m);y1=Math.min(h-1,y1+m);
  const c=V.canvas(x1-x0+1,y1-y0+1);c.getContext('2d').drawImage(pad,x0,y0,c.width,c.height,0,0,c.width,c.height);
  setSig(c);
}

// ---------- signature: photo ----------
let photoSrc=null;
$('sigfile').addEventListener('change',async()=>{
  const f=$('sigfile').files[0];$('sigfile').value='';if(!f)return;
  try{photoSrc=(await V.loadImage(f,2000)).canvas;}catch(e){$('sst').textContent='Could not open this image.';return;}
  fromPhoto();
});
function fromPhoto(){
  if(!photoSrc)return;
  const c=V.extractInk(photoSrc,5,ink());
  $('sst').textContent=c?'':'No signature found – use dark ink on plain white paper.';
  setSig(c);
}

// ---------- current signature + remember on this device (opt-in) ----------
async function setSig(c){
  if(!c){sig=null;$('sigpv').classList.add('hide');sync();return;}
  const big=Math.max(c.width,c.height);if(big>900)c=V.scaled(c,c.width*900/big,c.height*900/big);
  const blob=await V.toBlob(c,'image/png');
  sig={canvas:c,blob,url:URL.createObjectURL(blob),w:c.width,h:c.height};
  const pv=$('sigpv');pv.width=c.width;pv.height=c.height;pv.getContext('2d').drawImage(c,0,0);pv.classList.remove('hide');
  if($('keep').checked)remember();
  sync();
}
function remember(){try{if(sig)localStorage.setItem('vpb.sigimg',sig.canvas.toDataURL('image/png'));}catch(e){}}
$('keep').addEventListener('change',()=>{
  if($('keep').checked){remember();V.track('signpdf-remember');}
  else{try{localStorage.removeItem('vpb.sigimg');}catch(e){}}
});
function restore(){
  let u=null;try{u=localStorage.getItem('vpb.sigimg');}catch(e){}
  if(!u)return;
  const im=new Image();im.onload=()=>{const c=V.canvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0);$('keep').checked=true;setSig(c);$('sst').textContent='Your saved signature is ready.';};im.src=u;
}
$('tdraw').onclick=()=>tab('draw');$('tphoto').onclick=()=>tab('photo');
function tab(t){
  $('tdraw').setAttribute('aria-pressed',String(t==='draw'));$('tphoto').setAttribute('aria-pressed',String(t==='photo'));
  $('pdraw').classList.toggle('hide',t!=='draw');$('pphoto').classList.toggle('hide',t!=='photo');
  if(t==='draw')requestAnimationFrame(sizePad);
}
$('col').value=S.col;
$('col').addEventListener('change',()=>{S.col=$('col').value;V.settings.set(KEY,S);redrawPad();if(strokes.length)fromPad();else if(photoSrc)fromPhoto();});
$('txt').value=today();

// ---------- open the PDF ----------
const base=p=>new URL(p,document.baseURI).href;
async function loadPdfjs(){
  if(pdfjs)return pdfjs;
  pdfjs=await import(base('vendor/pdfjs/pdf.min.js'));
  pdfjs.GlobalWorkerOptions.workerSrc=base('vendor/pdfjs/pdf.worker.min.js');
  return pdfjs;
}
async function open(f){
  if(!f)return;
  if(!/pdf$/i.test(f.type)&&!/\.pdf$/i.test(f.name||'')){$('st').textContent='Please choose a PDF file.';$('res').classList.remove('hide');return;}
  V.track('signpdf-open');
  fname=f.name||'document.pdf';items=[];saved=null;
  $('res').classList.remove('hide');$('pages').innerHTML='';$('st').textContent='Opening…';
  try{
    bytes=new Uint8Array(await f.arrayBuffer());
    const lib=await loadPdfjs();
    // pdf.js gets a copy: it may transfer the buffer to its worker
    doc=await lib.getDocument({data:bytes.slice(),isEvalSupported:false,enableXfa:false}).promise;
  }catch(e){
    doc=null;
    $('st').textContent=e&&e.name==='PasswordException'?'This PDF is password-protected. Remove the password first (for example by printing it to a new PDF), then try again.':'This file could not be opened as a PDF.';
    return;
  }
  pages=[];
  const box=$('pages');
  for(let i=1;i<=doc.numPages;i++){
    const page=await doc.getPage(i),vp=page.getViewport({scale:1});
    const el=document.createElement('div');el.className='pg';el.style.aspectRatio=vp.width+'/'+vp.height;el.dataset.i=i-1;
    el.innerHTML=`<canvas aria-label="Page ${i}"></canvas><span class="pgn">Page ${i} of ${doc.numPages}</span>`;
    box.appendChild(el);pages.push({page,vp,el,drawn:false});
    io.observe(el);
  }
  $('st').textContent=`${doc.numPages} page${doc.numPages>1?'s':''}. Scroll to the page, then tap “+ Signature” or “+ Text”. Drag to move, drag the corner dot to resize.`;
  sync();
  $('res').scrollIntoView({behavior:'smooth',block:'start'});
}
// draw pages only when they come near the screen (fast with long PDFs)
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)draw(+e.target.dataset.i);}),{rootMargin:'800px 0px'});
async function draw(i){
  const p=pages[i];if(!p||p.drawn)return;p.drawn=true;
  const c=p.el.querySelector('canvas'),w=p.el.clientWidth||600,d=Math.min(2,window.devicePixelRatio||1);
  const vp=p.page.getViewport({scale:Math.min(3,w*d/p.vp.width)});
  c.width=Math.round(vp.width);c.height=Math.round(vp.height);
  try{await p.page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;}catch(e){p.drawn=false;}
}

// ---------- items on the pages ----------
function visiblePage(){
  let best=0,bestA=-1;const vh=window.innerHeight;
  pages.forEach((p,i)=>{const r=p.el.getBoundingClientRect(),a=Math.max(0,Math.min(vh,r.bottom)-Math.max(0,r.top));if(a>bestA){bestA=a;best=i;}});
  return best;
}
function textImage(t){
  const fs=96,c=V.canvas(10,10),g=c.getContext('2d');g.font=`600 ${fs}px Inter,Arial,sans-serif`;
  const w=Math.ceil(g.measureText(t).width)+16;c.width=w;c.height=Math.round(fs*1.3);
  const g2=c.getContext('2d');g2.font=`600 ${fs}px Inter,Arial,sans-serif`;g2.fillStyle=rgb(ink());g2.textBaseline='middle';g2.fillText(t,8,c.height/2);
  return c;
}
async function addItem(kind){
  if(!doc)return;
  let src;
  if(kind==='sig'){if(!sig){$('sst').textContent='Draw or add your signature first.';$('sigbox').scrollIntoView({behavior:'smooth',block:'center'});return;}src=sig;}
  else{const t=$('txt').value.trim();if(!t){$('txt').focus();return;}const c=textImage(t),b=await V.toBlob(c,'image/png');src={canvas:c,blob:b,url:URL.createObjectURL(b),w:c.width,h:c.height};}
  const i=visiblePage(),p=pages[i],ar=p.vp.width/p.vp.height;
  // width as share of the page: signatures ~30%, text by its height (~2.2% of page height)
  let fw=kind==='sig'?0.3:Math.min(0.6,(0.022/ (src.h/src.w))/ar),fh=fw*ar*src.h/src.w;
  // centre of the part of the page on screen
  const r=p.el.getBoundingClientRect(),vy=(Math.max(0,r.top)+Math.min(window.innerHeight,r.bottom))/2;
  let fx=0.5-fw/2,fy=(vy-r.top)/r.height-fh/2;fy=Math.max(0,Math.min(1-fh,fy));
  const it={page:i,fx,fy,fw,fh,src};items.push(it);mount(it);changed();
  V.track('signpdf-add-'+kind);
}
function mount(it){
  const el=document.createElement('div');el.className='item';el.tabIndex=0;el.setAttribute('aria-label','Placed item. Drag to move.');
  el.innerHTML='<img alt=""><button class="del" aria-label="Remove">×</button><span class="rs" aria-hidden="true"></span>';
  el.querySelector('img').src=it.src.url;it.el=el;place(it);pages[it.page].el.appendChild(el);
  el.querySelector('.del').onclick=e=>{e.stopPropagation();el.remove();items=items.filter(x=>x!==it);changed();};
  let mode=null,start=null;
  el.addEventListener('pointerdown',e=>{
    if(e.target.closest('.del'))return;
    e.preventDefault();el.setPointerCapture(e.pointerId);
    mode=e.target.classList.contains('rs')?'size':'move';
    const r=pages[it.page].el.getBoundingClientRect();start={x:e.clientX,y:e.clientY,fx:it.fx,fy:it.fy,fw:it.fw,fh:it.fh,W:r.width,H:r.height};
  });
  el.addEventListener('pointermove',e=>{
    if(!mode)return;const dx=(e.clientX-start.x)/start.W,dy=(e.clientY-start.y)/start.H;
    if(mode==='move'){it.fx=Math.max(-it.fw/2,Math.min(1-it.fw/2,start.fx+dx));it.fy=Math.max(-it.fh/2,Math.min(1-it.fh/2,start.fy+dy));}
    else{const k=Math.max(0.03/start.fw,(start.fw+dx)/start.fw);it.fw=Math.min(1,start.fw*k);it.fh=start.fh*it.fw/start.fw;}
    place(it);
  });
  const end=()=>{if(mode){mode=null;changed();}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  // keyboard: arrows move, +/- resize, Delete removes
  el.addEventListener('keydown',e=>{
    const s=0.01,k={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key];
    if(k){it.fx+=k[0];it.fy+=k[1];}
    else if(e.key==='+'||e.key==='='){it.fw*=1.1;it.fh*=1.1;}
    else if(e.key==='-'){it.fw/=1.1;it.fh/=1.1;}
    else if(e.key==='Delete'||e.key==='Backspace'){el.querySelector('.del').click();return;}
    else return;
    e.preventDefault();place(it);changed();
  });
}
function place(it){const s=it.el.style;s.left=it.fx*100+'%';s.top=it.fy*100+'%';s.width=it.fw*100+'%';s.height=it.fh*100+'%';}
$('addsig').onclick=()=>addItem('sig');$('addtxt').onclick=()=>addItem('txt');
function changed(){saved=null;sync();}
function sync(){
  $('addsig').disabled=!doc;$('addtxt').disabled=!doc;$('save').disabled=!doc||!items.length;
  $('shr').classList.toggle('hide',!doc||!items.length||!V.canShare([new File(['x'],'x.pdf',{type:'application/pdf'})]));
}

// ---------- save: add images to the original PDF ----------
let pdflib=null;
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
async function build(){
  if(saved)return saved;
  if(!pdflib){await loadScript('vendor/pdf-lib.min.js');pdflib=window.PDFLib;}
  const out=await pdflib.PDFDocument.load(bytes,{updateMetadata:false});
  const cache=new Map();
  for(const it of items){
    let img=cache.get(it.src);
    if(!img){img=await out.embedPng(new Uint8Array(await it.src.blob.arrayBuffer()));cache.set(it.src,img);}
    const p=pages[it.page],vp=p.vp,page=out.getPage(it.page);
    const rot=((page.getRotation().angle%360)+360)%360;
    // bottom-left corner as seen on screen, in the page's own coordinates
    const [x,y]=vp.convertToPdfPoint(it.fx*vp.width,(it.fy+it.fh)*vp.height);
    page.drawImage(img,{x,y,width:it.fw*vp.width,height:it.fh*vp.height,rotate:pdflib.degrees(rot)});
  }
  const b=new Blob([await out.save()],{type:'application/pdf'});
  saved={blob:b,name:V.base(fname)+'-signed.pdf'};
  return saved;
}
$('save').addEventListener('click',async()=>{
  if(!items.length)return;
  $('save').disabled=true;const t=$('save').innerHTML;$('save').textContent='Saving…';
  try{const s=await build();V.track('signpdf-download');await V.save(s.name,s.blob);V.done('signpdf');
    $('st').textContent=`Saved ${s.name} (${V.fmt(s.blob.size)}). The original text is kept – only your signature${items.length>1?'s were':' was'} added.`;}
  catch(e){$('st').textContent='This PDF could not be saved'+(/encrypt/i.test(String(e&&e.message))?' because it is encrypted. Remove the protection first, then try again.':'. Try another copy of the file.');}
  $('save').innerHTML=t;sync();
});
$('shr').addEventListener('click',async()=>{try{const s=await build();V.share([new File([s.blob],s.name,{type:'application/pdf'})],'signpdf');}catch(e){}});

V.onFiles({input:$('files'),drop:$('drop'),accept:f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name||''),handler:fs=>open(fs[0])});
window.addEventListener('resize',()=>{if(!$('pdraw').classList.contains('hide'))sizePad();});
tab('draw');restore();sync();
V.takeShared().then(fs=>{const f=fs.find(x=>/pdf$/i.test(x.type)||/\.pdf$/i.test(x.name));if(f){open(f);V.clearShared();}});
})();

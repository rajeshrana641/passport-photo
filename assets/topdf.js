/* Photos and scans to one PDF, optionally under a size limit. */
(function(){
'use strict';
const V=window.VPB,$=V.$,P=window.TOOL_PRESET||{};
const KEY='topdf';
const letterRegion=/-(US|CA|MX|PH|CL|CO|VE|GT|CR|PA|DO|PR|SV)$/i.test(navigator.language||'');
let S=V.settings.get(KEY,{page:letterRegion?'letter':'a4',mar:'1',look:'color',kb:0});
if('kb' in P)S.kb=P.kb;
const remember=!('kb' in P);
const DPI=150,MAXSIDE=2600;
let items=[],pdf=null,busy=false;
const list=$('list');

function syncUI(){$('page').value=S.page;$('mar').value=S.mar;$('look').value=S.look;$('kb').value=String(S.kb);}
function readUI(){S={page:$('page').value,mar:$('mar').value,look:$('look').value,kb:+$('kb').value};if(remember)V.settings.set(KEY,S);}
['page','mar','look','kb'].forEach(i=>$(i).addEventListener('change',()=>{readUI();stale();}));
function stale(){pdf=null;$('outc').classList.add('hide');}

// ---------- page list ----------
function render(){
  list.innerHTML='';
  items.forEach((it,i)=>{
    const li=document.createElement('li');li.className='page';li.dataset.i=i;
    li.innerHTML=`<span class="handle" aria-hidden="true" title="Drag to reorder">⠿</span><div class="th"><img alt="Page ${i+1}" style="transform:rotate(${it.rot}deg)"></div>
      <span class="pn">${i+1}</span>
      <div class="pacts"><button class="ic" data-a="up" aria-label="Move page ${i+1} up"${i?'':' disabled'}>↑</button><button class="ic" data-a="down" aria-label="Move page ${i+1} down"${i<items.length-1?'':' disabled'}>↓</button><button class="ic" data-a="rot" aria-label="Rotate page ${i+1}">⟳</button><button class="ic" data-a="del" aria-label="Remove page ${i+1}">✕</button></div>`;
    li.querySelector('img').src=it.thumb;
    list.appendChild(li);
  });
  $('cnt').textContent=items.length?`(${items.length})`:'';
  $('res').classList.toggle('hide',!items.length);
}
list.addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]');if(!b)return;
  const i=+b.closest('li').dataset.i,a=b.dataset.a;
  if(a==='up'&&i>0)[items[i-1],items[i]]=[items[i],items[i-1]];
  if(a==='down'&&i<items.length-1)[items[i+1],items[i]]=[items[i],items[i+1]];
  if(a==='rot')items[i].rot=(items[i].rot+90)%360;
  if(a==='del'){URL.revokeObjectURL(items[i].thumb);items.splice(i,1);}
  stale();render();
  const again=list.querySelector(`li[data-i="${Math.min(i+(a==='down'?1:a==='up'?-1:0),items.length-1)}"] button[data-a="${a}"]`);if(again&&!again.disabled)again.focus();
});
// drag to reorder (pointer events: works with touch, mouse and pen)
let drag=null;
list.addEventListener('pointerdown',e=>{
  const h=e.target.closest('.handle');if(!h)return;
  e.preventDefault();const li=h.closest('li');drag={li};li.classList.add('dragging');
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
});
function move(e){
  if(!drag)return;
  const el=document.elementFromPoint(e.clientX,e.clientY),over=el&&el.closest('li.page');
  if(!over||over===drag.li||over.parentNode!==list)return;
  const r=over.getBoundingClientRect(),after=(e.clientY>r.top+r.height/2)||(e.clientX>r.left+r.width/2&&e.clientY>r.top);
  list.insertBefore(drag.li,after?over.nextSibling:over);
}
function end(){
  if(!drag)return;
  window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);
  const order=[...list.children].map(li=>+li.dataset.i);
  if(order.some((v,i)=>v!==i)){items=order.map(i=>items[i]);stale();}
  drag=null;render();
}

async function add(files){
  const imgs=files.filter(V.isImage);
  if(!imgs.length)return;
  V.track('pdf-add');
  $('res').classList.remove('hide');
  for(const f of imgs){
    try{
      const im=await V.loadImage(f,MAXSIDE),t=V.scaled(im.canvas,Math.round(im.canvas.width*Math.min(1,240/Math.max(im.canvas.width,im.canvas.height))),Math.round(im.canvas.height*Math.min(1,240/Math.max(im.canvas.width,im.canvas.height))),'#fff');
      const tb=await V.toBlob(t,'image/jpeg',0.8);
      items.push({file:f,rot:0,w:im.canvas.width,h:im.canvas.height,thumb:URL.createObjectURL(tb)});
    }catch(e){alertMsg(`Could not open ${f.name}.`);}
    stale();render();
  }
  $('res').scrollIntoView({behavior:'smooth',block:'start'});
}
function alertMsg(t){$('outc').classList.remove('hide');$('meta').textContent=t;}

// ---------- the "scan" look: even out shadows, white paper, dark text ----------
function look(c,mode){
  if(mode==='color')return c;
  const w=c.width,h=c.height,g=c.getContext('2d'),d=g.getImageData(0,0,w,h),a=d.data,n=w*h,L=new Float32Array(n);
  for(let i=0,j=0;i<n;i++,j+=4)L[i]=0.299*a[j]+0.587*a[j+1]+0.114*a[j+2];
  let out=L;
  if(mode==='scan'){
    const B=Math.max(8,Math.round(Math.max(w,h)/28)),gw=Math.ceil(w/B),gh=Math.ceil(h/B),grid=new Float32Array(gw*gh),st=Math.max(1,B>>3);
    const all=[];
    for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
      const s=[];
      for(let y=gy*B;y<Math.min(h,(gy+1)*B);y+=st)for(let x=gx*B;x<Math.min(w,(gx+1)*B);x+=st)s.push(L[y*w+x]);
      s.sort((p,q)=>p-q);const v=s[Math.floor(s.length*0.9)]||255;grid[gy*gw+gx]=v;all.push(v);
    }
    all.sort((p,q)=>p-q);const paper=all[Math.floor(all.length*0.9)]||255;
    for(let i=0;i<grid.length;i++)grid[i]=Math.max(grid[i],paper*0.6,1);
    out=new Float32Array(n);
    for(let y=0;y<h;y++){
      const fy=Math.min(gh-1,Math.max(0,(y+0.5)/B-0.5)),y0=Math.floor(fy),y1=Math.min(gh-1,y0+1),ty=fy-y0;
      for(let x=0;x<w;x++){
        const fx=Math.min(gw-1,Math.max(0,(x+0.5)/B-0.5)),x0=Math.floor(fx),x1=Math.min(gw-1,x0+1),tx=fx-x0;
        const bg=(grid[y0*gw+x0]*(1-tx)+grid[y0*gw+x1]*tx)*(1-ty)+(grid[y1*gw+x0]*(1-tx)+grid[y1*gw+x1]*tx)*ty;
        const v=L[y*w+x]/bg; // 1 = paper
        const t=Math.min(1,Math.max(0,(v-0.25)/(0.9-0.25)));
        out[y*w+x]=255*Math.pow(t,1.6);
      }
    }
  }
  for(let i=0,j=0;i<n;i++,j+=4){a[j]=a[j+1]=a[j+2]=out[i];}
  g.putImageData(d,0,0);return c;
}

function rotated(src,deg){
  if(!deg)return src;
  const s=deg%180!==0,c=V.canvas(s?src.height:src.width,s?src.width:src.height),g=c.getContext('2d');
  g.translate(c.width/2,c.height/2);g.rotate(deg*Math.PI/180);g.drawImage(src,-src.width/2,-src.height/2);return c;
}
// page layout in PDF points for an image of iw×ih pixels
function layout(iw,ih){
  let pw,ph;
  const m=S.mar==='1'?28.35:0; // 10 mm
  if(S.page==='fit'){const k=842/Math.max(iw,ih);pw=iw*k+2*m;ph=ih*k+2*m;}
  else{[pw,ph]=V.PAGE[S.page];if(iw>ih)[pw,ph]=[ph,pw];}
  const k=Math.min((pw-2*m)/iw,(ph-2*m)/ih),w=iw*k,h=ih*k;
  // pixels needed for DPI at the printed size, never more than the photo has
  const px=Math.min(1,(w/72*DPI)/iw);
  return {pw,ph,w,h,x:(pw-w)/2,y:(ph-h)/2,ow:Math.max(1,Math.round(iw*px)),oh:Math.max(1,Math.round(ih*px))};
}

async function build(scale){
  const target=S.kb*V.KB,pages=[];
  const geo=items.map(it=>{const r=it.rot%180!==0;return layout(r?it.h:it.w,r?it.w:it.h);});
  const area=geo.reduce((s,g)=>s+g.ow*g.oh,0);
  const room=target?Math.max(2000*items.length,(target-V.PDF_OVERHEAD(items.length))*scale):0;
  for(let i=0;i<items.length;i++){
    $('meta').textContent=`Preparing page ${i+1} of ${items.length}…`;
    const it=items[i],g=geo[i],im=await V.loadImage(it.file,MAXSIDE);
    let c=rotated(im.canvas,it.rot);
    c=V.scaled(c,g.ow,g.oh,'#ffffff');
    c=look(c,S.look);
    let blob;
    if(target){const r=await V.encode(c,{type:'image/jpeg',maxBytes:Math.floor(room*g.ow*g.oh/area),quality:0.85});blob=r.blob;}
    else blob=await V.toBlob(c,'image/jpeg',S.look==='color'?0.85:0.8);
    pages.push({jpeg:blob,pw:g.pw,ph:g.ph,x:g.x,y:g.y,w:g.w,h:g.h});
  }
  return V.makePdf(pages,'Document');
}

$('go').addEventListener('click',async()=>{
  if(!items.length||busy)return;
  busy=true;$('go').disabled=true;$('outc').classList.remove('hide');$('dl').disabled=true;$('shr').classList.add('hide');
  try{
    let scale=1,b=await build(scale);
    for(let k=0;S.kb&&b.size>S.kb*V.KB&&k<3;k++){scale*=Math.max(0.5,(S.kb*V.KB/b.size)*0.95);b=await build(scale);}
    const name=`${S.look==='scan'?'scan':'document'}-${new Date().toISOString().slice(0,10)}.pdf`;
    pdf={blob:b,name};
    const ok=!S.kb||b.size<=S.kb*V.KB;
    $('meta').textContent=`${items.length} page${items.length>1?'s':''} · ${V.fmt(b.size)}`+(S.kb?(ok?` · ✓ under ${V.fmt(S.kb*V.KB)}`:` · could not get under ${V.fmt(S.kb*V.KB)} – remove a page or allow a larger size`):'');
    $('dl').disabled=false;
    $('shr').classList.toggle('hide',!V.canShare([new File([b],name,{type:'application/pdf'})]));
    V.track('pdf-made');
    $('outc').scrollIntoView({behavior:'smooth',block:'nearest'});
  }catch(e){$('meta').textContent='Something went wrong making the PDF. Try fewer or smaller pages.';}
  busy=false;$('go').disabled=false;
});
$('dl').addEventListener('click',()=>{if(!pdf)return;V.track('pdf-download');V.save(pdf.name,pdf.blob);V.done('pdf');});
$('shr').addEventListener('click',()=>{if(pdf)V.share([new File([pdf.blob],pdf.name,{type:'application/pdf'})],'pdf');});
$('clr').addEventListener('click',()=>{items.forEach(i=>URL.revokeObjectURL(i.thumb));items=[];stale();render();});

V.onFiles({input:$('files'),drop:$('drop'),handler:add});
syncUI();
V.takeShared().then(fs=>{if(fs.length){add(fs);V.clearShared();}});
})();

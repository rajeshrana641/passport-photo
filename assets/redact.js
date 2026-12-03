/* Redact: drag boxes over ID numbers, addresses or faces; save a flattened copy. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const KEY='redact';
let S=V.settings.get(KEY,{out:'jpg',kb:0});S.mode='black'; // always start with the safest cover
let files=[],cur=0,view=null,drawing=null,outBlobs=null,gen=0,prep=null,pending=null;
const cv=$('cv');

function syncUI(){$('mode').value=S.mode;$('out').value=S.out;$('kb').value=String(S.kb);}
function readUI(){S={mode:$('mode').value,out:$('out').value,kb:+$('kb').value};V.settings.set(KEY,{out:S.out,kb:S.kb});}
['mode','out','kb'].forEach(i=>$(i).addEventListener('change',()=>{readUI();changed();}));

// cover one box (pixel coords) on a canvas
function cover(g,c,b){
  const x=Math.round(b.x*c.width),y=Math.round(b.y*c.height),w=Math.max(1,Math.round(b.w*c.width)),h=Math.max(1,Math.round(b.h*c.height));
  if(b.mode==='pix'){
    const blk=Math.max(6,Math.round(Math.max(w,h)/8)),sw=Math.max(1,Math.ceil(w/blk)),sh=Math.max(1,Math.ceil(h/blk));
    const t=V.canvas(sw,sh),tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(c,x,y,w,h,0,0,sw,sh);
    g.save();g.imageSmoothingEnabled=false;g.drawImage(t,0,0,sw,sh,x,y,w,h);g.restore();
  }else{g.fillStyle=b.mode==='white'?'#ffffff':'#000000';g.fillRect(x,y,w,h);}
}
function apply(c,boxes){const g=c.getContext('2d');boxes.forEach(b=>cover(g,c,b));return c;}
function flat(src,maxSide){const r=Math.min(1,maxSide/Math.max(src.width,src.height));return V.scaled(src,src.width*r,src.height*r,'#ffffff');}

function draw(){
  if(!view)return;
  const c=apply(flat(view,1400),files[cur].boxes);
  cv.width=c.width;cv.height=c.height;
  const g=cv.getContext('2d');g.drawImage(c,0,0);
  g.lineWidth=2;g.setLineDash([6,4]);
  files[cur].boxes.forEach(b=>{g.strokeStyle='#0f7f81';g.strokeRect(b.x*cv.width,b.y*cv.height,b.w*cv.width,b.h*cv.height);});
  if(drawing){g.strokeStyle='#c0182b';const r=norm(drawing);g.strokeRect(r.x*cv.width,r.y*cv.height,r.w*cv.width,r.h*cv.height);}
  g.setLineDash([]);
}
const norm=d=>({x:Math.min(d.x0,d.x1),y:Math.min(d.y0,d.y1),w:Math.abs(d.x1-d.x0),h:Math.abs(d.y1-d.y0)});
const pt=e=>{const r=cv.getBoundingClientRect();return [Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))];};
cv.addEventListener('pointerdown',e=>{
  if(!view)return;e.preventDefault();cv.setPointerCapture(e.pointerId);
  const [x,y]=pt(e);drawing={x0:x,y0:y,x1:x,y1:y};
});
cv.addEventListener('pointermove',e=>{if(!drawing)return;const [x,y]=pt(e);drawing.x1=x;drawing.y1=y;draw();});
const finish=e=>{
  if(!drawing)return;
  const r=norm(drawing),bx=files[cur].boxes;drawing=null;
  const px=Math.max(r.w*cv.clientWidth,r.h*cv.clientHeight);
  if(px<8){ // a tap: remove the box under the finger
    const [x,y]=pt(e),i=bx.map((b,k)=>[b,k]).reverse().find(([b])=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
    if(i)bx.splice(i[1],1);
  }else bx.push(Object.assign(r,{mode:S.mode}));
  changed();
};
cv.addEventListener('pointerup',finish);cv.addEventListener('pointercancel',()=>{drawing=null;draw();});

$('undo').onclick=()=>{if(files[cur]){files[cur].boxes.pop();changed();}};
$('clear').onclick=()=>{if(files[cur]){files[cur].boxes=[];changed();}};
$('prev').onclick=()=>show((cur-1+files.length)%files.length);
$('next').onclick=()=>show((cur+1)%files.length);

function changed(){
  outBlobs=null;gen++;draw();
  const n=files.reduce((s,f)=>s+f.boxes.length,0);
  $('go').disabled=!n;
  $('st').textContent=n?`${n} area${n>1?'s':''} covered.`:(files.length?'Drag across the parts you want to hide.':'');
  clearTimeout(prep);if(n)prep=setTimeout(()=>ensure().catch(()=>{}),700);
}
async function show(i){
  cur=i;
  try{view=(await V.loadImage(files[i].file,1400)).canvas;}catch(e){view=null;$('st').textContent=`Could not open ${files[i].file.name}.`;}
  $('pvn').textContent=`${i+1} of ${files.length}`;
  $('pvnav').classList.toggle('hide',files.length<2);
  draw();
}
function add(fs){
  const imgs=fs.filter(V.isImage);if(!imgs.length)return;
  V.track('redact-add');
  files=files.concat(imgs.map(f=>({file:f,boxes:[]})));
  $('ed').classList.remove('hide');$('drop').classList.add('small');
  show(files.length-imgs.length).then(changed);
}

async function makeAll(){
  const n=files.length,out=[],pages=[],pdfMode=S.out==='pdf';
  const budget=S.kb?(pdfMode?(S.kb*V.KB-V.PDF_OVERHEAD(n))/n:S.kb*V.KB):0;
  const letter=/-(US|CA|MX|PH)$/i.test(navigator.language||'');
  for(let i=0;i<n;i++){
    $('st').textContent=`Preparing ${i+1} of ${n}…`;
    const im=await V.loadImage(files[i].file,3000),c=apply(flat(im.canvas,pdfMode?2000:3000),files[i].boxes);
    const r=budget?await V.encode(c,{type:'image/jpeg',maxBytes:Math.floor(budget),quality:0.9}):{blob:await V.toBlob(c,'image/jpeg',0.9)};
    if(pdfMode){
      let [pw,ph]=V.PAGE[letter?'letter':'a4'];if(c.width>c.height)[pw,ph]=[ph,pw];
      const m=36,k=Math.min((pw-2*m)/c.width,(ph-2*m)/c.height,72/150),w=c.width*k,h=c.height*k;
      pages.push({jpeg:r.blob,pw,ph,w,h,x:(pw-w)/2,y:ph-m-h});
    }else out.push({name:V.base(files[i].file.name)+'-redacted.jpg',blob:r.blob});
  }
  if(pdfMode)return [{name:'redacted-document.pdf',blob:await V.makePdf(pages,'Redacted document')}];
  return out;
}
async function ensure(){
  if(outBlobs)return outBlobs;
  const my=gen;
  if(!pending||pending.gen!==my)pending={gen:my,p:makeAll()};
  const res=await pending.p;
  if(my!==gen)return ensure();
  outBlobs=res;
  const tot=res.reduce((s,f)=>s+f.blob.size,0),n=files.reduce((s,f)=>s+f.boxes.length,0);
  $('st').textContent=`${n} area${n>1?'s':''} covered · ${res.length>1?res.length+' files, ':''}${V.fmt(tot)}. The covered parts are gone from the saved file – not just hidden.`;
  $('shr').classList.toggle('hide',!V.canShare(res.map(f=>new File([f.blob],f.name,{type:f.blob.type}))));
  return res;
}
$('go').addEventListener('click',async()=>{
  if($('go').disabled)return;
  const o=await ensure();
  V.track('redact-download-'+S.out);
  if(o.length===1)await V.save(o[0].name,o[0].blob);
  else await V.save(`redacted-${o.length}-images.zip`,await V.zip(o));
  V.done('redact');
});
$('shr').addEventListener('click',async()=>{const o=await ensure();V.share(o.map(f=>new File([f.blob],f.name,{type:f.blob.type})),'redact');});

V.onFiles({input:$('files'),drop:$('drop'),handler:add});
syncUI();
V.takeShared().then(fs=>{if(fs.length){add(fs);V.clearShared();}});
})();

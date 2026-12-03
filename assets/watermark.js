/* Watermark a copy of an ID document: "For ABC Bank KYC only – 3 Dec 2026", repeated across the whole image. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const KEY='watermark';
let S=V.settings.get(KEY,{date:'1',col:'#555555',op:35,sz:4.5,out:'jpg',kb:0}); // the "who" text is never stored
let files=[],cur=0,view=null,custom=false,outBlobs=null;
const pv=$('pv');
const today=()=>new Date().toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});

function autoText(){
  const who=$('who').value.trim();
  return (who?`For ${who} only`:'Copy for verification only')+($('date').value==='1'?` – ${today()}`:'');
}
function syncUI(){$('date').value=S.date;$('col').value=S.col;$('op').value=S.op;$('sz').value=S.sz;$('out').value=S.out;$('kb').value=String(S.kb);$('txt').value=autoText();}
function readUI(){S={date:$('date').value,col:$('col').value,op:+$('op').value,sz:+$('sz').value,out:$('out').value,kb:+$('kb').value};V.settings.set(KEY,S);}
['who','date'].forEach(i=>$(i).addEventListener('input',()=>{if(!custom)$('txt').value=autoText();readUI();draw();}));
$('date').addEventListener('change',()=>{if(!custom)$('txt').value=autoText();readUI();draw();});
$('txt').addEventListener('input',()=>{custom=$('txt').value.trim()!=='';if(!custom)$('txt').value=autoText();draw();});
['col','op','sz','out','kb'].forEach(i=>$(i).addEventListener('input',()=>{readUI();draw();}));
['out','kb'].forEach(i=>$(i).addEventListener('change',()=>{readUI();}));

// draw the repeated diagonal text over a canvas of any size
function stamp(c){
  const W=c.width,H=c.height,g=c.getContext('2d'),text=$('txt').value.trim()||autoText();
  const fs=Math.max(10,Math.round(Math.sqrt(W*H)*S.sz/100));
  g.save();g.translate(W/2,H/2);g.rotate(-Math.PI/6);
  g.font=`600 ${fs}px Inter,Arial,sans-serif`;g.textBaseline='middle';
  const tw=g.measureText(text).width,gapX=fs*2.2,stepY=fs*2.8,D=Math.hypot(W,H)/2+tw;
  g.globalAlpha=S.op/100;g.fillStyle=S.col;
  g.lineWidth=Math.max(1,fs/14);g.strokeStyle='rgba(255,255,255,.55)';
  let row=0;
  for(let y=-D;y<=D;y+=stepY,row++){
    for(let x=-D-(row%2?(tw+gapX)/2:0);x<=D;x+=tw+gapX){g.strokeText(text,x,y);g.fillText(text,x,y);}
  }
  g.restore();return c;
}
function flat(src,maxSide){
  const r=Math.min(1,(maxSide||1e9)/Math.max(src.width,src.height));
  return V.scaled(src,src.width*r,src.height*r,'#ffffff');
}
async function show(i){
  cur=i;
  try{const im=await V.loadImage(files[i],1400);view=im.canvas;}catch(e){view=null;$('st').textContent=`Could not open ${files[i].name}.`;}
  $('pvn').textContent=`${i+1} of ${files.length}`;
  $('pvnav').classList.toggle('hide',files.length<2);
  draw();
}
let prep=null,gen=0;
function draw(){
  outBlobs=null;gen++;
  if(!view)return;
  const c=flat(view,1400);stamp(c);
  pv.width=c.width;pv.height=c.height;pv.getContext('2d').drawImage(c,0,0);
  // get the files ready in the background, so Download and Share respond at once
  clearTimeout(prep);prep=setTimeout(()=>ensure().catch(()=>{}),700);
}
$('prev').onclick=()=>show((cur-1+files.length)%files.length);
$('next').onclick=()=>show((cur+1)%files.length);

function add(fs){
  const imgs=fs.filter(V.isImage);if(!imgs.length)return;
  V.track('watermark-add');
  files=files.concat(imgs);
  pv.classList.remove('hide');$('drop').classList.add('small');$('go').disabled=false;
  $('st').textContent=files.length>1?`${files.length} images – each one gets the watermark.`:'';
  show(files.length-imgs.length);
}

async function makeAll(){
  const type='image/jpeg',n=files.length,out=[],pages=[];
  const pdfMode=S.out==='pdf',budget=S.kb?(pdfMode?(S.kb*V.KB-V.PDF_OVERHEAD(n))/n:S.kb*V.KB):0;
  const letter=/-(US|CA|MX|PH)$/i.test(navigator.language||'');
  for(let i=0;i<n;i++){
    $('st').textContent=`Stamping ${i+1} of ${n}…`;
    const im=await V.loadImage(files[i],3000),c=stamp(flat(im.canvas,pdfMode?2000:3000));
    const r=budget?await V.encode(c,{type,maxBytes:Math.floor(budget),quality:0.9}):{blob:await V.toBlob(c,type,0.9)};
    if(pdfMode){
      let [pw,ph]=V.PAGE[letter?'letter':'a4'];if(c.width>c.height)[pw,ph]=[ph,pw];
      const m=36,k=Math.min((pw-2*m)/c.width,(ph-2*m)/c.height,72/150),w=c.width*k,h=c.height*k;
      pages.push({jpeg:r.blob,pw,ph,w,h,x:(pw-w)/2,y:ph-m-h});
    }else out.push({name:V.base(files[i].name)+'-watermarked.jpg',blob:r.blob});
  }
  if(pdfMode)return [{name:'id-copy-watermarked.pdf',blob:await V.makePdf(pages,$('txt').value)}];
  return out;
}
let pending=null;
async function ensure(){
  if(outBlobs)return outBlobs;
  const my=gen;
  if(!pending||pending.gen!==my)pending={gen:my,p:makeAll()};
  const res=await pending.p;
  if(my!==gen)return ensure(); // settings changed while working
  outBlobs=res;
  const tot=outBlobs.reduce((s,f)=>s+f.blob.size,0);
  $('st').textContent=`${outBlobs.length>1?outBlobs.length+' files, ':''}${V.fmt(tot)}. The watermark is part of the picture – it cannot be removed as a layer.`;
  const fl=outBlobs.map(f=>new File([f.blob],f.name,{type:f.blob.type}));
  $('shr').classList.toggle('hide',!V.canShare(fl));
  return outBlobs;
}
$('go').addEventListener('click',async()=>{
  if(!files.length)return;
  const o=await ensure();
  V.track('watermark-download-'+S.out);
  if(o.length===1)await V.save(o[0].name,o[0].blob);
  else await V.save(`watermarked-${o.length}-images.zip`,await V.zip(o));
  V.done('watermark');
});
$('shr').addEventListener('click',async()=>{const o=await ensure();V.share(o.map(f=>new File([f.blob],f.name,{type:f.blob.type})),'watermark');});

V.onFiles({input:$('files'),drop:$('drop'),handler:add});
syncUI();
V.takeShared().then(fs=>{if(fs.length){add(fs);V.clearShared();}});
})();

{
// Document specs. head = head height (crown to chin) as share of photo height [min,max].
// Checked against official sources on 30 Nov 2026 (travel.state.gov, gov.uk, canada.ca, Indian missions' ICAO notice);
// cav/au/cn/cnd/inv added 3 Dec 2026 (IRCC photo spec sheet, passports.gov.au, visaforchina.cn notices, indianvisaonline.gov.in).
const DOCS=[
 {id:'us',name:'USA passport / visa (2×2 in)',mmW:50.8,mmH:50.8,px:[600,600],head:[.50,.69],bg:'White or off-white',tips:['No glasses','Neutral face, both eyes open','Plain white or off-white background']},
 {id:'in',name:'India passport (35×45 mm, Passport Seva)',mmW:35,mmH:45,px:[630,810],maxKB:250,head:[.80,.85],bg:'White',tips:['White background','Face straight, ears visible if possible','No shadows on face or background']},
 {id:'oci',name:'India OCI (2×2 in square)',mmW:50.8,mmH:50.8,px:[600,600],maxKB:200,head:[.50,.69],bg:'White or light',tips:['Square photo','Plain light background','Full face, front view']},
 {id:'uk',name:'UK passport (35×45 mm)',mmW:35,mmH:45,px:[413,531],head:[.64,.76],bg:'Light grey or cream',tips:['Plain light grey or cream background','No glasses glare, eyes clearly visible','Neutral expression, mouth closed']},
 {id:'sch',name:'Schengen visa — Switzerland, France, Germany, Italy & all Schengen (35×45 mm)',mmW:35,mmH:45,px:[413,531],head:[.70,.80],bg:'Light, plain',tips:['Plain light background','Face fills most of the frame','Neutral expression']},
 {id:'ca',name:'Canada passport (50×70 mm)',mmW:50,mmH:70,px:[591,827],head:[.44,.51],bg:'White or light',tips:['Plain white or light background','Neutral expression','Even lighting, no shadows']},
 {id:'cav',name:'Canada visa / PR / citizenship – IRCC (35×45 mm)',mmW:35,mmH:45,px:[420,540],maxKB:240,head:[.69,.80],bg:'Plain white or light',tips:['Plain white or light background','Face centred, top of shoulders visible','Neutral expression, mouth closed']},
 {id:'au',name:'Australia passport (35×45 mm)',mmW:35,mmH:45,px:[413,531],head:[.71,.80],bg:'Plain white or light grey',tips:['Plain white or light grey background','No shadows on face or background','Neutral expression, eyes open, mouth closed']},
 {id:'cn',name:'China visa – printed (33×48 mm)',mmW:33,mmH:48,px:[390,567],head:[.58,.69],bg:'White',tips:['White background','Ears and eyebrows visible, no hair over face','Neutral expression, no glasses']},
 {id:'cnd',name:'China visa – online form (420×560 px, 40–120 KB)',mmW:33,mmH:44,px:[420,560],minKB:40,maxKB:120,noPrint:true,head:[.58,.69],bg:'White',tips:['White background','Ears and eyebrows visible, no hair over face','Neutral expression, no glasses']},
 {id:'inv',name:'India e-Visa (square, 600×600 px)',mmW:50.8,mmH:50.8,px:[600,600],maxKB:300,noPrint:true,head:[.50,.69],bg:'White or light',tips:['Square photo, full face, front view','Plain white or light background, no borders','No shadows on face or background']},
 {id:'ukd',name:'UK passport online (digital, 600×750 px)',mmW:35,mmH:45,px:[600,750],minKB:50,maxKB:9000,noEdit:true,noPrint:true,head:[.50,.60],bg:'Plain light grey or cream wall (kept as taken)',tips:['Ask someone to take it, no selfies','Stand in front of a plain light grey or cream wall','UK rules forbid edited photos, so the background is kept as taken']},
 {id:'ied',name:'Ireland passport online (digital, 715×951 px)',mmW:35,mmH:45,px:[715,951],maxKB:9000,noEdit:true,noPrint:true,head:[.50,.60],bg:'Plain white, light grey or cream wall (kept as taken)',tips:['Ask someone to take it, no selfies or webcams','Stand in front of a plain white or light grey wall','Irish rules forbid edited photos, so the background is kept as taken']},
 {id:'ex',free:true,name:'Exam / job form photo (custom px & KB) — free',mmW:35,mmH:45,px:null,head:[.60,.75],bg:'White or light',tips:['Check the size and KB limit in the form notice','Plain light background','Recent photo, front view']}
];
const $=id=>document.getElementById(id);
const stage=$('stage'),ctx=stage.getContext('2d');
// ---- usage events (counted, never the photo itself) ----
function track(name){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'event-'+name,title:name,event:true});}catch(e){}}
// ---- launch settings ----
const MODE='test';          // 'test' = unlock is free while testing; 'live' = unlock goes to PAY_LINK
const PAY_LINK='';          // payment link, added on launch day
const INDIA=/Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||'');
const PRICE=INDIA?'₹49':'$1.99';
let unlocked=false;
let doc=DOCS[0],img=null,cut=null,face=null,st={x:0,y:0,s:1},blobs={};
let fd=null;
try{
  if(window.FaceDetection){
    const FM={'face_detection_short.binarypb':'fd_graph.txt','face_detection_short_range.tflite':'fd_model.txt'};
    fd=new FaceDetection({locateFile:f=>'fd/'+(FM[f]||f)});
    fd.setOptions({model:'short',minDetectionConfidence:0.5});
  }
}catch(e){fd=null}
function detectFace(im){
  return new Promise((res,rej)=>{
    if(!fd)return rej(new Error('no-fd'));
    const t=setTimeout(()=>rej(new Error('timeout')),30000);
    fd.onResults(r=>{clearTimeout(t);res((r.detections&&r.detections[0])||null)});
    fd.send({image:im}).catch(e=>{clearTimeout(t);rej(e)});
  });
}
// work out crown and chin in image pixels
function measure(det){
  const W=img.width,H=img.height,b=det.boundingBox,L=det.landmarks||[];
  const bx=b.xCenter*W,by=b.yCenter*H,bw=b.width*W,bh=b.height*H;
  const chin=by+bh*0.36;
  let crown=by-bh*0.5-bh*0.42; // fallback estimate
  if(cut){ // first row of the person mask above the face = top of the head
    const x0=Math.max(0,Math.round(bx-bw*0.25)),x1=Math.min(W-1,Math.round(bx+bw*0.25));
    const d=cut.getContext('2d').getImageData(x0,0,x1-x0+1,Math.round(by)).data,w=x1-x0+1;
    for(let y=0;y<Math.round(by);y++){let n=0;for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>140)n++;if(n>w*0.3){crown=y;break;}}
  }
  let ang=0;
  if(L[0]&&L[1])ang=Math.atan2((L[1].y-L[0].y)*H,(L[1].x-L[0].x)*W)*180/Math.PI;
  return {cx:bx,crown,chin,ang};
}
// background removal (MediaPipe selfie segmentation, runs in the browser)
let seg=null;
try{
  if(window.SelfieSegmentation){
    const MAP={'selfie_segmentation.binarypb':'sel_graph.txt','selfie_segmentation.tflite':'sel_model.txt'};
    seg=new SelfieSegmentation({locateFile:f=>'seg/'+(MAP[f]||f)});
    seg.setOptions({modelSelection:0,selfieMode:false});
  }
}catch(e){seg=null}
function removeBg(im){
  return new Promise((res,rej)=>{
    if(!seg)return rej(new Error('no-seg'));
    const t=setTimeout(()=>rej(new Error('timeout')),30000);
    seg.onResults(r=>{
      clearTimeout(t);
      const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');
      g.drawImage(im,0,0);
      g.globalCompositeOperation='destination-in';
      g.filter='blur('+Math.max(1,Math.round(im.width/500))+'px)';
      g.drawImage(r.segmentationMask,0,0,im.width,im.height);
      g.filter='none';g.globalCompositeOperation='source-over';
      // tighten the edge: drop the faint halo of old background, keep a soft but firm edge
      const d=g.getImageData(0,0,c.width,c.height),px=d.data;
      for(let i=3;i<px.length;i+=4){const a=px[i]/255,k=Math.min(1,Math.max(0,(a-0.45)/0.35));px[i]=Math.round(k*k*(3-2*k)*255);}
      g.putImageData(d,0,0);
      res(c);
    });
    seg.send({image:im}).catch(e=>{clearTimeout(t);rej(e)});
  });
}
// downloads: artifact viewer capability, else a normal browser download
let dl=null;
try{window.claude&&window.claude.use&&window.claude.use('downloads').then(d=>{dl=d}).catch(()=>{})}catch(e){}
async function save(name,blob){
  if(dl){
    try{await dl.save({filename:name,data:blob});}
    catch(e){if(e&&e.code!=='declined')alertBox('Saving is not available here. Long-press or right-click the image to save it.');}
    return;
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
}
function alertBox(t){$('segst').textContent=t}
$('doc').innerHTML=DOCS.map(d=>`<option value="${d.id}">${d.name}</option>`).join('');
{const q=new URLSearchParams(location.search).get('doc')||window.DEFAULT_DOC;if(q&&DOCS.some(d=>d.id===q))$('doc').value=q;}

const outPx=()=>doc.px?doc.px:[+$('cw').value||200,+$('ch').value||230];
function sizeStage(){
  const [w,h]=outPx();const W=420,H=Math.round(W*h/w);
  stage.width=W;stage.height=H;$('empty').style.aspectRatio=w+'/'+h;
}
function setDoc(){
  doc=DOCS.find(d=>d.id===$('doc').value);
  $('custom').classList.toggle('hide',!!doc.px);
  const [w,h]=outPx();
  $('spec').textContent=doc.px?`${doc.noPrint?'Digital only':doc.mmW+'×'+doc.mmH+' mm'} · ${w}×${h} px · head ${Math.round(doc.head[0]*100)}–${Math.round(doc.head[1]*100)}% of height${doc.maxKB&&doc.maxKB<1000?` · ${doc.minKB?doc.minKB+'–':'up to '}${doc.maxKB} KB`:''} · background: ${doc.bg}`:'Enter the size and KB limit from your form notice.';
  $('tips').innerHTML=doc.tips.map(t=>`<li>${t}</li>`).join('');
  const lock=!!doc.noEdit;
  if(lock){$('rmbg').value='0';$('bri').value=100;}
  ['rmbg','bgc','bri'].forEach(i=>$(i).disabled=lock);
  sizeStage();fit();draw();
}
function fit(){
  if(!img)return;
  if(face){
    const W=stage.width,H=stage.height,[a,b]=doc.head,m=(a+b)/2,top=H*(1-b)*0.45;
    const s=m*H/Math.max(10,face.chin-face.crown);
    st={x:W/2-s*(face.cx-img.width/2),y:top+H*0.012-s*(face.crown-img.height/2),s};
    const r=Math.max(-10,Math.min(10,-face.ang));$('rot').value=Math.round(r*2)/2;
    $('zoom').min=(s*0.4).toFixed(3);$('zoom').max=(s*5).toFixed(3);$('zoom').value=s;
    return;
  }
  // start with image covering frame, face assumed in upper-middle
  const s=Math.max(stage.width/img.width,stage.height/img.height);
  st={x:stage.width/2,y:stage.height/2,s};
  $('zoom').min=(s*0.4).toFixed(3);$('zoom').max=(s*5).toFixed(3);$('zoom').value=s;
}
function paint(c,W,H,k){
  // k = output scale relative to stage
  const useCut=cut&&$('rmbg').value==='1';
  c.save();c.fillStyle=useCut?$('bgc').value:'#ffffff';c.fillRect(0,0,W,H);
  c.filter=`brightness(${$('bri').value}%)`;
  c.translate(st.x*k,st.y*k);c.rotate(+$('rot').value*Math.PI/180);c.scale(st.s*k,st.s*k);
  c.drawImage(useCut?cut:img,-img.width/2,-img.height/2);c.restore();c.filter='none';
}
function guides(){
  const W=stage.width,H=stage.height,[a,b]=doc.head;
  const top=H*(1-b)*0.45, mid=(a+b)/2;
  ctx.save();
  // crown band
  ctx.fillStyle='rgba(15,127,129,.22)';
  ctx.fillRect(0,top,W,H*0.03);
  // chin band between min and max head height
  ctx.fillRect(0,top+H*a,W,H*(b-a));
  ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=2;ctx.setLineDash([6,5]);
  ctx.beginPath();ctx.ellipse(W/2,top+H*mid/2,H*mid*0.37,H*mid/2,0,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([]);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();
  ctx.font='600 12px Inter,sans-serif';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=3;
  [['Top of head',top-4],['Chin in this band',top+H*a+14]].forEach(([t,y])=>{ctx.strokeText(t,8,y);ctx.fillText(t,8,y)});
  ctx.restore();
}
function draw(){if(!img)return;paint(ctx,stage.width,stage.height,1);guides();}

$('file').addEventListener('change',e=>{
  const f=e.target.files[0];if(!f)return;track('1-upload');
  const im=new Image();im.onload=async()=>{
    // keep large photos manageable
    const MAX=1600;let src=im;
    if(Math.max(im.width,im.height)>MAX){const r=MAX/Math.max(im.width,im.height),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);src=c;}
    img=src;cut=null;$('empty').classList.add('hide');stage.classList.remove('hide');$('make').disabled=false;fit();draw();
    $('segst').textContent='Removing background…';
    face=null;$('rot').value=0;
    let msg='';
    try{cut=await removeBg(src);msg='Background removed. ';draw();}
    catch(e){cut=null;msg='Background removal is not available in this browser, so use a photo taken against a plain light wall. ';}
    $('segst').textContent=msg+'Finding your face…';
    try{const d=await detectFace(src);if(d){face=measure(d);fit();draw();msg+='Face placed automatically — drag or zoom to fine-tune.';}else msg+='No face found. Position it by hand using the guides.';}
    catch(e){msg+='Position your face by hand using the guides.';}
    $('segst').textContent=msg;
  };
  im.src=URL.createObjectURL(f);
});
['doc'].forEach(i=>$(i).addEventListener('change',setDoc));
['rmbg','bgc'].forEach(i=>$(i).addEventListener('change',draw));
$('dlink').addEventListener('click',()=>{if(!blobs.d)return;track('3-download-photo-'+doc.id);save(blobs.dn,blobs.d);});
$('plink').addEventListener('click',()=>{if(!blobs.p)return;track('3-download-sheet-'+doc.id);save(blobs.pn,blobs.p);});
['cw','ch'].forEach(i=>$(i).addEventListener('input',()=>{sizeStage();fit();draw();}));
$('zoom').addEventListener('input',()=>{st.s=+$('zoom').value;draw();});
['rot','bri'].forEach(i=>$(i).addEventListener('input',draw));

// drag + pinch
const pts=new Map();let last=null,pinch=null;
const pos=e=>{const r=stage.getBoundingClientRect();return{x:(e.clientX-r.left)*stage.width/r.width,y:(e.clientY-r.top)*stage.height/r.height}};
stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,pos(e));last=pos(e);if(pts.size===2){const [p,q]=[...pts.values()];pinch={d:Math.hypot(p.x-q.x,p.y-q.y),s:st.s};}});
stage.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;pts.set(e.pointerId,pos(e));
  if(pts.size===2&&pinch){const [p,q]=[...pts.values()];st.s=Math.max(+$('zoom').min,Math.min(+$('zoom').max,pinch.s*Math.hypot(p.x-q.x,p.y-q.y)/pinch.d));$('zoom').value=st.s;}
  else if(pts.size===1){const p=pos(e);st.x+=p.x-last.x;st.y+=p.y-last.y;last=p;}
  draw();
});
const up=e=>{pts.delete(e.pointerId);pinch=null;if(pts.size===1)last=[...pts.values()][0];};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();st.s=Math.max(+$('zoom').min,Math.min(+$('zoom').max,st.s*(e.deltaY<0?1.05:0.95)));$('zoom').value=st.s;draw();},{passive:false});

const toBlob=(c,q)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
async function encode(c,minKB,maxKB){
  // find highest quality that fits under maxKB
  let lo=0.05,hi=0.95,best=await toBlob(c,hi);
  if(maxKB&&best.size/1024>maxKB){
    for(let i=0;i<8;i++){const m=(lo+hi)/2,b=await toBlob(c,m);if(b.size/1024<=maxKB){best=b;lo=m;}else hi=m;}
    if(best.size/1024>maxKB)best=await toBlob(c,0.05);
  }
  return best;
}
function wm(c,W,H){
  if(doc.free||unlocked)return;
  const g=c.getContext('2d');g.save();
  g.translate(W/2,H/2);g.rotate(-Math.PI/6);
  const fs=Math.max(14,Math.round(Math.min(W,H)/9));
  g.font=`800 ${fs}px Archivo,Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='rgba(255,255,255,.45)';g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=Math.max(1,fs/18);
  const step=fs*2.2;
  for(let y=-H;y<=H;y+=step)for(let x=-W;x<=W;x+=fs*6){g.fillText('PREVIEW',x+(y/step%2?fs*3:0),y);g.strokeText('PREVIEW',x+(y/step%2?fs*3:0),y);}
  g.restore();
}
function lockUI(){
  const locked=!doc.free&&!unlocked;
  ['ulk1','ulk2'].forEach(i=>{$(i).classList.toggle('hide',!locked);$(i).textContent=MODE==='test'?'Remove watermark — free during launch':`Remove watermark — ${PRICE}`;});
  $('lockmsg').classList.toggle('hide',!locked);
  $('dlink').textContent=locked?'Download preview':'Download photo';
  $('plink').textContent=locked?'Download preview sheet':'Download print sheet';
}
function unlock(){
  track('4-unlock-'+doc.id);
  if(MODE==='test'||!PAY_LINK){unlocked=true;lockUI();window.__regen=true;$('make').click();return;}
  window.open(PAY_LINK,'_blank','noopener');
}
['ulk1','ulk2'].forEach(i=>$(i).addEventListener('click',unlock));
$('make').addEventListener('click',async()=>{
  if(!window.__regen)track('2-made-'+doc.id);window.__regen=false;
  const [w,h]=outPx(),k=w/stage.width;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h,k);wm(c,w,h);
  const minKB=doc.px?(doc.minKB||0):+$('kmin').value,maxKB=doc.px?(doc.maxKB||240):+$('kmax').value;
  const b=await encode(c,minKB,maxKB),kb=Math.round(b.size/1024);
  $('dimg').src=URL.createObjectURL(b);blobs.d=b;blobs.dn=`${doc.id}-photo-${w}x${h}.jpg`;
  $('dmeta').textContent=`${w}×${h} px · ${kb} KB`+(minKB&&kb<minKB?` (below the ${minKB} KB minimum — use a larger px size)`:'');
  // print sheet 6x4 in @300dpi
  const pw=Math.round(doc.mmW/25.4*300),ph=Math.round(doc.mmH/25.4*300);
  // pick orientation + gap that fits the most copies (prefer a bigger gap on ties)
  let L=null;
  for(const [SW,SH] of [[1800,1200],[1200,1800]])for(const gap of [24,10,2,0]){
    const cols=Math.floor((SW+gap)/(pw+gap)),rows=Math.floor((SH+gap)/(ph+gap)),n=cols*rows;
    if(!L||n>L.n)L={SW,SH,gap,cols,rows,n};
  }
  const {SW,SH,gap,cols,rows}=L;
  const P=document.createElement('canvas');P.width=SW;P.height=SH;const g=P.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,SW,SH);
  const ox=(SW-(cols*pw+(cols-1)*gap))/2,oy=(SH-(rows*ph+(rows-1)*gap))/2;
  const one=document.createElement('canvas');one.width=pw;one.height=ph;paint(one.getContext('2d'),pw,ph,pw/stage.width);
  g.strokeStyle='#bbb';g.lineWidth=1;
  for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const x=ox+q*(pw+gap),y=oy+r*(ph+gap);g.drawImage(one,x,y);g.strokeRect(x-.5,y-.5,pw+1,ph+1);}
  wm(P,SW,SH);
  const pb=await toBlob(P,0.92),pu=URL.createObjectURL(pb);
  $('pimg').src=pu;blobs.p=pb;blobs.pn=`${doc.id}-print-sheet-4x6.jpg`;
  $('pmeta').textContent=`${cols*rows} copies at ${doc.mmW}×${doc.mmH} mm · ${SW}×${SH} px (300 dpi)`;
  // for no-edit documents, warn if the real background is not plain
  if(doc.noEdit&&cut){
    const W0=img.width,H0=img.height,c1=document.createElement('canvas');c1.width=W0;c1.height=H0;const g1=c1.getContext('2d');g1.drawImage(img,0,0);
    const A=g1.getImageData(0,0,W0,H0).data,M=cut.getContext('2d').getImageData(0,0,W0,H0).data;let n=0,s1=0,s2=0,lum=0;
    for(let y=0;y<H0;y+=6)for(let x=0;x<W0;x+=6){const i=(y*W0+x)*4;if(M[i+3]>20)continue;const v=0.3*A[i]+0.59*A[i+1]+0.11*A[i+2];n++;s1+=v;s2+=v*v;}
    if(n>50){const mean=s1/n,sd=Math.sqrt(Math.max(0,s2/n-mean*mean));
      $('dmeta').textContent+= (sd>28||mean<150)?' · ⚠ Background is not plain and light — likely to be rejected. Retake against a plain light wall.':' · Background looks plain ✓';}
  }
  lockUI();$('pimg').closest('.card').classList.toggle('hide',!!doc.noPrint);$('outs').classList.remove('hide');$('outs').scrollIntoView({behavior:'smooth'});
});
setDoc();
}

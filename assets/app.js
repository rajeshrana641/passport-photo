{
// Document specs. head = head height (crown to chin) as share of photo height [min,max].
// us: noEdit since 13 Dec 2026 – travel.state.gov: do not change your photo with software, apps, filters or AI.
// Checked against official sources on 30 Nov 2026 (travel.state.gov, gov.uk, canada.ca, Indian missions' ICAO notice);
// cav/au/cn/cnd/inv added 3 Dec 2026 (IRCC photo spec sheet, passports.gov.au, visaforchina.cn notices, indianvisaonline.gov.in).
const DOCS=[
 {id:'us',name:'USA passport / visa (2×2 in)',mmW:50.8,mmH:50.8,px:[600,600],head:[.50,.69],noEdit:true,bg:'White or off-white (no editing allowed)',tips:['No glasses','Neutral face, both eyes open','Stand in front of a plain white or off-white wall – the US does not allow the background to be edited']},
 {id:'usr',name:'USA passport – online renewal (digital file, 54 KB–10 MB)',mmW:50.8,mmH:50.8,px:[1200,1200],minKB:60,maxKB:10000,head:[.50,.69],noEdit:true,noPrint:true,bg:'White or off-white (no editing allowed)',tips:['Have someone else take it – no selfies','No glasses, neutral face, both eyes open','Plain white or off-white wall – US rules do not allow the background to be edited']},
 {id:'in',name:'India passport (35×45 mm, Passport Seva)',mmW:35,mmH:45,px:[630,810],minKB:10,maxKB:250,head:[.80,.85],bg:'White',tips:['White background','Face straight, ears visible if possible','No shadows on face or background']},
 {id:'oci',name:'India OCI (2×2 in square)',mmW:50.8,mmH:50.8,px:[600,600],maxKB:200,head:[.50,.69],bg:'White or light',tips:['Square photo','Plain light background','Full face, front view']},
 {id:'uk',name:'UK passport (35×45 mm)',mmW:35,mmH:45,px:[413,531],head:[.64,.76],bg:'Light grey or cream',tips:['Plain light grey or cream background','No glasses glare, eyes clearly visible','Neutral expression, mouth closed']},
 {id:'sch',name:'Schengen visa — Switzerland, France, Germany, Italy & all Schengen (35×45 mm)',mmW:35,mmH:45,px:[413,531],head:[.70,.80],bg:'Light, plain',tips:['Plain light background','Face fills most of the frame','Neutral expression']},
 {id:'ca',name:'Canada passport (50×70 mm)',mmW:50,mmH:70,px:[591,827],head:[.44,.51],bg:'White or light',tips:['Plain white or light background','Neutral expression','Even lighting, no shadows']},
 {id:'cav',name:'Canada temporary visa – IRCC (35×45 mm print layout)',mmW:35,mmH:45,px:[420,540],maxKB:240,head:[.69,.80],noEdit:true,bg:'Plain white or light (no editing allowed)',tips:['Plain white or light background','Face centred, top of shoulders visible','Neutral expression, mouth closed']},
 {id:'au',name:'Australia passport (35×45 mm)',mmW:35,mmH:45,px:[413,531],head:[.71,.80],bg:'Plain white or light grey',tips:['Plain white or light grey background','No shadows on face or background','Neutral expression, eyes open, mouth closed']},
 {id:'cn',name:'China visa – printed (33×48 mm)',mmW:33,mmH:48,px:[390,567],head:[.58,.69],bg:'White',tips:['White background','Ears and eyebrows visible, no hair over face','Neutral expression, no glasses']},
 {id:'cnd',name:'China visa – online form (420×560 px, 40–120 KB)',mmW:33,mmH:44,px:[420,560],minKB:40,maxKB:120,noPrint:true,head:[.58,.69],bg:'White',tips:['White background','Ears and eyebrows visible, no hair over face','Neutral expression, no glasses']},
 {id:'inv',name:'India e-Visa (square, 600×600 px)',mmW:50.8,mmH:50.8,px:[600,600],maxKB:300,noPrint:true,head:[.50,.69],bg:'White or light',tips:['Square photo, full face, front view','Plain white or light background, no borders','No shadows on face or background']},
 {id:'ukd',name:'UK passport online (digital, original photo, at least 600×750 px)',mmW:35,mmH:45,px:[600,750],minKB:50,maxKB:10000,noEdit:true,keep:true,noPrint:true,head:[.50,.60],bg:'Plain light grey or cream wall (kept as taken)',tips:['Ask someone to take it, no selfies','Stand in front of a plain light grey or cream wall','Include your head, shoulders and upper body – do not crop, GOV.UK crops it for you']},
 {id:'ied',name:'Ireland passport online (digital, original photo, at least 715×951 px)',mmW:35,mmH:45,px:[715,951],maxKB:9000,noEdit:true,keep:true,noPrint:true,head:[.50,.60],bg:'Plain white, light grey or cream wall (kept as taken)',tips:['Ask someone to take it, no selfies or webcams','Stand in front of a plain white or light grey wall','Frame head to mid-torso with space around you – the photo is kept as taken, unedited']},
 {id:'dv',name:'US green card lottery – DV entry photo (600×600 px, max 240 KB)',mmW:50.8,mmH:50.8,px:[600,600],maxKB:240,head:[.50,.69],noEdit:true,noPrint:true,bg:'White or off-white (no editing allowed)',tips:['No glasses – the DV instructions say do not wear eyeglasses','Neutral face, both eyes open, looking straight at the camera','Plain white or off-white wall – DV photos must not be edited or altered']},
 {id:'nz',name:'New Zealand passport – online (digital, 3:4, 250 KB–5 MB)',mmW:30,mmH:40,px:[1200,1600],minKB:260,maxKB:4900,head:[.50,.65],noEdit:true,noPrint:true,bg:'Plain light-coloured wall (no editing allowed)',tips:['Ask someone to take it from about 1.5 m away – selfies are rejected','Plain light-coloured wall, no shadows behind you','Leave space around your head and include your shoulders and upper chest']},
 {id:'ex',free:true,name:'Exam / job form photo (custom px & KB) — free',mmW:35,mmH:45,px:null,head:[.60,.75],bg:'White or light',tips:['Check the size and KB limit in the form notice','Plain light background','Recent photo, front view']}
];
const $=id=>document.getElementById(id);
const stage=$('stage'),ctx=stage.getContext('2d');
// ---- usage events (counted, never the photo itself) ----
function track(name){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'event-'+name,title:name,event:true});}catch(e){}}
// ---- payments: settings and rules live in build.py (PAY) and core.js (VPB.pay); everything is free while PAY is off ----
// Exam / job form photos (doc.free) and visitors in India are always free. Indian passport / OCI / e-Visa photos made
// from abroad (NRIs) are paid like other passport photos when payments are live.
const P=VPB.pay;
const needsPay=d=>!d.free&&P.ready('single')&&P.needs(d.id);
const familyOK=()=>!P.live()||P.INDIA||doc.free||P.has(doc.id,['family','year']);
let unlocked=false;
let doc=DOCS[0],img=null,cut=null,face=null,st={x:0,y:0,s:1},blobs={};
let family=[],lastOne=null,slots=0,orig=null,bgPlain=null; // family sheet: earlier people's photos for this document, kept on this device only
let fd=null,fq=null;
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
  return {cx:bx,crown,chin,ang,box:[bx-bw/2,by-bh/2,bw,bh]};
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
// mean over a (2r+1)x(2r+1) square, edges clamped; two passes of a running sum
function boxf(src,W,H,r){
  const tmp=new Float32Array(W*H),out=new Float32Array(W*H),n=2*r+1;
  for(let y=0;y<H;y++){const o=y*W;let s=0;
    for(let k=-r;k<=r;k++)s+=src[o+Math.min(W-1,Math.max(0,k))];
    for(let x=0;x<W;x++){tmp[o+x]=s/n;s+=src[o+Math.min(W-1,x+r+1)]-src[o+Math.max(0,x-r)];}}
  for(let x=0;x<W;x++){let s=0;
    for(let k=-r;k<=r;k++)s+=tmp[Math.min(H-1,Math.max(0,k))*W+x];
    for(let y=0;y<H;y++){out[y*W+x]=s/n;s+=tmp[Math.min(H-1,y+r+1)*W+x]-tmp[Math.max(0,y-r)*W+x];}}
  return out;
}
// keep only the biggest connected blob (the person); drops stray bits of furniture or plants
function largestBlob(m,W,H){
  const lab=new Int32Array(W*H),q=new Int32Array(W*H);let best=0,bestN=0,id=0;
  for(let i=0;i<W*H;i++){if(!m[i]||lab[i])continue;id++;let h=0,t=0;q[t++]=i;lab[i]=id;
    while(h<t){const p=q[h++],x=p%W;
      if(x>0&&m[p-1]&&!lab[p-1]){lab[p-1]=id;q[t++]=p-1;}
      if(x<W-1&&m[p+1]&&!lab[p+1]){lab[p+1]=id;q[t++]=p+1;}
      if(p>=W&&m[p-W]&&!lab[p-W]){lab[p-W]=id;q[t++]=p-W;}
      if(p<W*(H-1)&&m[p+W]&&!lab[p+W]){lab[p+W]=id;q[t++]=p+W;}}
    if(t>bestN){bestN=t;best=id;}}
  const o=new Uint8Array(W*H);if(best)for(let i=0;i<W*H;i++)o[i]=lab[i]===best?1:0;return o;
}
// Turn the model's coarse (256 px) mask into a clean cut-out at full resolution:
// 1. firm up the mask and drop thin attachments and islands,
// 2. refine a narrow band around the outline with a colour guided filter, so the edge
//    follows the real hair and face edges in the photo,
// 3. replace leftover background colour in edge pixels with colour from just inside the person.
// The heavy maths runs on a copy of at most ~800 px and is then applied to the full photo
// ("fast guided filter"), which keeps memory low enough for phones.
function refineCut(im,maskImg){
  const W=im.width,H=im.height,f=Math.max(1,Math.max(W,H)/800),w=Math.round(W/f),h=Math.round(H/f),n=w*h;
  const R=v=>Math.max(1,Math.round(v*Math.max(w,h)/1000));
  const lc=document.createElement('canvas');lc.width=w;lc.height=h;const lg=lc.getContext('2d',{willReadFrequently:true});
  lg.drawImage(maskImg,0,0,w,h);const md=lg.getImageData(0,0,w,h).data;
  lg.clearRect(0,0,w,h);lg.drawImage(im,0,0,w,h);const ld=lg.getImageData(0,0,w,h).data;
  const Lr=new Float32Array(n),Lg=new Float32Array(n),Lb=new Float32Array(n),hard=new Float32Array(n);
  for(let i=0;i<n;i++){Lr[i]=ld[4*i]/255;Lg[i]=ld[4*i+1]/255;Lb[i]=ld[4*i+2]/255;hard[i]=md[4*i+3]>127?1:0;}
  // opening (erode then dilate) removes thin parts attached to the body, like railings
  const op=R(8);let t=boxf(hard,w,h,op);const er=new Float32Array(n);for(let i=0;i<n;i++)er[i]=t[i]>0.999?1:0;
  t=boxf(er,w,h,op);const m=new Uint8Array(n);for(let i=0;i<n;i++)m[i]=(t[i]>0.001&&hard[i])?1:0;
  const keep=largestBlob(m,w,h);for(let i=0;i<n;i++)hard[i]=keep[i];
  const bd=boxf(hard,w,h,R(8)); // trimap: 1 = surely person, 0 = surely background, between = refine
  // colour guided filter (He et al.): guide = photo, input = firm mask
  const r=R(5),eps=1e-4,B=a=>boxf(a,w,h,r),mul=(a,b)=>{const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i]*b[i];return o;};
  const mR=B(Lr),mG=B(Lg),mB=B(Lb),mp=B(hard);
  const cR=B(mul(Lr,hard)),cG=B(mul(Lg,hard)),cB=B(mul(Lb,hard));
  const rr=B(mul(Lr,Lr)),rg=B(mul(Lr,Lg)),rb=B(mul(Lr,Lb)),gg=B(mul(Lg,Lg)),gb=B(mul(Lg,Lb)),bb=B(mul(Lb,Lb));
  const aR=new Float32Array(n),aG=new Float32Array(n),aB=new Float32Array(n),b0=new Float32Array(n);
  for(let i=0;i<n;i++){
    const vr=cR[i]-mR[i]*mp[i],vg=cG[i]-mG[i]*mp[i],vb=cB[i]-mB[i]*mp[i];
    const s00=rr[i]-mR[i]*mR[i]+eps,s01=rg[i]-mR[i]*mG[i],s02=rb[i]-mR[i]*mB[i];
    const s11=gg[i]-mG[i]*mG[i]+eps,s12=gb[i]-mG[i]*mB[i],s22=bb[i]-mB[i]*mB[i]+eps;
    const i00=s11*s22-s12*s12,i01=s02*s12-s01*s22,i02=s01*s12-s02*s11,i11=s00*s22-s02*s02,i12=s01*s02-s00*s12,i22=s00*s11-s01*s01;
    const det=s00*i00+s01*i01+s02*i02||1e-12;
    aR[i]=(i00*vr+i01*vg+i02*vb)/det;aG[i]=(i01*vr+i11*vg+i12*vb)/det;aB[i]=(i02*vr+i12*vg+i22*vb)/det;
    b0[i]=mp[i]-aR[i]*mR[i]-aG[i]*mG[i]-aB[i]*mB[i];
  }
  const maR=B(aR),maG=B(aG),maB=B(aB),mb=B(b0);
  // rough alpha at low resolution, used to find the solid inside for colour clean-up
  const solid=new Float32Array(n);
  for(let i=0;i<n;i++){const q=bd[i]>0.999?1:bd[i]<0.001?0:maR[i]*Lr[i]+maG[i]*Lg[i]+maB[i]*Lb[i]+mb[i];solid[i]=q>0.9?1:0;}
  const k=R(5),sk=boxf(solid,w,h,k),fR=boxf(mul(Lr,solid),w,h,k),fG=boxf(mul(Lg,solid),w,h,k),fB=boxf(mul(Lb,solid),w,h,k);
  // apply to the full photo, sampling the low-res coefficients bilinearly
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(im,0,0);const id=g.getImageData(0,0,W,H),px=id.data;
  const N=W*H;let al=new Float32Array(N);
  const S=(arr,x0,y0,x1,y1,fx,fy)=>(arr[y0*w+x0]*(1-fx)+arr[y0*w+x1]*fx)*(1-fy)+(arr[y1*w+x0]*(1-fx)+arr[y1*w+x1]*fx)*fy;
  for(let Y=0;Y<H;Y++){
    const sy=Math.min(h-1,Math.max(0,(Y+0.5)/f-0.5)),y0=Math.floor(sy),y1=Math.min(h-1,y0+1),fy=sy-y0;
    for(let X=0;X<W;X++){
      const sx=Math.min(w-1,Math.max(0,(X+0.5)/f-0.5)),x0=Math.floor(sx),x1=Math.min(w-1,x0+1),fx=sx-x0,i=Y*W+X;
      const tb=S(bd,x0,y0,x1,y1,fx,fy);let q;
      if(tb>0.999)q=1;else if(tb<0.001)q=0;
      else q=S(maR,x0,y0,x1,y1,fx,fy)*px[4*i]/255+S(maG,x0,y0,x1,y1,fx,fy)*px[4*i+1]/255+S(maB,x0,y0,x1,y1,fx,fy)*px[4*i+2]/255+S(mb,x0,y0,x1,y1,fx,fy);
      q=Math.min(1,Math.max(0,(q-0.25)/0.5));al[i]=q*q*(3-2*q);
    }
  }
  al=boxf(al,W,H,1);
  for(let Y=0;Y<H;Y++){
    const sy=Math.min(h-1,Math.max(0,(Y+0.5)/f-0.5)),y0=Math.floor(sy),y1=Math.min(h-1,y0+1),fy=sy-y0;
    for(let X=0;X<W;X++){
      const i=Y*W+X,a=al[i];px[4*i+3]=a*255;
      if(a>=1||a<=0)continue;
      const sx=Math.min(w-1,Math.max(0,(X+0.5)/f-0.5)),x0=Math.floor(sx),x1=Math.min(w-1,x0+1),fx=sx-x0;
      const s=S(sk,x0,y0,x1,y1,fx,fy);if(s<0.01)continue;
      const wt=Math.pow(Math.min(1,Math.max(0,(a-0.5)/0.5)),2);
      px[4*i]=wt*px[4*i]+(1-wt)*255*S(fR,x0,y0,x1,y1,fx,fy)/s;
      px[4*i+1]=wt*px[4*i+1]+(1-wt)*255*S(fG,x0,y0,x1,y1,fx,fy)/s;
      px[4*i+2]=wt*px[4*i+2]+(1-wt)*255*S(fB,x0,y0,x1,y1,fx,fy)/s;
    }
  }
  g.putImageData(id,0,0);
  return c;
}
function removeBg(im){
  return new Promise((res,rej)=>{
    if(!seg)return rej(new Error('no-seg'));
    const t=setTimeout(()=>rej(new Error('timeout')),30000);
    seg.onResults(r=>{
      clearTimeout(t);
      try{res(refineCut(im,r.segmentationMask));}catch(e){rej(e);}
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
{const intl=document.documentElement.getAttribute('data-region')==='intl'&&!window.EX_DEFAULT&&window.DEFAULT_DOC!=='ex';
 $('doc').innerHTML=DOCS.filter(d=>!(intl&&d.id==='ex')).map(d=>`<option value="${d.id}">${d.name}</option>`).join('');}
// document first: the page's own document, else the visitor's last choice, else a guess from their region (home page only)
{
  const has=id=>id&&!!$('doc').querySelector(`option[value="${id}"]`);
  const q=new URLSearchParams(location.search).get('doc')||window.DEFAULT_DOC;
  let pick=has(q)?q:null,why='';
  if(!pick){
    let saved=null;try{saved=localStorage.getItem('vpb-doc')}catch(e){}
    if(has(saved)){pick=saved;why='Your last choice is selected – change it if you need a different photo.';}
    else{
      const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'',lg=(navigator.language||'').toLowerCase();
      const R=[[/Kolkata|Calcutta/.test(tz)||lg.endsWith('-in'),'in','India passport'],[tz==='Europe/London'||lg==='en-gb','ukd','UK passport (online)'],
        [tz==='Europe/Dublin'||lg==='en-ie','ied','Irish passport (online)'],[/^Australia\//.test(tz)||lg==='en-au','au','Australian passport'],
        [lg.endsWith('-ca')||/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Moncton)$/.test(tz),'ca','Canadian passport']];
      const m=R.find(r=>r[0]);
      if(m){pick=m[1];why=`Picked ${m[2]} for your region – change it if you need a different photo.`;}
      else why='Choose your document first – the size, KB limit and head height change with it.';
    }
  }
  if(pick)$('doc').value=pick;
  if(why&&!q){$('docpick').textContent=why;$('docpick').classList.remove('hide');}
  $('doc').addEventListener('change',()=>{$('docpick').classList.add('hide');try{if(!window.DEFAULT_DOC)localStorage.setItem('vpb-doc',$('doc').value)}catch(e){}});
}

const outPx=()=>doc.px?doc.px:[+$('cw').value||200,+$('ch').value||230];
function sizeStage(){
  const [w,h]=outPx();const W=420,H=Math.round(W*h/w);
  stage.width=W;stage.height=H;$('empty').style.aspectRatio=w+'/'+h;
}
function setDoc(){
  doc=DOCS.find(d=>d.id===$('doc').value);
  if(family.length&&family[0].id!==doc.id){family=[];famUI();}
  unlocked=false;
  $('custom').classList.toggle('hide',!!doc.px);
  const [w,h]=outPx();
  $('spec').textContent=doc.keep?`Digital only · your original photo, uncropped · at least ${w}×${h} px · ${doc.minKB?doc.minKB+' KB–':'up to '}${doc.maxKB/1000} MB · JPEG · background: ${doc.bg}`:doc.px?`${doc.noPrint?'Digital only':doc.mmW+'×'+doc.mmH+' mm'} · ${w}×${h} px · head ${Math.round(doc.head[0]*100)}–${Math.round(doc.head[1]*100)}% of height${doc.maxKB&&doc.maxKB<1000?` · ${doc.minKB?doc.minKB+'–':'up to '}${doc.maxKB} KB`:''} · background: ${doc.bg}`:'Enter the size and KB limit from your form notice.';
  $('tips').innerHTML=doc.tips.map(t=>`<li>${t}</li>`).join('');
  const lock=!!doc.noEdit;
  if(lock){$('rmbg').value='0';$('bri').value=100;}else if($('rmbg').disabled)$('rmbg').value='1';
  if(doc.keep)$('rot').value=0;
  ['rmbg','bgc','bri'].forEach(i=>$(i).disabled=lock);$('rot').disabled=!!doc.keep;
  $('hint').textContent=doc.keep?'The frame is only a guide: check that your head, shoulders and upper body are in shot. Your original photo is used uncropped and unedited, because the passport service crops it itself.':doc.noEdit?'Fit the top of your head and your chin inside the shaded bands. Your background is kept as taken, because these rules do not allow edited photos – stand in front of a plain white or off-white wall.':'Fit the top of your head and your chin inside the shaded bands.';
  sizeStage();fit();draw();
}
function fit(){
  if(!img)return;
  if(face){
    const W=stage.width,H=effH(stage.height),[a,b]=doc.head,m=(a+b)/2,top=H*(1-b)*0.45;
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
// ---- name & date stamp (custom exam/job form photos only): white band at the bottom, face framed above it ----
const SB=0.18;
function stampOn(){const b=$('stamp');return !!(doc.free&&b&&b.checked);}
function effH(H){return stampOn()?H*(1-SB):H;}
function fmtDate(v){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');if(!m)return '';const f=$('sfmt').value;return f==='dmy-'?`${m[3]}-${m[2]}-${m[1]}`:f==='dmy.'?`${m[3]}.${m[2]}.${m[1]}`:`${m[3]}/${m[2]}/${m[1]}`;}
function stamp(c,W,H){
  if(!stampOn())return;
  const y0=H*(1-SB),bh=H*SB,name=($('sname').value||'').trim(),d=fmtDate($('sdate').value);
  c.save();c.fillStyle='#ffffff';c.fillRect(0,y0,W,bh);c.fillStyle='#000000';c.textAlign='center';c.textBaseline='middle';
  const lines=[name,d?($('sdlab').checked?'Date: ':'')+d:''].filter(Boolean);
  lines.forEach((t,i)=>{let fs=Math.max(6,Math.floor(bh*(lines.length>1?0.36:0.46)));
    do{c.font=`700 ${fs}px Arial,Helvetica,sans-serif`;if(c.measureText(t).width<=W*0.94)break;fs--;}while(fs>6);
    c.fillText(t,W/2,y0+bh*(lines.length>1?(i?0.73:0.3):0.5));});
  c.restore();
}
// Canvas filters are missing on Safari before version 18 (iPhone/iPad/Mac), so brightness falls back to a cached pixel copy there.
const HASFILTER=(()=>{try{return typeof document.createElement('canvas').getContext('2d').filter==='string'}catch(e){return false}})();
let litSrc=null,litKey='',lit=null;
function brightSrc(src){
  const b=+$('bri').value;
  if(HASFILTER||b===100)return src;
  const key=b+'|'+src.width+'x'+src.height;
  if(lit&&litSrc===src&&litKey===key)return lit;
  const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);
  const d=g.getImageData(0,0,c.width,c.height),p=d.data,f=b/100;
  for(let i=0;i<p.length;i+=4){p[i]=Math.min(255,p[i]*f);p[i+1]=Math.min(255,p[i+1]*f);p[i+2]=Math.min(255,p[i+2]*f);}
  g.putImageData(d,0,0);litSrc=src;litKey=key;lit=c;return c;
}
function paint(c,W,H,k){
  // k = output scale relative to stage
  const useCut=cut&&$('rmbg').value==='1';
  c.save();c.fillStyle=useCut?$('bgc').value:'#ffffff';c.fillRect(0,0,W,H);
  if(HASFILTER)c.filter=`brightness(${$('bri').value}%)`;
  c.translate(st.x*k,st.y*k);c.rotate(+$('rot').value*Math.PI/180);c.scale(st.s*k,st.s*k);
  c.drawImage(brightSrc(useCut?cut:img),-img.width/2,-img.height/2);c.restore();if(HASFILTER)c.filter='none';
  stamp(c,W,H);
}
function guides(){
  const W=stage.width,H=effH(stage.height),[a,b]=doc.head;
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

$('file').addEventListener('change',e=>{const f=e.target.files[0];if(f)loadFile(f);});
async function loadFile(f){
  track('1-upload');
  {
    // keep large photos manageable (also opens iPhone HEIC photos in browsers that cannot)
    let src;
    try{const L=await VPB.loadImage(f,1600);src=L.canvas;orig={file:f,w:L.w,h:L.h};}
    catch(e){alertBox('This file could not be opened. Choose a JPG, PNG or HEIC photo.');return;}
    img=src;cut=null;$('empty').classList.add('hide');stage.classList.remove('hide');$('make').disabled=false;$('make').classList.remove('hide');$('upl').classList.replace('pri','sec');$('upl').classList.remove('hide');$('upltxt').textContent='Change photo';fit();draw();
    $('segst').textContent='Removing background…';
    face=null;$('rot').value=0;
    let msg='';
    try{cut=await removeBg(src);msg=doc.noEdit?'Background kept as taken (editing is not allowed for this document). ':'Background removed. ';draw();}
    catch(e){cut=null;msg='Background removal is not available in this browser, so use a photo taken against a plain light wall. ';}
    $('segst').textContent=msg+'Finding your face…';
    fq=null;
    try{const d=await detectFace(src);if(d){face=measure(d);fq=VPB.faceQuality(src,d);fit();draw();msg+='Face placed automatically — drag or zoom to fine-tune.';}else msg+='No face found. Position it by hand using the guides.';}
    catch(e){msg+='Position your face by hand using the guides.';}
    $('segst').textContent=msg;
  }
}
// a photo shared from the phone gallery (Android share sheet)
VPB.takeShared().then(fs=>{const f=fs.find(VPB.isImage);if(f){loadFile(f);VPB.clearShared();}});
['doc'].forEach(i=>$(i).addEventListener('change',setDoc));
['rmbg','bgc'].forEach(i=>$(i).addEventListener('change',draw));
// ---- "Was your photo accepted?" – asked once per device per document, after a download. Only the answer is counted
// (anonymous GoatCounter event accepted-yes|no|notyet-<doc>); nothing else is stored or sent. ----
const REVIEW_URL='';  // public review profile, once it exists (promo/LAUNCH_KIT.md) – then "Yes" offers a link to leave a review
function askAccepted(btn){
  if(VPB.pack||$('accq'))return;
  const id=doc.id,seen=VPB.settings.get('accepted',{});if(seen[id])return;
  seen[id]=1;VPB.settings.set('accepted',seen);
  if(!$('accq-css')){const st=document.createElement('style');st.id='accq-css';st.textContent='.accq{margin:12px 0 0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--soft);font-size:15px}.accq p{margin:0 0 10px;line-height:1.45}.accq .acts{align-items:center}.accq .btn{min-height:44px;padding:8px 16px}.accq .x{margin-left:auto;border:0;background:none;color:var(--mut);font-size:24px;min-width:44px;min-height:44px;cursor:pointer}';document.head.append(st);}
  const b=document.createElement('section');b.id='accq';b.className='accq';b.setAttribute('aria-labelledby','accq-h');
  b.innerHTML='<p id="accq-h"><b>Was this photo accepted?</b> When you know, one tap helps us keep the sizes right. Only your answer is counted – no photo, no personal data.</p>'+
    '<div class="acts"><button type="button" class="btn sec" data-a="yes">Yes</button><button type="button" class="btn sec" data-a="no">No</button><button type="button" class="btn sec" data-a="notyet">Not yet</button><button type="button" class="x" aria-label="Close this question">×</button></div>';
  (btn&&btn.closest('.card')||$('outs')).append(b);
  b.querySelector('.x').onclick=()=>b.remove();
  b.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{
    const a=x.dataset.a;track('accepted-'+a+'-'+id);
    const msg=a==='yes'?'<b>Great – thanks for telling us!</b>'+(REVIEW_URL?' If the site helped, <a href="'+REVIEW_URL+'" target="_blank" rel="noopener">a short review</a> helps others find it.':' Good luck with the rest of your application.')
      :a==='no'?'<b>Sorry it was rejected.</b> <a href="passport-photo-rejected/">Find the reason and the fix</a> – most rejections are a size, background or lighting problem you can correct here for free.'
      :'<b>Thanks.</b> Good luck with your application. If it is rejected, <a href="passport-photo-rejected/">this page shows the usual reasons and fixes</a>.';
    b.innerHTML='<p role="status" tabindex="-1">'+msg+'</p>';b.firstChild.focus();
  });
}
$('dlink').addEventListener('click',async()=>{if(!blobs.d)return;track('3-download-photo-'+doc.id);if(VPB.pack&&await VPB.packPut(blobs.d,blobs.dn))return;save(blobs.dn,blobs.d);VPB.done('photo');askAccepted($('dlink'));});
if(VPB.pack){$('dlink').textContent='✓ Add to my pack';}
$('plink').addEventListener('click',e=>{if(!blobs.p)return;track('3-download-sheet-'+doc.id);save(blobs.pn,blobs.p);VPB.done('photo');askAccepted(e.currentTarget);});
// A4 sheet (cyber café / home printer): built on demand from the same photo(s), 300 dpi, cut lines, print at 100%
$('a4link').addEventListener('click',async()=>{
  if(!lastOne)return;
  const one=lastOne,pw=one.width,ph=one.height,SW=2480,SH=3508,m=90,gap=24;
  const cols=Math.floor((SW-2*m+gap)/(pw+gap)),rows=Math.floor((SH-2*m+gap)/(ph+gap)),n=cols*rows;
  const P=document.createElement('canvas');P.width=SW;P.height=SH;const g=P.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,SW,SH);g.strokeStyle='#bbb';g.lineWidth=1;
  const ox=(SW-(cols*pw+(cols-1)*gap))/2,oy=m;
  const people=family.filter(p=>p.id===doc.id).map(p=>p.c).concat([one]),np=people.length;
  for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const i=r*cols+q,x=ox+q*(pw+gap),y=oy+r*(ph+gap);g.drawImage(people[Math.floor(i*np/n)],x,y);g.strokeRect(x-.5,y-.5,pw+1,ph+1);}
  g.fillStyle='#9a9a9a';g.font='600 28px Inter,Arial,sans-serif';g.textAlign='center';
  g.fillText(`${n} photos ${doc.mmW}×${doc.mmH} mm · print at 100% / "actual size" (not "fit to page") · visaphotobooth.com`,SW/2,SH-40);
  wm(P,SW,SH);
  // as a PDF, so "actual size" prints exactly 35×45 mm (a JPG has no reliable print size)
  const jb=await toBlob(P,0.92);
  if(!window.PDFLib)await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=new URL('vendor/pdf-lib.min.js',document.baseURI).href;sc.onload=ok;sc.onerror=no;document.head.append(sc);});
  const pdf=await PDFLib.PDFDocument.create(),pg=pdf.addPage([595.28,841.89]),im=await pdf.embedJpg(new Uint8Array(await jb.arrayBuffer()));
  pg.drawImage(im,{x:0,y:0,width:595.28,height:841.89});
  const b=new Blob([await pdf.save()],{type:'application/pdf'});
  track('3-download-a4-'+doc.id);save(`visaphotobooth-${doc.id}-A4-sheet-${n}-copies.pdf`,b);VPB.done('photo');askAccepted($('a4link'));
});
['cw','ch'].forEach(i=>$(i).addEventListener('input',()=>{sizeStage();fit();draw();}));
// landing pages for one exam family preset the custom size (window.EX_DEFAULT = {w,h,min,max})
if(window.EX_DEFAULT){const E=window.EX_DEFAULT;$('cw').value=E.w;$('ch').value=E.h;$('kmin').value=E.min;$('kmax').value=E.max;}
// stamp controls: remember on this device; today's date by default
(function(){const S=VPB.settings.get('stamp',{on:false,name:'',fmt:'dmy/',lab:false});const t=new Date(),pad=n=>String(n).padStart(2,'0');
  $('stamp').checked=false;$('sname').value=S.name||'';$('sfmt').value=S.fmt||'dmy/';$('sdlab').checked=!!S.lab;$('sdate').value=`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`;
  const q=new URLSearchParams(location.search);if(q.get('stamp')==='1'||window.STAMP_DEFAULT)$('stamp').checked=true;
  const ui=()=>{$('stampbox').classList.toggle('hide',!$('stamp').checked);};ui();
  const ch=e=>{S.name=$('sname').value;S.fmt=$('sfmt').value;S.lab=$('sdlab').checked;VPB.settings.set('stamp',S);ui();
    if(e&&e.target.id==='stamp'){fit();if($('stamp').checked)track('stamp-on');}draw();};
  ['stamp','sname','sdate','sfmt','sdlab'].forEach(i=>$(i).addEventListener(i==='sname'?'input':'change',ch));})();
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
// highest JPEG quality that fits the KB range at the exact pixel size (1 KB = 1000 bytes, safe for every portal)
async function encode(c,minKB,maxKB){
  return (await VPB.encode(c,{type:'image/jpeg',maxBytes:maxKB*VPB.KB,minBytes:minKB*VPB.KB,quality:0.95,fixedSize:true,pad:true})).blob;
}
function wm(c,W,H){
  if(!needsPay(doc)||unlocked)return;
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
  const locked=needsPay(doc)&&!unlocked;
  ['ulk1','ulk2'].forEach(i=>{$(i).classList.toggle('hide',!locked);$(i).textContent=`Get the clean photo — from ${P.price('single')}`;});
  $('lockmsg').textContent=locked?'Free preview with a light watermark. Pay once for the clean digital photo and print sheet – your photo stays on your device.'+(P.guarantee?' Accepted or your money back.':''):'';
  $('lockmsg').classList.toggle('hide',!locked);
  if(!locked)planBox(false);
  $('dlink').textContent=locked?'Download preview':(VPB.pack?'✓ Add to my pack':'Download photo');
  $('plink').textContent=locked?'Download preview sheet':'Download print sheet';
  famUI&&famUI();
}
// plan chooser (shown under the lock message when a visitor taps "Get the clean photo", or tries to add a family member)
function planBox(show,why){
  let el=$('plans');
  if(!show){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='plans';el.className='plans';$('lockmsg').after(el);}
  const docName=doc.name.replace(/\s*\(.*$/,'');
  const opts=[['single',`This photo`,`${docName}: clean photo + print sheet, retakes for ${P.days('single')} days`],
              ['family',`Family`,`${docName} for everyone: family print sheet, ${P.days('family')} days`],
              ['year',`Every document, 1 year`,`All passport & visa photos for ${P.days('year')} days – renewals, visas, family`]].filter(o=>P.ready(o[0]));
  el.innerHTML=(why?`<p class="note">${why}</p>`:'')+opts.map(([k,t,d])=>`<button type="button" class="plan${k===(why?'family':'single')?' best':''}" data-plan="${k}"><b>${t} — ${P.price(k)}</b><span>${d}</span></button>`).join('')
    +(P.guarantee?'<p class="note">✓ Accepted or your money back – if an official rejects the photo for size, framing or background. <a href="terms/#guarantee">Details</a></p>':'')
    +'<p class="note">Secure checkout by Dodo Payments opens in a new tab. Come back here after paying – the clean photo appears by itself.</p>';
  el.querySelectorAll('[data-plan]').forEach(btn=>btn.addEventListener('click',()=>{
    const pl=btn.dataset.plan;track('4-plan-'+pl+'-'+doc.id);
    if(P.checkout(pl,pl==='year'?'*':doc.id))$('lockmsg').textContent='Checkout opened in a new tab. After paying, come back here – your clean photo appears by itself.';
  }));
  el.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function refreshPaid(){ // the checkout tab's /paid/ page marked this device as paid
  if(!unlocked&&P.has(doc.id)){unlocked=true;track('5-paid-'+doc.id);window.__regen=true;if(blobs.d)$('make').click();}
  lockUI();
}
P.onPaid(refreshPaid);
function unlock(){
  track('4-unlock-'+doc.id);
  if(!needsPay(doc)){unlocked=true;lockUI();window.__regen=true;$('make').click();return;}
  planBox(true);
}
['ulk1','ulk2'].forEach(i=>$(i).addEventListener('click',unlock));
$('make').addEventListener('click',async()=>{
  if(!window.__regen)track('2-made-'+doc.id);window.__regen=false;
  const [w,h]=outPx(),k=w/stage.width;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h,k);wm(c,w,h);
  const minKB=doc.px?(doc.minKB||0):+$('kmin').value,maxKB=doc.px?(doc.maxKB||240):+$('kmax').value;
  if(doc.keep&&orig){await keepOriginal();}else{
  const b=await encode(c,minKB,maxKB),kb=Math.round(b.size/VPB.KB);
  $('dimg').src=URL.createObjectURL(b);blobs.d=b;blobs.dn=`visaphotobooth-${doc.id}-photo-${w}x${h}.jpg`;
  $('dmeta').textContent=`${w}×${h} px · ${kb} KB`+(minKB&&kb<minKB?` (below the ${minKB} KB minimum — use a larger px size)`:'');}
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
  lastOne=one;slots=cols*rows;
  const people=family.filter(p=>p.id===doc.id).map(p=>p.c).concat([one]),np=people.length;
  for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const i=r*cols+q,x=ox+q*(pw+gap),y=oy+r*(ph+gap);g.drawImage(people[Math.floor(i*np/slots)],x,y);g.strokeRect(x-.5,y-.5,pw+1,ph+1);}
  // small credit in the sheet margin, outside the photos and cut lines (skipped when there is no room)
  const mb=Math.max(SH-(oy+rows*ph+(rows-1)*gap),oy);
  if(mb>=22){
    const fs=Math.min(26,Math.floor(mb*0.55));
    g.fillStyle='#9a9a9a';g.font=`600 ${fs}px Inter,Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';
    g.fillText('Free passport & visa photos: visaphotobooth.com',SW/2,SH-mb/2);
  }
  wm(P,SW,SH);
  const pb=await toBlob(P,0.92),pu=URL.createObjectURL(pb);
  $('pimg').src=pu;blobs.p=pb;blobs.pn=`visaphotobooth-${doc.id}-${np>1?'family-':''}print-sheet-4x6.jpg`;
  $('pmeta').textContent=(np>1?`${np} people · `:'')+`${cols*rows} copies at ${doc.mmW}×${doc.mmH} mm · ${SW}×${SH} px (300 dpi)`;
  famUI();
  // for no-edit documents, warn if the real background is not plain
  bgPlain=null;
  if(cut&&$('rmbg').value!=='1'){
    const W0=img.width,H0=img.height,c1=document.createElement('canvas');c1.width=W0;c1.height=H0;const g1=c1.getContext('2d');g1.drawImage(img,0,0);
    const A=g1.getImageData(0,0,W0,H0).data,M=cut.getContext('2d').getImageData(0,0,W0,H0).data;let n=0,s1=0,s2=0,lum=0;
    for(let y=0;y<H0;y+=6)for(let x=0;x<W0;x+=6){const i=(y*W0+x)*4;if(M[i+3]>20)continue;const v=0.3*A[i]+0.59*A[i+1]+0.11*A[i+2];n++;s1+=v;s2+=v*v;}
    if(n>50){const mean=s1/n,sd=Math.sqrt(Math.max(0,s2/n-mean*mean));
      bgPlain=!(sd>28||mean<(doc.id==='us'?165:150));}
  }
  em=null;showChecks();
  if(face&&!(doc.keep&&orig)){const ec=document.createElement('canvas');ec.width=stage.width*2;ec.height=stage.height*2;paint(ec.getContext('2d'),ec.width,ec.height,2);window.__emc=ec;eyesMouth(ec,false);}
  lockUI();$('pimg').closest('.card').classList.toggle('hide',!!doc.noPrint);$('outs').classList.remove('hide');$('outs').scrollIntoView({behavior:'smooth'});
});
// UK and Irish online applications: no cropping, no edits, no extra compression. Pass the original
// JPEG through byte for byte when it already fits; otherwise convert to JPEG at full size, still uncropped.
async function keepOriginal(){
  const f=orig.file,[mw,mh]=doc.px,maxB=doc.maxKB*VPB.KB,minB=(doc.minKB||0)*VPB.KB;
  const jpeg=/image\/jpe?g/i.test(f.type||'')||/\.jpe?g$/i.test(f.name||'');
  let b=f,how='Your original photo, unchanged (not cropped or edited)';
  if(!jpeg||f.size>maxB||f.size<minB){
    const L=await VPB.loadImage(f);
    b=(await VPB.encode(L.canvas,{type:'image/jpeg',maxBytes:maxB,quality:0.95})).blob;
    if(minB&&b.size<minB)b=await VPB.padJpeg(b,minB+10*VPB.KB); // adds empty bytes only; the picture is unchanged
    how='Converted to JPEG at full size (not cropped or edited)';
  }
  const kb=Math.round(b.size/VPB.KB),warn=[];
  if(orig.w<mw||orig.h<mh)warn.push(`⚠ Too small: needs at least ${mw}×${mh} px. Use your phone's main (back) camera.`);
  else if(orig.w>orig.h)warn.push('⚠ Landscape photo: take it with the phone upright so your head, shoulders and upper body fill a portrait frame.');
  $('dimg').src=URL.createObjectURL(b);blobs.d=b;blobs.dn=`visaphotobooth-${doc.id}-original-${orig.w}x${orig.h}.jpg`;
  $('dmeta').textContent=`${how} · ${orig.w}×${orig.h} px · ${kb} KB`+(warn.length?' · '+warn.join(' '):' · Size OK ✓');
  track('keep-'+doc.id+(warn.length?'-warn':'-ok'));
}
// even light on the face: compare the left and right halves of the face box in the original photo
function faceLight(){
  if(!face||!face.box||!img)return null;
  try{
    const [x,y,w,h]=face.box.map(Math.round),X=Math.max(0,x),Y=Math.max(0,y),W=Math.min(img.width-X,w),H=Math.min(img.height-Y,h);
    if(W<20||H<20)return null;
    const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(img,X,Y,W,H,0,0,W,H);
    const d=g.getImageData(0,0,W,H).data;let l=0,r=0,nl=0,nr=0;
    for(let j=Math.round(H*.2);j<H*.8;j+=3)for(let i=Math.round(W*.1);i<W*.9;i+=3){const k=(j*W+i)*4,v=.3*d[k]+.59*d[k+1]+.11*d[k+2];if(i<W/2){l+=v;nl++}else{r+=v;nr++}}
    l/=nl;r/=nr;const b=+$('bri').value/100;
    return {mean:(l+r)/2*b,diff:Math.abs(l-r)/Math.max(l,r,1)};
  }catch(e){return null}
}
// ---- eyes open / mouth closed: MediaPipe Face Mesh (Apache-2.0, fm/), ~10 MB, loaded only after a photo is made ----
// Eye openness = lid gap / eye width; mouth = inner-lip gap / mouth width. Glasses are not detected (tips cover them).
// Mouth check skipped where the rules allow a natural smile (US 2x2 family, custom form photos). Thresholds are warn-only.
let fmesh=null,em=null,emBusy=false;
const EM={eyeWarn:0.14,mouthWarn:0.12};
function loadMesh(){
  if(fmesh)return Promise.resolve(fmesh);
  return new Promise((ok,no)=>{
    const go=()=>{try{fmesh=new FaceMesh({locateFile:f=>'fm/'+(f==='face_mesh.binarypb'?'fm_graph.txt':f)});
      fmesh.setOptions({maxNumFaces:1,refineLandmarks:false,minDetectionConfidence:0.5,minTrackingConfidence:0.5});ok(fmesh);}catch(e){no(e);}};
    if(window.FaceMesh)return go();
    const sc=document.createElement('script');sc.src='fm/face_mesh.js';sc.onload=go;sc.onerror=no;document.head.append(sc);
  });
}
function meshOnce(m,c){return new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('timeout')),45000);
  m.onResults(r=>{clearTimeout(t);ok((r.multiFaceLandmarks&&r.multiFaceLandmarks[0])||null);});m.send({image:c}).catch(e=>{clearTimeout(t);no(e);});});}
function emMeasure(L,W,H){
  const d=(a,b)=>Math.hypot((L[a].x-L[b].x)*W,(L[a].y-L[b].y)*H);
  const le=d(159,145)/Math.max(1,d(33,133)),re=d(386,374)/Math.max(1,d(362,263));
  return {eye:Math.min(le,re),eyeMax:Math.max(le,re),mouth:d(13,14)/Math.max(1,d(61,291))};
}
async function eyesMouth(c,ask){
  if(emBusy||!face)return;
  const urls=['fm/face_mesh_solution_simd_wasm_bin.wasm','fm/face_mesh_solution_packed_assets.data'];
  if(!ask){const n=navigator.connection||{};const metered=n.saveData||n.type==='cellular'||/2g|3g/.test(n.effectiveType||'')||(!n.type&&window.matchMedia&&matchMedia('(pointer:coarse)').matches);
    let cached=VPB.settings.get('dl',{}).eyes;try{if(!cached&&'caches' in window)cached=!!(await caches.match(new URL(urls[0],document.baseURI).href));}catch(e){}
    if(metered&&!cached){em={state:'ask'};showChecks(true);return;}}
  emBusy=true;em={state:'busy'};showChecks(true);
  try{const m=await loadMesh(),L=await meshOnce(m,c);VPB.bigDone('eyes');
    em=L?Object.assign({state:'done'},emMeasure(L,c.width,c.height)):{state:'none'};
    track(em.state==='done'?(em.eye<EM.eyeWarn?'eyes-closed':'eyes-ok')+(em.mouth>EM.mouthWarn?'-mouth-open':''):'eyes-noface');
  }catch(e){em={state:'fail'};track('eyes-fail');}
  emBusy=false;showChecks(true);
}
// pass/fail list under the finished photo, so people see why it should be accepted before they download
function showChecks(again){
  const b=blobs.d,kb=b?b.size/VPB.KB:0,L=[],ok=(c,t,w)=>L.push([c?'ok':'warn',c?t:w]);
  const minKB=doc.px?(doc.minKB||0):+$('kmin').value,maxKB=doc.px?(doc.maxKB||240):+$('kmax').value;
  if(doc.keep&&orig){
    const [mw,mh]=doc.px;ok(orig.w>=mw&&orig.h>=mh,`At least ${mw}×${mh} px`,`Smaller than ${mw}×${mh} px – retake with the main camera`);
    ok(orig.h>=orig.w,'Portrait photo','Landscape photo – retake with the phone upright');
    L.push(['ok','Not cropped or edited, as the rules require']);
  }else{
    const [w,h]=outPx();L.push(['ok',`Exactly ${w}×${h} px`]);
    L.push(['ok',(doc.mmW?`${doc.mmW===50.8?'2×2 in':doc.mmW+'×'+doc.mmH+' mm'} shape`:'Requested shape')]);
    ok(!!face,'Face found','Face not detected – check your head sits inside the guide bands');
    if(face){
      const W=stage.width,H=effH(stage.height),[a,b]=doc.head,hf=st.s*(face.chin-face.crown)/H,pc=Math.round(hf*100),A=Math.round(a*100),B=Math.round(b*100);
      ok(hf>=a-0.02&&hf<=b+0.02,`Head height about ${pc}% of the photo (rule: ${A}–${B}%)`,hf<a?`Head too small (about ${pc}%, rule ${A}–${B}%) – zoom in until your chin sits in the band`:`Head too big (about ${pc}%, rule ${A}–${B}%) – zoom out until your chin sits in the band`);
      const cx=st.x+st.s*(face.cx-img.width/2);ok(Math.abs(cx-W/2)/W<=0.06,'Face centred','Face is off-centre – drag it onto the middle line');
      ok(st.y+st.s*(face.crown-img.height/2)>=H*0.02,'Space above the head','Top of the head is cut off – drag the photo down a little');
      const tilt=face.ang+(+$('rot').value);ok(Math.abs(tilt)<=4,'Head straight',`Head tilted about ${Math.round(Math.abs(tilt))}° – use Straighten`);
      if(fq){const T=VPB.FQ;
        L.push([fq.sharp<T.blurWarn?'warn':'ok',fq.sharp<T.blurBad?'Photo is blurry – hold the phone steady, tap your face on screen to focus, and retake':fq.sharp<T.blurWarn?'Photo looks a little soft – retake in good light with the phone held steady':'Sharp and in focus']);
        if(fq.yaw!==null)ok(Math.abs(fq.yaw)<=T.yawWarn,'Looking straight at the camera','Head turned to one side – face the camera squarely and look straight into the lens');
        ok(fq.glare<=T.glareWarn,'No glare on the face','Shine or glare on the face – turn off the flash and use soft light from a window');
        const need=doc.head[0]*outPx()[1];ok(fq.facePx*1.28>=need*0.8,'Enough detail for this size',`Low detail – your face is only about ${Math.round(fq.facePx*1.28)} px tall in the original, ${Math.round(need)} px needed. Move closer or use the main camera`);}
      const li=faceLight();
      if(li){ok(li.diff<=0.25,'Even light on the face','One side of the face is darker (shadow) – face a window or lamp straight on and retake');
        ok(li.mean>=75&&li.mean<=225,'Face brightness OK',li.mean<75?'Face looks too dark – add light or raise Brightness':'Face looks washed out – lower Brightness or avoid direct flash');}
    }
    const rb=$('rmbg').value==='1'&&cut;ok(rb||doc.noEdit,rb?'Background replaced with a plain colour':'Background kept as taken','Background kept as taken – make sure the wall behind you is plain and light');
  }
  if(face&&em&&!(doc.keep&&orig)){
    if(em.state==='done'){ok(em.eye>=EM.eyeWarn,'Eyes open',em.eyeMax>=EM.eyeWarn?'One eye looks closed or half-closed – open both eyes fully and retake':'Eyes look closed or half-closed – open your eyes and look at the camera');
      if(!/^(us|oci|inv|ex)$/.test(doc.id))ok(em.mouth<=EM.mouthWarn,'Mouth closed','Mouth looks open or teeth showing – close your mouth and keep a neutral expression');}
    else if(em.state==='busy')L.push(['wait','Checking eyes and mouth…']);
    else if(em.state==='ask')L.push(['wait','Eyes and mouth not checked yet <button type="button" class="linkbtn" id="emgo">Check now (10 MB, once)</button>']);
  }
  if(bgPlain!==null)ok(bgPlain,'Background looks plain and light','Background is not plain and light – likely to be rejected. Retake against a plain '+(doc.id==='us'?'white or off-white':'light')+' wall');
  ok((!minKB||kb>=minKB)&&kb<=maxKB,`File size ${Math.round(kb)} KB (${minKB?minKB+(maxKB>=1000?' KB':'')+'–':'up to '}${maxKB>=1000?maxKB/1000+' MB':maxKB+' KB'})`,`File size ${Math.round(kb)} KB – outside ${minKB}–${maxKB} KB`);
  L.push(['ok','JPEG file']);
  const ic={ok:'✓',warn:'!',wait:'…'},nw=L.filter(x=>x[0]==='warn').length;
  const verdict=nw?`<li class="ck verdict warn">⚠ ${nw} thing${nw>1?'s':''} to fix before you submit</li>`:`<li class="ck verdict ok">✅ Ready – passed all ${L.filter(x=>x[0]==='ok').length} automatic checks</li>`;
  if(!again)track(nw?'checks-warn-'+doc.id:'checks-pass-'+doc.id);
  const li=([c,t])=>`<li class="ck ${c}"><span class="ic" aria-hidden="true">${ic[c]}</span><span>${t}</span></li>`,pass=L.filter(x=>x[0]==='ok');
  // scorecard: the four things offices check first, as chips right above the download button
  const pick=(re)=>{const x=L.find(([c,t])=>re.test(t));return x?x[0]:null;},chip=(c,t)=>c?`<li class="${c}">${c==='ok'?'✓':c==='warn'?'!':'…'} ${t}</li>`:'';
  const sc=[chip(pick(/^Exactly|At least/),'Pixel size'),chip(pick(/Head (height|too)/),'Head height'),chip(pick(/^File size/),'File size'),chip(L.some(([c,t])=>/Background/.test(t)&&c==='warn')?'warn':pick(/Background/),'Background'),chip(pick(/^Eyes|eye looks|Eyes look/),'Eyes open')].join('');
  $('dchk').innerHTML=(sc?`<li class="ck sc"><ul class="score" aria-label="Key checks">${sc}</ul></li>`:'')+verdict+L.filter(x=>x[0]==='warn'||x[0]==='wait').map(li).join('')+
    (pass.length?`<li class="ck more"><details><summary>${nw?'See the '+pass.length+' checks it passed':'See all '+pass.length+' checks'}</summary><ul class="checks">${pass.map(li).join('')}</ul></details></li>`:'')+
    `<li class="ck self"><span><b>Check yourself:</b> ${doc.tips.join(' · ')}.</span></li>`+
    '<li class="ck note"><span>Officers also check things software can\'t, like how recent the photo is. <a href="passport-photo-checker/">Check another photo</a></span></li>';
}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='emgo'&&window.__emc){track('eyes-ask-yes');eyesMouth(window.__emc,true);}});
function famUI(){
  const k=family.length,full=slots&&k+2>slots;
  $('famadd').disabled=!lastOne||full;$('famclr').classList.toggle('hide',!k);
  $('famst').textContent=k?`${k+1} people on this sheet. Add the next person, or download it now.`+(full?' The sheet is full.':'')
    :'Family applying together? Put everyone on one print and pay for one 4×6 photo.';
}
$('famadd').addEventListener('click',()=>{
  if(!lastOne)return;
  if(!familyOK()){track('family-needs-plan-'+doc.id);planBox(true,'Putting several people on one sheet is part of the Family and 1-year plans.');return;}family.push({c:lastOne,id:doc.id});lastOne=null;track('family-add-'+(family.length+1));famUI();
  $('famst').textContent=`Saved. Now upload the next person's photo and tap Make my photo. Their copies are added to this sheet (${family.length+1} people).`;
  document.querySelector('.booth').scrollIntoView({behavior:'smooth'});$('file').click();
});
$('famclr').addEventListener('click',()=>{family=[];track('family-clear');window.__regen=true;$('make').click();});
// ---- live camera guide: shows the document's frame and oval over the camera and says what to fix
// before the photo is taken. Uses the same on-device face model; frames are never stored or sent. ----
(function(){
  const go=$('camgo');
  if(!go||!fd||!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return;
  go.classList.remove('hide');
  let ov,video,cv,cg,hintEl,capBtn,autoBtn,stream=null,facing='user',iv=0,raf=0,busy=false,state={ok:false,msg:''},auto=false,goodSince=0,count=0,said='',saidAt=0;
  const sc=document.createElement('canvas'),sg=sc.getContext('2d',{willReadFrequently:true});
  function build(){
    ov=document.createElement('div');ov.className='cam hide';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Camera with live guide');
    ov.innerHTML='<div class="camtop"><span class="camdoc" id="camdoc"></span><button class="camx" id="camx" type="button" aria-label="Close camera">×</button></div>'+
      '<div class="camview"><video id="camv" playsinline muted></video><canvas id="camc"></canvas></div>'+
      '<p class="camhint" id="camhint" aria-live="polite">Starting the camera…</p>'+
      '<div class="camacts"><button class="btn sec" id="camflip" type="button">🔄 Switch camera</button><button class="btn sec" id="camauto" type="button" aria-pressed="false">⏱ Auto-capture: off</button><button class="btn pri" id="camsnap" type="button">📸 Take photo</button></div>'+
      '<p class="camnote">Tip: the back camera gives a sharper photo – ask someone to hold the phone at eye level, 1–1.5 m away.</p>';
    document.body.appendChild(ov);
    video=$('camv');cv=$('camc');cg=cv.getContext('2d');hintEl=$('camhint');capBtn=$('camsnap');autoBtn=$('camauto');
    $('camx').addEventListener('click',close);
    $('camflip').addEventListener('click',()=>{facing=facing==='user'?'environment':'user';start();track('cam-flip');});
    autoBtn.addEventListener('click',()=>{auto=!auto;autoBtn.setAttribute('aria-pressed',auto);autoBtn.textContent='⏱ Auto-capture: '+(auto?'on':'off');goodSince=0;count=0;});
    capBtn.addEventListener('click',snap);
    ov.addEventListener('keydown',e=>{if(e.key==='Escape')close();
      if(e.key==='Tab'){const f=[...ov.querySelectorAll('button')],i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}});
  }
  function say(t,ok){
    state={ok,msg:t};hintEl.classList.toggle('good',!!ok);
    if(t!==said&&Date.now()-saidAt>1200){hintEl.textContent=t;said=t;saidAt=Date.now();}
  }
  async function start(){
    stopStream();say('Starting the camera…');
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:facing,width:{ideal:1920},height:{ideal:1080}}});
      video.srcObject=stream;await video.play();
    }catch(e){
      hintEl.textContent=e&&e.name==='NotAllowedError'?'Camera access is blocked. Allow the camera for this site in your browser settings, or close this and upload a photo instead.':'No camera could be opened. Close this and upload a photo instead.';
      said=hintEl.textContent;track('cam-error');return;
    }
    clearInterval(iv);iv=setInterval(check,250);cancelAnimationFrame(raf);paint();
  }
  function stopStream(){clearInterval(iv);cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;}
  // the part of the camera picture that matches the document's shape
  // documents kept as taken (UK/Irish online) are framed exactly; all others are taken as a natural
  // head-and-shoulders shot (3:4) and cropped to the document afterwards, so nobody has to sit too close
  const target=()=>doc.keep?doc.head:[0.36,0.58];
  function frame(){const vw=video.videoWidth,vh=video.videoHeight,[w,h]=doc.keep?outPx():[3,4],r=w/h;let cw=vw,ch=vw/r;if(ch>vh){ch=vh;cw=vh*r;}return {x:(vw-cw)/2,y:(vh-ch)/2,w:cw,h:ch,vw,vh};}
  function paint(){
    raf=requestAnimationFrame(paint);
    if(!video.videoWidth)return;
    const f=frame(),W=Math.min(720,Math.round(f.w)),H=Math.round(W*f.h/f.w);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    cg.save();if(facing==='user'){cg.translate(W,0);cg.scale(-1,1);}
    cg.drawImage(video,f.x,f.y,f.w,f.h,0,0,W,H);cg.restore();
    const [a,b]=target(),top=H*(1-b)*0.45,mid=(a+b)/2;
    cg.save();cg.lineWidth=Math.max(3,W/140);cg.strokeStyle=state.ok?'#2ecc71':'rgba(255,255,255,.95)';cg.setLineDash(state.ok?[]:[10,8]);
    cg.beginPath();cg.ellipse(W/2,top+H*mid/2,H*mid*0.37,H*mid/2,0,0,Math.PI*2);cg.stroke();cg.restore();
    if(count){cg.save();cg.fillStyle='rgba(0,0,0,.35)';cg.fillRect(0,0,W,H);cg.fillStyle='#fff';cg.font=`800 ${Math.round(H/4)}px Archivo,sans-serif`;cg.textAlign='center';cg.textBaseline='middle';cg.fillText(count,W/2,H/2);cg.restore();}
  }
  function check(){
    if(busy||!video.videoWidth||!stream)return;busy=true;
    fd.onResults(r=>{busy=false;judge(r.detections||[]);});
    fd.send({image:video}).catch(()=>{busy=false;});
  }
  function judge(D){
    const f=frame(),mirror=facing==='user';
    if(!D.length)return say('Put your face inside the oval, looking at the camera.');
    if(D.length>1)return say('Only one person may be in the photo.');
    const b=D[0].boundingBox,L=D[0].landmarks||[],fh=b.height*f.vh,head=fh*1.28/f.h,[a,z]=target();
    const cx=(b.xCenter*f.vw-f.x)/f.w,crown=((b.yCenter*f.vh-fh*0.92)-f.y)/f.h,chin=((b.yCenter*f.vh+fh*0.36)-f.y)/f.h;
    if(head<a-0.04)return say(doc.keep?'Move a little closer – head and shoulders should fill the frame.':'Move a little closer.');
    if(head>z+0.04)return say('Move back a little – keep your shoulders in the picture.');
    if(Math.abs(cx-0.5)>0.07)return say(mirror?(cx>0.5?'Move a little to your left.':'Move a little to your right.'):'Centre the face in the oval.');
    if(crown<0.01||chin>0.97)return say('Keep your whole head inside the frame – line up with the oval.');
    if(L[0]&&L[1]){let ang=Math.abs(Math.atan2((L[1].y-L[0].y)*f.vh,(L[1].x-L[0].x)*f.vw)*180/Math.PI);if(ang>90)ang=180-ang;if(ang>7)return say('Keep your head level – don\'t tilt it.');}
    if(L[0]&&L[1]&&L[2]){const ed=Math.abs(L[1].x-L[0].x);if(ed&&Math.abs((L[2].x-(L[0].x+L[1].x)/2)/ed)>VPB.FQ.yawWarn)return say('Turn to face the camera straight on.');}
    // light on the face: overall level and left/right balance
    const x=Math.max(0,(b.xCenter-b.width*0.4)*f.vw),y=Math.max(0,(b.yCenter-b.height*0.3)*f.vh),w=Math.min(f.vw-x,b.width*0.8*f.vw),h=Math.min(f.vh-y,b.height*0.6*f.vh);
    sc.width=48;sc.height=36;sg.drawImage(video,x,y,w,h,0,0,48,36);const d=sg.getImageData(0,0,48,36).data;let l=0,r=0,hot=0;
    for(let i=0;i<48*36;i++){const v=0.299*d[4*i]+0.587*d[4*i+1]+0.114*d[4*i+2];if((i%48)<24)l+=v;else r+=v;if(v>=250)hot++;}
    l/=864;r/=864;const mean=(l+r)/2;
    if(mean<80)return say('Too dark – face a window or turn on a light in front of you.');
    if(mean>225||hot/1728>VPB.FQ.glareWarn)return say('Too bright or shiny – turn off the flash and avoid direct sun.');
    if(Math.abs(l-r)/Math.max(l,r,1)>0.25)return say('Shadow on one side of your face – turn so the light is in front of you.');
    say('Looks good – hold still and take the photo.',true);
    if(auto){if(!goodSince){goodSince=Date.now();}else if(!count&&Date.now()-goodSince>700){countdown();}}
  }
  function countdown(){count=3;const t=setInterval(()=>{if(!stream){clearInterval(t);count=0;return;}
    if(!state.ok){clearInterval(t);count=0;goodSince=0;return;}count--;if(!count){clearInterval(t);snap();}},800);}
  // full-resolution still where the browser can take one (Android Chrome), else the current video frame
  async function grab(){
    try{
      if(window.ImageCapture&&stream){const t=stream.getVideoTracks()[0],ic=new ImageCapture(t);
        const bl=await Promise.race([ic.takePhoto(),new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),4000))]);
        if(bl&&bl.size>20000)return bl;}
    }catch(e){}
    const c=document.createElement('canvas');c.width=video.videoWidth;c.height=video.videoHeight;c.getContext('2d').drawImage(video,0,0);
    return new Promise(r=>c.toBlob(r,'image/jpeg',0.95));
  }
  let snapping=false;
  async function snap(){
    if(!video.videoWidth||snapping)return;snapping=true;
    const good=state.ok;say('Taking the photo…');
    const bl=await grab();snapping=false;if(!bl)return;
    track('cam-capture-'+(good?'ready':'not-ready'));close();
    for(let i=0;i<20&&busy;i++)await new Promise(r=>setTimeout(r,50)); // let the last live check finish first
    loadFile(new File([bl],'camera-photo.jpg',{type:bl.type||'image/jpeg'}));
  }
  function open(){
    if(!ov)build();track('cam-open-'+doc.id);
    facing=doc.keep?'environment':'user';
    $('camdoc').textContent=doc.name;ov.classList.remove('hide');document.body.classList.add('camopen');
    goodSince=0;count=0;said='';start();capBtn.focus();
  }
  function close(){stopStream();count=0;if(ov)ov.classList.add('hide');document.body.classList.remove('camopen');go.focus();}
  go.addEventListener('click',open);
})();
setDoc();
}

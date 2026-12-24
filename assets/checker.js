/* Passport photo checker: opens a photo the visitor already has and checks it against the
   chosen document's rules (pixels, shape, file size, format, one face, head size, tilt, centring,
   background). Everything runs on this device. Rules come from window.CHECK_SPECS (build.py). */
(function(){
'use strict';
const V=window.VPB,$=V.$,SPECS=window.CHECK_SPECS||{};
let fd=null,last=null;

// ---------- document picker ----------
const sel=$('cdoc');
Object.keys(SPECS).forEach(id=>{const o=document.createElement('option');o.value=id;o.textContent=SPECS[id].name;sel.appendChild(o);});
const saved=V.settings.get('checker',{doc:Object.keys(SPECS)[0]});
const q=new URLSearchParams(location.search).get('doc');
sel.value=SPECS[q]?q:(SPECS[saved.doc]?saved.doc:Object.keys(SPECS)[0]);
sel.addEventListener('change',()=>{V.settings.set('checker',{doc:sel.value});if(last)show();});

// ---------- face detection (same local model as the photo maker) ----------
function getFd(){
  if(fd||!window.FaceDetection)return fd;
  try{
    const FM={'face_detection_short.binarypb':'fd_graph.txt','face_detection_short_range.tflite':'fd_model.txt'};
    fd=new FaceDetection({locateFile:f=>'fd/'+(FM[f]||f)});
    fd.setOptions({model:'short',minDetectionConfidence:0.5});
  }catch(e){fd=null;}
  return fd;
}
function detect(canvas){
  return new Promise(res=>{
    const f=getFd();if(!f)return res(null);
    const t=setTimeout(()=>res(null),30000);
    f.onResults(r=>{clearTimeout(t);res(r.detections||[]);});
    f.send({image:canvas}).catch(()=>{clearTimeout(t);res(null);});
  });
}

// ---------- background: brightness and evenness of the top corners ----------
function background(c,face){
  const g=c.getContext('2d'),W=c.width,H=c.height;
  const zone=(x0,y0,x1,y1)=>{const d=g.getImageData(x0,y0,Math.max(1,x1-x0),Math.max(1,y1-y0)).data,L=[];
    for(let i=0;i<d.length;i+=16)L.push(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]);return L;};
  let top=Math.round(H*0.14);
  if(face)top=Math.max(4,Math.min(top,Math.round((face.yMin)*H*0.6)));
  const L=zone(0,0,Math.round(W*0.18),top).concat(zone(Math.round(W*0.82),0,W,top));
  const m=L.reduce((a,b)=>a+b,0)/L.length,sd=Math.sqrt(L.reduce((a,b)=>a+(b-m)*(b-m),0)/L.length);
  return {mean:m,sd};
}

// ---------- open the photo and find the face once ----------
async function run(file){
  $('res').classList.remove('hide');$('list').innerHTML='';$('st').textContent='Checking…';$('fix').classList.add('hide');$('allw').classList.add('hide');
  let im;
  try{im=await V.loadImage(file,1600);}catch(e){$('st').textContent='This file could not be opened as an image.';return;}
  $('pv').src=im.canvas.toDataURL('image/jpeg',0.85);$('pv').classList.remove('hide');
  $('st').textContent='Looking for the face…';
  const det=await detect(im.canvas);
  last={file,im,det,fq:det&&det.length===1?V.faceQuality(im.canvas,det[0]):null,bg:det&&det.length===1?background(im.canvas,{yMin:det[0].boundingBox.yCenter-det[0].boundingBox.height/2}):null};
  show(true);
}

// ---------- the checks for one document ----------
function evaluate(S,P){
  const {file,im,det}=P,out=[],add=(lvl,txt)=>out.push([lvl,txt]);
  const W=im.w,H=im.h,kb=file.size/1000;
  const jpeg=/jpe?g$/i.test(file.type)||/\.jpe?g$/i.test(file.name||'');
  if(S.jpeg)add(jpeg?'ok':'bad',jpeg?'JPEG file':'Not a JPEG ('+(file.type||'unknown type')+'). This form needs a JPEG.');
  if(S.types){const ext=((file.type||'').split('/')[1]||(file.name||'').split('.').pop()||'').toLowerCase(),ok=S.types.includes(ext);
    add(ok?'ok':'bad',ok?'File type accepted ('+ext.toUpperCase()+')':'File type not accepted ('+(ext||'unknown')+'). Use JPG, PNG, HEIC or HEIF.');}
  if(S.exact){const ok=W===S.exact[0]&&H===S.exact[1];add(ok?'ok':'bad',`Size ${W}×${H} px`+(ok?'':` – must be exactly ${S.exact[0]}×${S.exact[1]} px`));}
  else{
    if(S.square){const ok=W===H;add(ok?'ok':'bad',ok?`Square (${W}×${H} px)`:`Not square (${W}×${H} px) – width and height must be equal`);}
    if(S.ratio){const r=W/H,ok=Math.abs(r-S.ratio[0]/S.ratio[1])/(S.ratio[0]/S.ratio[1])<0.02;
      add(ok?'ok':'bad',ok?`Shape ${S.ratio[0]}:${S.ratio[1]} (${W}×${H} px)`:`Wrong shape (${W}×${H} px) – it should be ${S.ratio[0]}:${S.ratio[1]}, like ${S.shapeName}`);}
    if(S.min){const ok=W>=S.min[0]&&H>=S.min[1];add(ok?'ok':'bad',ok?`Big enough (at least ${S.min[0]}×${S.min[1]} px)`:`Too small: ${W}×${H} px – needs at least ${S.min[0]}×${S.min[1]} px`);}
    if(S.max){const ok=W<=S.max[0]&&H<=S.max[1];if(!ok)add('bad',`Too large: ${W}×${H} px – at most ${S.max[0]}×${S.max[1]} px`);}
  }
  const sz=v=>v>=1000?(v/1000).toFixed(v%1000?1:0)+' MB':v+' KB';
  if(S.kb){const [mn,mx]=S.kb,ok=(!mn||kb>=mn)&&(!mx||kb<=mx);
    add(ok?'ok':'bad',`File size ${kb<1000?kb.toFixed(0)+' KB':(kb/1000).toFixed(2)+' MB'}`+(ok?'':` – must be ${mn?sz(mn)+' to '+sz(mx):'at most '+sz(mx)}`));}
  if(det===null){add('warn','Face check unavailable in this browser. Check the face size by eye.');}
  else if(!det.length){add('bad','No face found. Use a clear, front-facing photo.');}
  else if(det.length>1){add('bad',`${det.length} faces found. Only one person may be in the photo.`);}
  else{
    const b=det[0].boundingBox,Lm=det[0].landmarks||[];
    const head=b.height*1.28; // chin to crown, estimated from the face box
    if(S.head){const [a,z]=S.head,lo=a-0.04,hi=z+0.04;
      const pct=Math.round(head*100);
      const ok=head>=lo&&head<=hi,way=head<a-0.10||head>z+0.10;
      add(ok?'ok':(way?'bad':'warn'),`Head is about ${pct}% of the photo height`+(ok?` (needs ${Math.round(a*100)}–${Math.round(z*100)}%)`:
        ` – needs ${Math.round(a*100)}–${Math.round(z*100)}%. ${head<a?'Move closer or crop tighter.':'Step back or crop wider.'}`));}
    // US online renewal: no published head percentage; wants the original photo with room to crop in the application
    if(S.cropLater){const pct=Math.round(head*100),ok=head<=0.73;add(ok?'ok':'warn',ok?`Room around the face (head is about ${pct}% of the height). You can position or crop it in the application.`:`Head fills about ${pct}% of the photo height – step back so your full head and shoulders show, with room around them.`);}
    const cx=b.xCenter;add(Math.abs(cx-0.5)<0.06?'ok':'warn',Math.abs(cx-0.5)<0.06?'Face centred':'Face is off-centre – centre it left to right');
    if(Lm[0]&&Lm[1]){const ang=Math.abs(Math.atan2((Lm[1].y-Lm[0].y)*H,(Lm[1].x-Lm[0].x)*W)*180/Math.PI);
      const a=ang>90?180-ang:ang;add(a<=4?'ok':'warn',a<=4?'Head straight':`Head tilted about ${Math.round(a)}° – keep it level`);}
    const q=P.fq,T=V.FQ;
    if(q){
      add(q.sharp<T.blurBad?'bad':q.sharp<T.blurWarn?'warn':'ok',q.sharp<T.blurBad?'Photo is blurry – retake it with the phone held steady and the face in focus':q.sharp<T.blurWarn?'Photo looks a little soft – a sharper photo is safer':'Sharp and in focus');
      if(q.yaw!==null)add(Math.abs(q.yaw)<=T.yawWarn?'ok':'warn',Math.abs(q.yaw)<=T.yawWarn?'Looking straight at the camera':'Head turned to one side – face the camera squarely');
      add(q.glare<=T.glareWarn?'ok':'warn',q.glare<=T.glareWarn?'No glare on the face':'Shine or glare on the face – avoid flash and direct light');
    }
    const bg=P.bg,light=bg.mean>=(S.white?205:170),plain=bg.sd<=24;
    add(light&&plain?'ok':'warn',light&&plain?'Background looks plain and light':
      (!light?`Background looks too dark${S.white?' – it must be white':''}`:'Background looks uneven or patterned (shadows?)'));
  }
  return out;
}

// ---------- show the chosen document, then every other document ----------
function show(first){
  const S=SPECS[sel.value],out=evaluate(S,last);
  const icon={ok:'✓',warn:'!',bad:'✗'},word={ok:'Pass',warn:'Check',bad:'Fail'};
  $('list').innerHTML=out.map(([l,t])=>`<li class="ck ${l}"><span class="ic" aria-hidden="true">${icon[l]}</span><span><span class="sr">${word[l]}: </span>${V.esc?V.esc(t):t.replace(/</g,'&lt;')}</span></li>`).join('');
  const bad=out.filter(x=>x[0]==='bad').length,warn=out.filter(x=>x[0]==='warn').length;
  $('st').textContent=bad?`${bad} problem${bad>1?'s':''} found${warn?`, ${warn} to check`:''}. `:warn?`No hard failures, ${warn} thing${warn>1?'s':''} to check.`:'Looks good for this document.';
  if(bad||warn){$('fix').href=S.page;$('fix').classList.remove('hide');}else $('fix').classList.add('hide');
  // the same photo against every document: technical checks only
  const rows=Object.keys(SPECS).map(id=>{const o=evaluate(SPECS[id],last),nb=o.filter(x=>x[0]==='bad').length,nw=o.filter(x=>x[0]==='warn').length;
    const lvl=nb?'bad':nw?'warn':'ok',txt=nb?`${nb} problem${nb>1?'s':''}`:nw?'Pass, check '+nw:'Pass';
    return `<tr class="${id===sel.value?'cur':''}"><th>${V.esc?V.esc(SPECS[id].name):SPECS[id].name}</th><td class="ck ${lvl}"><span class="ic" aria-hidden="true">${icon[lvl]}</span> ${txt}</td><td>${nb||nw?`<a href="${SPECS[id].page}">Make one →</a>`:`<button class="lnk" data-id="${id}">Details</button>`}</td></tr>`;}).join('');
  $('all').innerHTML=rows;$('allw').classList.remove('hide');
  $('all').querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{sel.value=b.dataset.id;V.settings.set('checker',{doc:sel.value});show();$('res').scrollIntoView({behavior:'smooth'});});
  if(first){V.track('checker-'+sel.value+'-'+(bad?'fail':warn?'warn':'pass'));V.done('checker');}
}

V.onFiles({input:$('files'),drop:$('drop'),accept:V.isImage,handler:fs=>run(fs[0])});
V.takeShared().then(fs=>{const f=fs.find(V.isImage);if(f){run(f);V.clearShared();}}).catch(()=>{});
})();

/* Mixed print sheet: different people and different photo sizes on one 4×6 / 5×7 / A4 / Letter print at 300 dpi.
   Each photo is cropped to its size (centre), placed with thin cut lines, and the sheet is saved as JPG (ZIP if several).
   Runs in the browser; photos are never uploaded. */
(function(){
'use strict';
const V=window.VPB,$=V.$,DPI=300,MM=DPI/25.4;
const SIZES={'50.8x50.8':'2×2 in (US, India OCI/e-Visa) – 50.8×50.8 mm','35x45':'35×45 mm (UK, Schengen, India, Australia…)','33x48':'33×48 mm (China visa)',
  '50x70':'50×70 mm (Canada passport)','35x35':'35×35 mm','40x50':'40×50 mm','45x35':'45×35 mm (landscape)','custom':'Custom size (mm)'};
const PAPER={'4x6':[1800,1200,0,'4×6 in photo print'],'5x7':[2100,1500,0,'5×7 in photo print'],'a4':[3508,2480,90,'A4 paper'],'letter':[3300,2550,90,'US Letter paper']};
const S=V.settings.get('sheet',{paper:'4x6',fill:true});
let items=[],seq=0,out=[];
const mmPx=mm=>Math.round(mm*MM);
function dims(it){
  let w,h;
  if(it.size==='custom'){w=+it.cw||35;h=+it.ch||45;}else[w,h]=it.size.split('x').map(Number);
  w=Math.min(Math.max(w,10),200);h=Math.min(Math.max(h,10),200);
  return [mmPx(w),mmPx(h),w,h];
}
// guess a size from the photo's shape (already-made photos keep their ratio)
function guess(c){
  const r=c.width/c.height;
  if(Math.abs(r-1)<0.03)return '50.8x50.8';if(Math.abs(r-50/70)<0.015)return '50x70';if(Math.abs(r-33/48)<0.012)return '33x48';
  if(r>1.15)return '45x35';return '35x45';
}
// ---------- input ----------
V.onFiles({input:$('files'),drop:$('drop'),accept:V.isImage,handler:async fs=>{
  const batch=++batchId;
  const slots=12-items.length;
  let failure='';
  cancelDraw();
  $('st').textContent='Opening…';
  for(const f of fs.slice(0,slots)){
    try{const im=await V.loadImage(f,2400);if(batch!==batchId)return;items.push({id:++seq,c:im.canvas,name:im.name,size:guess(im.canvas),cw:35,ch:45,n:0});}
    catch(e){if(batch!==batchId)return;failure=`${f.name}: ${e.message}`;}
  }
  $('st').textContent=failure||(fs.length>slots?'Up to 12 different photos per sheet.':'');
  V.track('sheet-add-'+items.length);
  list();draw();
}});
function list(){
  const L=$('slist');
  L.innerHTML=items.map(it=>{
    const t=V.scaled(it.c,Math.round(64*it.c.width/it.c.height),64).toDataURL('image/jpeg',0.7);
    return `<li class="sitem" data-id="${it.id}"><img src="${t}" alt="" height="64"><div class="sopts">`+
      `<select data-k="size" aria-label="Print size">${Object.entries(SIZES).map(([k,v])=>`<option value="${k}"${k===it.size?' selected':''}>${v}</option>`).join('')}</select>`+
      `<div class="row sc${it.size==='custom'?'':' hide'}"><input data-k="cw" type="number" min="10" max="200" value="${it.cw}" aria-label="Width in mm" inputmode="decimal"> × <input data-k="ch" type="number" min="10" max="200" value="${it.ch}" aria-label="Height in mm" inputmode="decimal"> mm</div>`+
      `<label class="scopies">Copies <input data-k="n" type="number" min="0" max="60" value="${it.n||''}" placeholder="auto" inputmode="numeric"></label>`+
      `<button type="button" class="linkbtn" data-rm>Remove</button></div></li>`;
  }).join('');
  L.querySelectorAll('.sitem').forEach(li=>{
    const it=items.find(x=>x.id===+li.dataset.id);
    li.querySelectorAll('[data-k]').forEach(el=>el.addEventListener('change',()=>{
      it[el.dataset.k]=el.dataset.k==='size'?el.value:Math.max(0,+el.value||0);
      if(el.dataset.k==='size')li.querySelector('.sc').classList.toggle('hide',el.value!=='custom');
      draw();
    }));
    li.querySelector('[data-rm]').onclick=()=>{items=items.filter(x=>x!==it);list();draw();};
  });
  $('sres').classList.toggle('hide',!items.length);
}
// ---------- layout: shelf packing, tries both orientations and a few gaps ----------
function packOne(list,W,H,m,gap){
  // list: [{w,h,it}] → sheets: [[{x,y,w,h,it}]]
  const sorted=[...list].sort((a,b)=>b.h-a.h||b.w-a.w),sheets=[];let cur=[],x=m,y=m,rowH=0;
  for(const p of sorted){
    if(p.w>W-2*m||p.h>H-2*m)return null;
    if(x+p.w>W-m+0.5){x=m;y+=rowH+gap;rowH=0;}
    if(y+p.h>H-m+0.5){sheets.push(cur);cur=[];x=m;y=m;rowH=0;}
    cur.push({x,y,w:p.w,h:p.h,it:p.it});x+=p.w+gap;rowH=Math.max(rowH,p.h);
  }
  if(cur.length)sheets.push(cur);
  return sheets;
}
function pack(list){
  const [PW,PH,m]=PAPER[S.paper];let best=null;
  for(const [W,H] of [[PW,PH],[PH,PW]])for(const gap of (m?[24]:[24,10,2,0])){
    const s=packOne(list,W,H,m,gap);if(!s)continue;
    const score=s.length*1e6-s[s.length-1].length;
    if(!best||score<best.score||(score===best.score&&gap>best.gap))best={sheets:s,W,H,m,gap,score};
  }
  return best;
}
function instances(){
  const r=[];
  for(const it of items){const [w,h]=dims(it);for(let i=0;i<(it.n||1);i++)r.push({w,h,it});}
  return r;
}
function layout(){
  let base=instances();if(!base.length)return null;
  let L=pack(base);if(!L)return {tooBig:true};
  // fill empty space on the last sheet with more copies of the "auto" photos, taking turns
  const auto=items.filter(it=>!it.n);
  if(S.fill&&auto.length){
    for(let round=0,added=1;added&&round<80;round++){
      added=0;
      for(const it of auto){
        const [w,h]=dims(it),t=base.concat([{w,h,it}]),L2=pack(t);
        if(L2&&L2.sheets.length===L.sheets.length){base=t;L=L2;added++;}
      }
    }
  }
  return L;
}
// ---------- draw ----------
function crop(src,w,h){
  // centre crop to the target ratio, then scale
  const r=w/h,sr=src.width/src.height;let sx=0,sy=0,sw=src.width,sh=src.height;
  if(sr>r){sw=sh*r;sx=(src.width-sw)/2;}else if(sr<r){sh=sw/r;sy=(src.height-sh)/2;}
  const t=V.canvas(sw,sh);t.getContext('2d').drawImage(src,sx,sy,sw,sh,0,0,t.width,t.height);
  return V.scaled(t,w,h,'#fff');
}
let timer=0,revision=0,batchId=0;
function cancelDraw(){
  clearTimeout(timer);revision++;out=[];
  $('sdl').disabled=true;
  const box=$('sprev');
  box.querySelectorAll('img').forEach(im=>URL.revokeObjectURL(im.src));
  box.replaceChildren();
}
function draw(){
  cancelDraw();
  const rev=revision;
  $('smeta').textContent=items.length?'Preparing your sheet…':'';
  timer=setTimeout(()=>drawNow(rev).catch(()=>{
    if(rev!==revision)return;
    cancelDraw();$('smeta').textContent='Could not prepare the print sheet. Try fewer photos.';
  }),60);
}
async function drawNow(rev){
  const box=$('sprev');
  if(!items.length){$('smeta').textContent='';return;}
  const L=layout();
  if(!L){$('smeta').textContent='Check your photo dimensions.';return;}
  if(L.tooBig){$('smeta').innerHTML='<span class="bad">A photo is bigger than this paper. Pick a bigger paper or a smaller size.</span>';return;}
  const cache=new Map(),cutW=[];
  for(const [i,sh] of L.sheets.entries()){
    const P=V.canvas(L.W,L.H),g=P.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,L.W,L.H);
    g.strokeStyle='#b4b4b4';g.lineWidth=1;
    for(const p of sh){
      const key=p.it.id+'_'+p.w+'x'+p.h;if(!cache.has(key))cache.set(key,crop(p.it.c,p.w,p.h));
      g.drawImage(cache.get(key),p.x,p.y);g.strokeRect(p.x-.5,p.y-.5,p.w+1,p.h+1);
    }
    // credit in the free margin, below the lowest photo, only if there is room
    const low=Math.max(...sh.map(p=>p.y+p.h)),mb=L.H-low;
    if(mb>=40){const fs=Math.min(26,Math.floor(mb*0.4));g.fillStyle='#9a9a9a';g.font=`600 ${fs}px Inter,Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';
      g.fillText('Free photo print sheets: visaphotobooth.com',L.W/2,low+mb/2);}
    const blob=await V.toBlob(P,'image/jpeg',0.95);
    if(rev!==revision)return;
    if(!blob)throw Error('export failed');
    out.push({name:`visaphotobooth-print-sheet-${S.paper}${L.sheets.length>1?'-'+(i+1):''}.jpg`,blob});
    const im=new Image();im.src=URL.createObjectURL(blob);im.alt=`Print sheet ${i+1}`;im.className='pv';box.appendChild(im);
  }
  $('sdl').disabled=!out.length;
  const cnt=new Map();L.sheets.flat().forEach(p=>cnt.set(p.it,(cnt.get(p.it)||0)+1));
  const [,,,pname]=PAPER[S.paper];
  $('smeta').textContent=`${L.sheets.length} × ${pname} (${L.W}×${L.H} px, 300 dpi) · `+items.map((it,k)=>{const [,,w,h]=dims(it);return `photo ${k+1}: ${cnt.get(it)||0} at ${w}×${h} mm`;}).join(' · ');
  if(cropWarn())$('smeta').textContent+=' · some photos were cropped to fit their size';
}
function cropWarn(){return items.some(it=>{const [,,w,h]=dims(it);return Math.abs(it.c.width/it.c.height-w/h)>0.03;});}
// ---------- settings ----------
$('spaper').value=S.paper;$('sfill').checked=!!S.fill;
$('spaper').addEventListener('change',()=>{S.paper=$('spaper').value;V.settings.set('sheet',S);V.track('sheet-paper-'+S.paper);draw();});
$('sfill').addEventListener('change',()=>{S.fill=$('sfill').checked;V.settings.set('sheet',S);draw();});
$('sdl').addEventListener('click',async()=>{
  if(!out.length)return;
  if(out.length===1)await V.save(out[0].name,out[0].blob);
  else await V.save('visaphotobooth-print-sheets.zip',await V.zip(out));
  V.track('sheet-download-'+items.length+'-photos');V.done('sheet');
});
$('sclr').addEventListener('click',()=>{batchId++;items=[];$('st').textContent='';list();draw();});
})();

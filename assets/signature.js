/* Signature: photo of a signature on paper → clean transparent PNG, or a white JPG at exact px / KB for forms. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const KEY='signature';
let S=V.settings.get(KEY,{th:5,ink:'black',fw:'',fh:'',kmin:'',kmax:''});
// a landing page or link can preset the form size: ?fw=140&fh=60&kmin=10&kmax=20 (e.g. from the bank exam kit)
{const q=new URLSearchParams(location.search),P=Object.assign({},window.TOOL_PRESET||{});['fw','fh','kmin','kmax'].forEach(k=>{if(/^\d+$/.test(q.get(k)||''))P[k]=+q.get(k);});
 ['fw','fh','kmin','kmax'].forEach(k=>{if(P[k])S[k]=P[k];});}
let src=null,name='signature',sig=null,outs=null,gen=0,timer=null;
const INK=V.INK;

function syncUI(){['th','ink','fw','fh','kmin','kmax'].forEach(k=>$(k).value=S[k]);}
function readUI(){
  const num=id=>{const v=parseInt($(id).value,10);return v>0?v:'';};
  S={th:+$('th').value,ink:$('ink').value,fw:num('fw'),fh:num('fh'),kmin:num('kmin'),kmax:num('kmax')};V.settings.set(KEY,S);
}
['th','ink','fw','fh','kmin','kmax'].forEach(i=>$(i).addEventListener('input',()=>{readUI();clearTimeout(timer);timer=setTimeout(update,i==='th'?120:350);}));

const extract=c=>V.extractInk(c,S.th,INK[S.ink]);
// the signature on white, either at its own size or fitted inside the exact pixels a form asks for
function onWhite(s){
  let W=S.fw,H=S.fh;
  if(W&&!H)H=Math.round(W*s.height/s.width);
  if(H&&!W)W=Math.round(H*s.width/s.height);
  if(!W){W=s.width;H=s.height;}
  const c=V.canvas(W,H),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);
  const k=Math.min(W*0.94/s.width,H*0.9/s.height),dw=s.width*k,dh=s.height*k;
  g.imageSmoothingQuality='high';g.drawImage(V.scaled(s,dw,dh),(W-dw)/2,(H-dh)/2);
  return c;
}
async function update(){
  if(!src)return;
  const my=++gen;outs=null;
  sig=extract(src);
  if(!sig){$('pv').classList.add('hide');$('st').textContent='No signature found. Use a photo of dark ink on plain white paper, or raise the strength.';$('acts').classList.add('hide');return;}
  // keep the PNG a sensible size
  const big=Math.max(sig.width,sig.height),png=big>1600?V.scaled(sig,sig.width*1600/big,sig.height*1600/big):sig;
  const pv=$('pv');pv.width=png.width;pv.height=png.height;pv.getContext('2d').drawImage(png,0,0);pv.classList.remove('hide');
  const pb=await V.toBlob(png,'image/png');
  const wc=onWhite(sig),fixed=!!(S.fw||S.fh);
  const r=await V.encode(wc,{type:'image/jpeg',maxBytes:(S.kmax||0)*V.KB,minBytes:(S.kmin||0)*V.KB,quality:0.95,fixedSize:fixed,pad:true});
  if(my!==gen)return;
  outs={png:{name:V.base(name)+'-transparent.png',blob:pb},jpg:{name:V.base(name)+`-${r.w}x${r.h}.jpg`,blob:r.blob}};
  $('acts').classList.remove('hide');
  $('pmeta').textContent=`Transparent PNG · ${png.width}×${png.height} px · ${V.fmt(pb.size)}`;
  let m=`White JPG · ${r.w}×${r.h} px · ${V.fmt(r.blob.size)}`;
  if(S.kmax&&r.blob.size>S.kmax*V.KB)m+=` – over ${S.kmax} KB: allow fewer pixels`;
  else if(S.kmin&&r.blob.size<S.kmin*V.KB)m+=` – under the ${S.kmin} KB minimum: enter larger pixel sizes`;
  else if(S.kmax||S.kmin)m+=r.padded?` ✓ (topped up to reach the ${S.kmin} KB minimum – the picture is unchanged)`:' ✓';
  $('jmeta').textContent=m;
  $('st').textContent='';
  $('shr').classList.toggle('hide',!V.canShare([new File([pb],outs.png.name,{type:'image/png'})]));
}
async function add(fs){
  const f=fs.find(V.isImage);if(!f)return;
  V.track('signature-add');name=f.name;
  try{src=(await V.loadImage(f,2000)).canvas;}catch(e){$('st').textContent='Could not open this image.';return;}
  $('drop').classList.add('small');update();
}
$('dpng').onclick=()=>{if(!outs)return;V.track('signature-download-png');V.save(outs.png.name,outs.png.blob);V.done('signature');};
$('djpg').onclick=async()=>{if(!outs)return;V.track('signature-download-jpg');if(V.pack&&await V.packPut(outs.jpg.blob,outs.jpg.name))return;V.save(outs.jpg.name,outs.jpg.blob);V.done('signature');};
if(V.pack){$('djpg').textContent='✓ Add to my pack';$('djpg').classList.replace('sec','pri');}
$('shr').onclick=()=>{if(outs)V.share([new File([outs.png.blob],outs.png.name,{type:'image/png'})],'signature');};

V.onFiles({input:$('files'),drop:$('drop'),handler:add});
syncUI();
V.takeShared().then(fs=>{if(fs.length){add(fs);V.clearShared();}});
})();

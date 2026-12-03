/* Signature: photo of a signature on paper → clean transparent PNG, or a white JPG at exact px / KB for forms. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const KEY='signature';
let S=V.settings.get(KEY,{th:5,ink:'black',fw:'',fh:'',kmin:'',kmax:''});
let src=null,name='signature',sig=null,outs=null,gen=0,timer=null;
const INK={black:[22,22,30],blue:[20,45,150]};

function syncUI(){['th','ink','fw','fh','kmin','kmax'].forEach(k=>$(k).value=S[k]);}
function readUI(){
  const num=id=>{const v=parseInt($(id).value,10);return v>0?v:'';};
  S={th:+$('th').value,ink:$('ink').value,fw:num('fw'),fh:num('fh'),kmin:num('kmin'),kmax:num('kmax')};V.settings.set(KEY,S);
}
['th','ink','fw','fh','kmin','kmax'].forEach(i=>$(i).addEventListener('input',()=>{readUI();clearTimeout(timer);timer=setTimeout(update,i==='th'?120:350);}));

// paper → transparent, ink → solid colour; cropped to the signature with a small margin
function extract(c){
  const w=c.width,h=c.height,{L,d}=V.luma(c),R=V.paperRatio(L,w,h),a=d.data;
  const hi=0.70+S.th*0.025,lo=hi-0.3;
  let x0=w,y0=h,x1=-1,y1=-1;
  const A=new Uint8ClampedArray(w*h);
  for(let i=0;i<w*h;i++){
    let t=(hi-R[i])/(hi-lo);t=t<0.08?0:t>1?1:t;A[i]=t*255;
    if(t>0.35){const x=i%w,y=(i/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  }
  if(x1<0)return null;
  const pad=Math.round(Math.max(x1-x0,y1-y0)*0.04)+4;
  x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w-1,x1+pad);y1=Math.min(h-1,y1+pad);
  const cw=x1-x0+1,ch=y1-y0+1,o=V.canvas(cw,ch),og=o.getContext('2d'),od=og.createImageData(cw,ch),b=od.data,ink=INK[S.ink];
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
    const i=(y+y0)*w+(x+x0),j=(y*cw+x)*4;
    if(ink){b[j]=ink[0];b[j+1]=ink[1];b[j+2]=ink[2];}
    else{const k=i*4,f=0.75;b[j]=a[k]*f;b[j+1]=a[k+1]*f;b[j+2]=a[k+2]*f;}
    b[j+3]=A[i];
  }
  og.putImageData(od,0,0);return o;
}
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
$('djpg').onclick=()=>{if(!outs)return;V.track('signature-download-jpg');V.save(outs.jpg.name,outs.jpg.blob);V.done('signature');};
$('shr').onclick=()=>{if(outs)V.share([new File([outs.png.blob],outs.png.name,{type:'image/png'})],'signature');};

V.onFiles({input:$('files'),drop:$('drop'),handler:add});
syncUI();
V.takeShared().then(fs=>{if(fs.length){add(fs);V.clearShared();}});
})();

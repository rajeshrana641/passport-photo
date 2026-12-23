/* Request a photo: make a link that asks someone for a photo and/or signature at an exact size.
   Everything about the request is inside the link after "#", so nothing is stored on a server and no account is needed.
   Safety: photos and signatures only, no free text from the sender, and every request says the sender is not verified. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
// Same sizes as the photo maker (assets/app.js DOCS). k = KB range checked; o = original photo kept, so only a minimum size.
const DOCS={
 'in':{n:'Indian passport photo',w:630,h:810,k:[10,250]},
 sch:{n:'Schengen visa photo',w:413,h:531,mm:'35 × 45 mm'},
 us:{n:'US visa / passport photo',w:600,h:600,k:[0,240]},
 uk:{n:'UK passport photo (printed)',w:413,h:531,mm:'35 × 45 mm'},
 ukd:{n:'UK passport photo (online)',w:600,h:750,k:[50,10000],o:1},
 ca:{n:'Canada passport photo',w:591,h:827,mm:'50 × 70 mm'},
 cav:{n:'Canada temporary visa photo',w:420,h:540,k:[0,240]},
 au:{n:'Australia passport photo',w:413,h:531,mm:'35 × 45 mm'},
 nz:{n:'New Zealand passport photo (online)',w:1200,h:1600,k:[250,5000]},
 cn:{n:'China visa photo (printed)',w:390,h:567,mm:'33 × 48 mm'},
 cnd:{n:'China visa photo (online form)',w:420,h:560,k:[40,120]},
 oci:{n:'OCI photo',w:600,h:600,k:[0,200]},
 inv:{n:'Indian e-Visa photo',w:600,h:600,k:[0,300]}
};
const LIM={w:[50,3000],h:[50,3000],a:[0,5000],b:[5,5000]};
const BASE=(document.querySelector('link[rel=canonical]')||{}).href||location.href.split(/[?#]/)[0];

// ---- the request, packed into the link ----
const LINKISH=/https?:|www\.|\/\/|\.[a-z]{2,}(\b|$)/i;
function cleanName(s){return String(s||'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff<>]/g,' ').replace(/\s+/g,' ').trim();}
const whole=x=>Number.isInteger(x);
function okSize(z){return Array.isArray(z)&&z.length===4&&z.every(whole)&&z[0]>=LIM.w[0]&&z[0]<=LIM.w[1]&&z[1]>=LIM.h[0]&&z[1]<=LIM.h[1]&&z[2]>=LIM.a[0]&&z[3]>=LIM.b[0]&&z[3]<=LIM.b[1]&&z[2]<z[3];}
function okDate(d){if(d==='')return true;if(!/^\d{4}-\d\d-\d\d$/.test(d))return false;const t=new Date(d+'T00:00:00Z');return !isNaN(t)&&t.toISOString().slice(0,10)===d;}
function valid(R){
  if(!R||typeof R.name!=='string'||R.name!==cleanName(R.name)||!R.name||[...R.name].length>40||LINKISH.test(R.name))return false;
  if(typeof R.wa!=='string'||(R.wa&&!/^[1-9]\d{7,14}$/.test(R.wa)))return false;
  if(typeof R.by!=='string'||!okDate(R.by))return false;
  if(R.photo&&!(typeof R.photo==='string'?Object.prototype.hasOwnProperty.call(DOCS,R.photo):okSize(R.photo)))return false;
  if(R.sig&&!okSize(R.sig))return false;
  return !!(R.photo||R.sig);
}
function pack(R){
  const s=JSON.stringify([1,R.name,R.wa,R.by,R.photo||0,R.sig||0]);
  let bin='';new TextEncoder().encode(s).forEach(b=>{bin+=String.fromCharCode(b);});
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function unpack(p){
  try{
    if(p.length>900)return null;
    const bin=atob(p.replace(/-/g,'+').replace(/_/g,'/')),a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(bin,c=>c.charCodeAt(0))));
    if(!Array.isArray(a)||a[0]!==1)return null;
    const R={name:a[1],wa:a[2],by:a[3],photo:a[4]||0,sig:a[5]||0};
    return valid(R)?R:null;
  }catch(e){return null;}
}
function idOf(p){let h1=0x811c9dc5,h2=0x1000193;for(let i=0;i<p.length;i++){const c=p.charCodeAt(i);h1=Math.imul(h1^c,16777619);h2=Math.imul(h2^c,2246822519);}return 'rq-'+(h1>>>0).toString(36)+(h2>>>0).toString(36);}
const kbText=(a,b)=>b>=1000?(a?a+' KB–':'up to ')+(b/1000)+' MB':(a?a+'–':'up to ')+b+' KB';
function items(R){
  const out=[];
  if(R.photo){
    const d=typeof R.photo==='string'?DOCS[R.photo]:null,z=R.photo;
    out.push(d?{id:'photo',label:d.n,chk:{w:d.w,h:d.h,k:d.k,o:d.o},spec:(d.mm?d.mm+' · ':'')+(d.o?'at least ':'')+d.w+' × '+d.h+' px'+(d.k?' · '+kbText(d.k[0],d.k[1]):''),href:'exam-form-photo-resizer/?doc='+z}
      :{id:'photo',label:'Photo',chk:{w:z[0],h:z[1],k:[z[2],z[3]]},spec:z[0]+' × '+z[1]+' px · '+kbText(z[2],z[3]),href:`exam-form-photo-resizer/?doc=ex&w=${z[0]}&h=${z[1]}&kmin=${z[2]}&kmax=${z[3]}`});
  }
  if(R.sig){const z=R.sig;out.push({id:'signature',label:'Signature',chk:{w:z[0],h:z[1],k:[z[2],z[3]]},spec:z[0]+' × '+z[1]+' px · '+kbText(z[2],z[3]),href:`transparent-signature/?fw=${z[0]}&fh=${z[1]}&kmin=${z[2]}&kmax=${z[3]}`});}
  return out;
}
const niceDate=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};

// ---- 1. making a request ----
let made='';
function size(p){return ['w','h','a','b'].map(k=>{const v=$(p+k).value.trim();return /^\d+$/.test(v)?+v:NaN;});}
function sizeError(z,what){
  if(!z.every(whole))return 'Fill in all four numbers for the '+what+'.';
  if(z[0]<50||z[0]>3000||z[1]<50||z[1]>3000)return 'The '+what+' width and height must be between 50 and 3000 px.';
  if(z[3]<5||z[3]>5000)return 'The '+what+' maximum must be between 5 and 5000 KB.';
  if(z[2]>=z[3])return 'The '+what+' minimum KB must be smaller than the maximum.';
  return '';
}
function build(){
  const name=cleanName($('rqname').value),raw=$('rqwa').value.trim(),wa=raw.replace(/\D/g,'').replace(/^00/,''),by=$('rqby').value||'';
  const fail=(id,t)=>{$('rqerr').textContent=t;const f=$(id);if(f)f.focus();return null;};
  if(!name)return fail('rqname','Type your name or your organisation’s name.');
  if([...name].length>40)return fail('rqname','Keep the name under 40 characters.');
  if(LINKISH.test(name))return fail('rqname','Use a name only, without a web address.');
  if(raw&&!/^[1-9]\d{7,14}$/.test(wa))return fail('rqwa','Type the WhatsApp number with its country code, for example 91 98765 43210.');
  if(raw&&wa.length===10&&/^[6-9]/.test(wa)&&!/^\s*(\+|00)/.test(raw))return fail('rqwa','Add the country code at the start, for example 91 for India.');
  if(!okDate(by))return fail('rqby','Check the date.');
  let photo=$('rqphoto').value,sig=0;
  if(photo==='x'){photo=size('p');const m=sizeError(photo,'photo');if(m)return fail('pw',m);}
  if($('rqsig').checked){sig=size('s');const m=sizeError(sig,'signature');if(m)return fail('sw',m);}
  if(!photo&&!sig)return fail('rqphoto','Choose a photo, a signature or both.');
  const R={name,wa,by,photo:photo||0,sig};
  if(!valid(R))return fail('rqname','Something in the form can’t be used. Check each box.');
  $('rqerr').textContent='';return R;
}
function message(R,url){return R.name+' needs your '+items(R).map(i=>i.label==='Photo'||i.label==='Signature'?i.label.toLowerCase():i.label).join(' and ')+(R.by?' by '+niceDate(R.by):'')+'. Open this link, make it on your phone and send it back: '+url;}
function drawQR(url){
  const c=$('rqqr'),g=c.getContext('2d'),q=window.qrcode(0,'M');q.addData(url);q.make();
  const n=q.getModuleCount(),s=Math.max(4,Math.floor(720/(n+8))),W=(n+8)*s;c.width=c.height=W;
  g.fillStyle='#fff';g.fillRect(0,0,W,W);g.fillStyle='#000';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))g.fillRect((x+4)*s,(y+4)*s,s,s);
}
function stale(){if(made){made='';$('rqout').classList.add('hide');}}
function initMake(){
  const sel=$('rqphoto');
  Object.keys(DOCS).forEach(k=>{const o=el('option','',DOCS[k].n);o.value=k;sel.append(o);});
  [['x','Other size (type px and KB)'],['','No photo, signature only']].forEach(([v,t])=>{const o=el('option','',t);o.value=v;sel.append(o);});
  const IN=/Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||'');sel.value=IN?'in':'us';
  const t=new Date();$('rqby').min=[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');
  const ui=()=>{$('rqpx').classList.toggle('hide',sel.value!=='x');$('rqsx').classList.toggle('hide',!$('rqsig').checked);};ui();
  $('rqform').addEventListener('input',()=>{ui();stale();});
  $('rqform').addEventListener('submit',e=>{
    e.preventDefault();const R=build();if(!R)return;
    made=BASE+'#r='+pack(R);const msg=message(R,made);
    $('rqlink').value=made;$('rqsend').href='https://wa.me/?text='+encodeURIComponent(msg);$('rqopen').href=made;
    try{drawQR(made);$('rqqrbox').classList.remove('hide');}catch(x){$('rqqrbox').classList.add('hide');}
    $('rqcopied').textContent='';$('rqout').classList.remove('hide');$('rqouth').focus();$('rqout').scrollIntoView({block:'start'});V.track('rq-create');
  });
  $('rqcopy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(made);$('rqcopied').textContent='✓ Link copied';V.track('rq-copied');}
    catch(e){$('rqlink').focus();$('rqlink').select();$('rqcopied').textContent='Press and hold the link to copy it.';}
  });
  $('rqsend').addEventListener('click',()=>V.track('rq-whatsapp'));
  $('rqqrdl').addEventListener('click',()=>$('rqqr').toBlob(b=>{V.track('rq-qr');V.save('photo-request-qr.png',b);},'image/png'));
}

// ---- 2. answering a request ----
let urls=[],turn=0,seenOpen='';
async function check(it,rec){
  let d=null;try{const b=await createImageBitmap(rec.blob);d=[b.width,b.height];b.close&&b.close();}catch(e){}
  if(!d)return [[false,'Could not read this file. Make it again.']];
  const c=it.chk,ok=c.o?d[0]>=c.w&&d[1]>=c.h:d[0]===c.w&&d[1]===c.h,out=[[ok,`${d[0]} × ${d[1]} px`+(ok?'':` (needs ${c.o?'at least ':''}${c.w} × ${c.h})`)]];
  if(c.k){const z=rec.blob.size,f=z>=c.k[0]*V.KB&&z<=c.k[1]*V.KB;out.push([f,V.fmt(z)+(f?'':` (needs ${kbText(c.k[0],c.k[1])})`)]);}
  else out.push([true,V.fmt(rec.blob.size)]);
  return out;
}
const slug=s=>cleanName(s).replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,40);
async function answer(R,p,added){
  const my=++turn,id=idOf(p),list=items(R),box=$('rqitems');
  $('rqfrom').textContent=R.name;
  $('rqwhen').textContent=R.by?'Needed by '+niceDate(R.by):'';
  if(seenOpen!==p){seenOpen=p;if(!added)V.track('rq-open');}
  let recs=[],blocked=false;try{recs=await V.packStore.all(id);}catch(e){blocked=true;}
  if(my!==turn)return;
  $('rqwarn').textContent=blocked?'This browser is not letting the site keep files (private browsing?). Each file will download instead. Send those files yourself.':'';
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[];box.replaceChildren();
  const files=[];let good=0;
  for(const it of list){
    const li=el('li','pkit'),rec=recs.find(r=>r.item===it.id);li.append(el('h3','',it.label),el('p','pkspec',it.spec+' · JPG'));
    const href=it.href+'&pack='+id+'&item='+it.id+'&lab='+encodeURIComponent(it.label)+'#r='+p;
    if(!rec){const a=el('a','btn pri',it.id==='photo'?'📷 Make my photo':'✍️ Make my signature');a.href=href;li.append(a);box.append(li);continue;}
    const res=await check(it,rec);if(my!==turn)return;const ok=res.every(x=>x[0]);if(ok)good++;li.classList.add(ok?'done':'warn');
    const f=el('div','pkfile'),im=el('img'),u=URL.createObjectURL(rec.blob);urls.push(u);im.src=u;im.alt=it.label+' you made';
    const ul=el('ul','pkchk');res.forEach(([k,t])=>ul.append(el('li',k?'ok':'bad',(k?'✓ ':'⚠ ')+t)));f.append(im,ul);
    const row=el('div','pkrow'),again=el('a','','Make again'),rm=el('button','linkbtn','Remove');again.href=href;rm.type='button';
    rm.addEventListener('click',async()=>{await V.packStore.del(id,it.id);answer(R,p,true);});row.append(again,rm);
    li.append(f,row);box.append(li);files.push({it,blob:rec.blob});
  }
  if(my!==turn)return;
  const all=good===list.length;
  $('rqready').classList.toggle('hide',!all);
  if(!all)return;
  const names=()=>{const who=slug($('rqme').value);return files.map(x=>({name:(who?who+'-':'')+x.it.id+'.jpg',blob:x.blob}));};
  const many=files.length>1;
  $('rqsave').textContent=many?'1. Save both files':'1. Save the file';
  $('rqchat').textContent=R.wa?'2. Open the WhatsApp chat (+'+R.wa+')':'2. Open WhatsApp';
  $('rqchat').href='https://wa.me/'+R.wa+'?text='+encodeURIComponent('Hello, here '+(many?'are the photo and signature':'is the '+files[0].it.id)+' you asked for.');
  $('rqhow').textContent='3. In the chat, tap the attach button, choose Document and pick '+(many?'the files':'the file')+'. Don’t send '+(many?'them':'it')+' as a normal picture, because WhatsApp shrinks pictures and the size will no longer match.';
  const asFiles=()=>names().map(x=>new File([x.blob],x.name,{type:'image/jpeg'}));
  $('rqsave').onclick=async()=>{for(const x of names()){await V.save(x.name,x.blob);await new Promise(r=>setTimeout(r,350));}V.track('rq-save');$('rqsaved').textContent='✓ Saved to your downloads.';$('rqown').classList.remove('hide');};
  $('rqchat').onclick=()=>{V.track('rq-chat');$('rqown').classList.remove('hide');};
  $('rqshare').classList.toggle('hide',!V.canShare(asFiles()));
  $('rqshare').onclick=async()=>{try{await navigator.share({files:asFiles()});V.track('rq-share');$('rqown').classList.remove('hide');}catch(e){}};
  $('rqdel').onclick=async()=>{for(const x of files)await V.packStore.del(id,x.it.id);$('rqsaved').textContent='';answer(R,p,true);};
  if(added)$('rqready').scrollIntoView({block:'center'});
}

// ---- which side are we on? ----
function route(){
  const h=location.hash,m=/^#r=([\w-]+)(?:&a=(photo|signature))?$/.exec(h),R=m?unpack(m[1]):null,bad=/^#r=/.test(h)&&!R;
  document.body.classList.toggle('rq-answer',!!R||bad);
  $('rqmake').classList.toggle('hide',!!R||bad);$('rqgot').classList.toggle('hide',!R);$('rqbad').classList.toggle('hide',!bad);
  document.querySelector('header.strip h1').textContent=R?'You’ve been asked for '+(R.photo&&R.sig?'a photo and signature':R.photo?'a photo':'a signature'):bad?'This request link is not complete':TITLE;
  if(R){if(m[2])try{history.replaceState(null,'',location.pathname+'#r='+m[1]);}catch(e){}answer(R,m[1],!!m[2]);}else turn++;
}
const TITLE=document.querySelector('header.strip h1').textContent;
initMake();route();
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted)route();});
$('rqnew').addEventListener('click',()=>V.track('rq-own'));
})();

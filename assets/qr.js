/* QR code generator: static codes that never expire (the data is inside the code itself, there is no redirect
   server). Link, text, UPI payment, Wi-Fi, WhatsApp, phone, SMS, email, contact card. Uses qrcode-generator (MIT). */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const KEY='qr';
let S=V.settings.get(KEY,{type:'url',fg:'#000000',bg:'#ffffff',ecc:'M',px:1024,cap:'',f:{}});
let logo=null,last=null;

// fields shown for each type: [id, label, placeholder, input type]
const TYPES={
  url:{label:'Link',fields:[['url','Website or link','https://example.com','url']]},
  text:{label:'Text',fields:[['text','Text','Any text, in any language','textarea']]},
  upi:{label:'UPI payment',fields:[['pa','UPI ID','name@okhdfcbank','text'],['pn','Name shown to the payer','Your name or shop','text'],['am','Amount (₹, optional)','Leave empty to let them type it','number'],['tn','Note (optional)','e.g. Invoice 102','text']]},
  wifi:{label:'Wi-Fi',fields:[['ssid','Network name (SSID)','MyHomeWiFi','text'],['pw','Password','','text'],['enc','Security','','select:WPA|WPA/WPA2/WPA3;WEP|WEP;nopass|No password'],['hid','Hidden network','','select:|No;true|Yes']]},
  wa:{label:'WhatsApp',fields:[['ph','WhatsApp number with country code','919876543210','tel'],['msg','Message (optional)','Hi, I saw your poster','textarea']]},
  tel:{label:'Phone call',fields:[['ph','Phone number with country code','+91 98765 43210','tel']]},
  sms:{label:'SMS',fields:[['ph','Phone number','+91 98765 43210','tel'],['msg','Message','','textarea']]},
  email:{label:'Email',fields:[['to','Email address','you@example.com','email'],['sub','Subject (optional)','','text'],['body','Message (optional)','','textarea']]},
  vcard:{label:'Contact card',fields:[['n','Full name','Asha Verma','text'],['org','Company (optional)','','text'],['title','Job title (optional)','','text'],['ph','Phone','+91 98765 43210','tel'],['em','Email (optional)','','email'],['web','Website (optional)','','url'],['adr','Address (optional)','','text']]},
};

const esc=(s,chars)=>String(s||'').replace(new RegExp('(['+chars+'])','g'),'\\$1');
const enc=encodeURIComponent;
const digits=s=>String(s||'').replace(/[^\d]/g,'');
function payload(){
  const f=S.f[S.type]||{};const v=k=>(f[k]||'').trim();
  switch(S.type){
    case 'url':{let u=v('url');if(u&&!/^[a-z][\w+.-]*:/i.test(u))u='https://'+u;return u;}
    case 'text':return v('text');
    case 'upi':{if(!v('pa'))return '';const p=[['pa',v('pa')],['pn',v('pn')],['am',v('am')&&(+v('am')).toFixed(2)],['cu','INR'],['tn',v('tn')]].filter(x=>x[1]);
      return 'upi://pay?'+p.map(([k,x])=>k+'='+enc(x).replace(/%40/g,'@')).join('&');}
    case 'wifi':{if(!v('ssid'))return '';const t=f.enc||'WPA';
      return `WIFI:T:${t};S:${esc(v('ssid'),'\\\\;,:"')};`+(t!=='nopass'?`P:${esc(v('pw'),'\\\\;,:"')};`:'')+(f.hid==='true'?'H:true;':'')+';';}
    case 'wa':{const n=digits(v('ph'));if(!n)return '';return 'https://wa.me/'+n+(v('msg')?'?text='+enc(v('msg')):'');}
    case 'tel':{const n=v('ph').replace(/[^\d+]/g,'');return n?'tel:'+n:'';}
    case 'sms':{const n=v('ph').replace(/[^\d+]/g,'');return n?'SMSTO:'+n+':'+v('msg'):'';}
    case 'email':{if(!v('to'))return '';const q=[v('sub')&&'subject='+enc(v('sub')),v('body')&&'body='+enc(v('body'))].filter(Boolean).join('&');return 'mailto:'+v('to')+(q?'?'+q:'');}
    case 'vcard':{if(!v('n'))return '';const e=s=>esc(s,'\\\\;,');
      const parts=v('n').split(/\s+/),last=parts.length>1?parts.pop():'',first=parts.join(' ');
      return ['BEGIN:VCARD','VERSION:3.0',`N:${e(last)};${e(first)};;;`,`FN:${e(v('n'))}`,v('org')&&`ORG:${e(v('org'))}`,v('title')&&`TITLE:${e(v('title'))}`,
        v('ph')&&`TEL;TYPE=CELL:${v('ph')}`,v('em')&&`EMAIL:${v('em')}`,v('web')&&`URL:${v('web')}`,v('adr')&&`ADR:;;${e(v('adr'))};;;;`,'END:VCARD'].filter(Boolean).join('\n');}
  }
  return '';
}
function problem(){
  const f=S.f[S.type]||{};
  if(S.type==='upi'&&f.pa&&!/^[\w.\-]{2,256}@[a-zA-Z][a-zA-Z0-9.\-]{1,64}$/.test(f.pa.trim()))return 'That does not look like a UPI ID (it should be like name@bank).';
  if(S.type==='wa'&&f.ph&&digits(f.ph).length<10)return 'Add the country code, e.g. 91 for India, then the number.';
  if(S.type==='url'&&f.url&&/\s/.test(f.url.trim()))return 'A link cannot contain spaces.';
  return '';
}

function makeFields(){
  const box=$('fields');box.innerHTML='';
  const f=S.f[S.type]=S.f[S.type]||{};
  TYPES[S.type].fields.forEach(([id,label,ph,type])=>{
    const wrap=document.createElement('div');const l=document.createElement('label');l.htmlFor='q_'+id;l.textContent=label;wrap.appendChild(l);
    let el;
    if(type==='textarea'){el=document.createElement('textarea');el.rows=3;}
    else if(type.startsWith('select:')){el=document.createElement('select');type.slice(7).split(';').forEach(o=>{const [val,txt]=o.split('|');const op=document.createElement('option');op.value=val;op.textContent=txt;el.appendChild(op);});}
    else{el=document.createElement('input');el.type=type;if(type==='number'){el.min='1';el.step='0.01';el.inputMode='decimal';}if(type==='tel')el.inputMode='tel';}
    el.id='q_'+id;if(ph)el.placeholder=ph;el.value=f[id]||'';el.autocomplete='off';
    el.addEventListener('input',()=>{f[id]=el.value;save();draw();});
    wrap.appendChild(el);box.appendChild(wrap);
  });
}
let saveT=null;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{const keep={...S,f:{...S.f}};if(keep.f.wifi)keep.f.wifi={...keep.f.wifi,pw:''};V.settings.set(KEY,keep);},400);}

function matrix(data){
  const ecc=logo?'H':S.ecc;
  const q=window.qrcode(0,ecc);q.addData(data,'Byte');q.make();
  const n=q.getModuleCount(),m=[];for(let r=0;r<n;r++){m.push([]);for(let c=0;c<n;c++)m[r].push(q.isDark(r,c));}
  return {n,m,ecc};
}
function lum(hex){const v=parseInt(hex.slice(1),16),c=[v>>16,v>>8&255,v&255].map(x=>{x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}

function render(px,qr){
  const quiet=4,cells=qr.n+quiet*2,cap=S.cap.trim();
  const capH=cap?Math.round(px*0.12):0;
  const c=V.canvas(px,px+capH),g=c.getContext('2d');
  g.fillStyle=S.bg;g.fillRect(0,0,c.width,c.height);
  const s=px/cells;g.fillStyle=S.fg;
  for(let r=0;r<qr.n;r++)for(let k=0;k<qr.n;k++)if(qr.m[r][k])g.fillRect(Math.floor((k+quiet)*s),Math.floor((r+quiet)*s),Math.ceil(s),Math.ceil(s));
  if(logo){
    const box=px*0.22,x=(px-box)/2,pad=box*0.08;
    g.fillStyle=S.bg;g.fillRect(x-pad,x-pad,box+pad*2,box+pad*2);
    const k=Math.min(box/logo.width,box/logo.height),w=logo.width*k,h=logo.height*k;
    g.drawImage(logo,(px-w)/2,(px-h)/2,w,h);
  }
  if(cap){
    g.fillStyle=S.fg;g.textAlign='center';g.textBaseline='middle';
    let fs=Math.round(capH*0.55);g.font=`700 ${fs}px Inter, Arial, sans-serif`;
    while(g.measureText(cap).width>px*0.92&&fs>8){fs--;g.font=`700 ${fs}px Inter, Arial, sans-serif`;}
    g.fillText(cap,px/2,px+capH*0.38);
  }
  return c;
}
function svg(qr){
  const quiet=4,n=qr.n+quiet*2;let d='';
  for(let r=0;r<qr.n;r++)for(let k=0;k<qr.n;k++)if(qr.m[r][k])d+=`M${k+quiet} ${r+quiet}h1v1h-1z`;
  const cap=S.cap.trim().replace(/[<&>"]/g,ch=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[ch]));
  const h=cap?n*1.12:n;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${h.toFixed(2)}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${S.bg}"/><path fill="${S.fg}" d="${d}"/>`+
    (cap?`<text x="${n/2}" y="${(n+n*0.045).toFixed(2)}" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="${(n*0.065).toFixed(2)}" text-anchor="middle" fill="${S.fg}">${cap}</text>`:'')+'</svg>';
}

function draw(){
  const data=payload(),p=problem();
  $('warn').textContent=p;
  if(!data){last=null;$('pv').classList.add('hide');$('acts').classList.add('hide');$('st').textContent='Fill in the details above – your QR code appears here.';return;}
  let qr;try{qr=matrix(data);}catch(e){$('st').textContent='Too much text for one QR code. Shorten it.';last=null;$('acts').classList.add('hide');return;}
  const c=render(720,qr),pv=$('pv');pv.width=c.width;pv.height=c.height;pv.getContext('2d').drawImage(c,0,0);pv.classList.remove('hide');
  last={data,qr};$('acts').classList.remove('hide');
  const lowContrast=(lum(S.bg)+0.05)/(lum(S.fg)+0.05)<3;
  $('st').textContent=(lowContrast?'⚠ Colours are too similar or reversed – many phones will not scan it. Use a dark code on a light background. ':'')+
    'Never expires – the details are stored inside the code itself. Test it with your phone camera before printing.';
}

function syncUI(){
  document.querySelectorAll('#types button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===S.type)));
  $('fg').value=S.fg;$('bg').value=S.bg;$('ecc').value=S.ecc;$('px').value=S.px;$('cap').value=S.cap;
}
const types=$('types');
Object.entries(TYPES).forEach(([k,t])=>{const b=document.createElement('button');b.type='button';b.dataset.t=k;b.textContent=t.label;b.onclick=()=>{S.type=k;save();syncUI();makeFields();draw();V.track('qr-type-'+k);};types.appendChild(b);});
['fg','bg','ecc','cap'].forEach(id=>$(id).addEventListener('input',()=>{S[id]=$(id).value;save();draw();}));
$('px').addEventListener('change',()=>{S.px=+$('px').value;save();});
$('logo').addEventListener('change',async()=>{
  const f=$('logo').files[0];if(!f){logo=null;draw();return;}
  try{logo=(await V.loadImage(f,600)).canvas;$('nologo').classList.remove('hide');V.track('qr-logo');}catch(e){logo=null;}
  draw();
});
$('nologo').onclick=()=>{logo=null;$('logo').value='';$('nologo').classList.add('hide');draw();};
const fname=ext=>'qr-'+({url:'link',text:'text',upi:'upi-payment',wifi:'wifi',wa:'whatsapp',tel:'phone',sms:'sms',email:'email',vcard:'contact'}[S.type])+'.'+ext;
$('dpng').onclick=async()=>{if(!last)return;const b=await V.toBlob(render(S.px,last.qr),'image/png');V.track('qr-download-png-'+S.type);V.save(fname('png'),b);V.done('qr');};
$('dsvg').onclick=()=>{if(!last)return;V.track('qr-download-svg-'+S.type);V.save(fname('svg'),new Blob([svg(last.qr)],{type:'image/svg+xml'}));V.done('qr');};
$('shr').onclick=async()=>{if(!last)return;const b=await V.toBlob(render(S.px,last.qr),'image/png');V.share([new File([b],fname('png'),{type:'image/png'})],'qr');};
$('shr').classList.toggle('hide',!V.canShare([new File([new Blob(['x'])],'a.png',{type:'image/png'})]));

// a link can arrive in the URL (#u=...) e.g. from "Add to your site" or a share
const h=new URLSearchParams(location.hash.slice(1));if(h.get('u')){S.type='url';S.f.url={url:h.get('u')};}
syncUI();makeFields();draw();
})();

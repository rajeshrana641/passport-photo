/* Passport & visa expiry tracker: the family's document dates kept on this device only (localStorage, no numbers asked),
   days left, a trip validity check (Schengen rule from Regulation (EU) 2016/399 Art. 6(1)(a), or a rule the user picks)
   and calendar reminders as an .ics file (Google, Apple, Outlook) – no account, nothing sent anywhere. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const TYPES={passport:'Passport',visa:'Visa',oci:'OCI card',rp:'Residence permit / BRP',dl:'Driving licence',id:'National ID card',other:'Other document'};
const TRAVEL=new Set(['passport','other']);
// passport-issuing country → this site's photo page for the renewal
const PHOTO={us:['us-passport-photo/','US passport photo'],uk:['uk-passport-photo/','UK passport photo'],ca:['canada-passport-photo/','Canadian passport photo'],
  au:['australia-passport-photo/','Australian passport photo'],in:['india-passport-photo/','Indian passport photo'],ie:['ireland-passport-photo-online/','Irish passport photo'],other:['','passport photo']};
const COUNTRY={us:'USA',uk:'UK',ca:'Canada',au:'Australia',in:'India',ie:'Ireland',other:'Other'};
const S=V.settings.get('wallet',{docs:[],alerts:[9,6,1],trip:{rule:'schengen',a:'',b:''}});
if(!Array.isArray(S.docs))S.docs=[];if(!Array.isArray(S.alerts))S.alerts=[9,6,1];
const save=()=>V.settings.set('wallet',S);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null;};
const dim=(y,m)=>new Date(y,m+1,0).getDate();
// add months, keeping the day where it exists (31 Jan + 1 month → 28/29 Feb)
const addM=(d,n)=>{const t=d.getFullYear()*12+d.getMonth()+n,y=Math.floor(t/12),m=t-y*12;return new Date(y,m,Math.min(d.getDate(),dim(y,m)));};
const addY=(d,n)=>addM(d,12*n);
const today=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate());};
const days=(a,b)=>Math.round((b-a)/864e5);
const nice=d=>d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function left(n){
  if(n<0)return `expired ${-n} day${n===-1?'':'s'} ago`;
  if(n===0)return 'expires today';
  if(n<62)return `${n} day${n===1?'':'s'} left`;
  const mo=Math.floor(n/30.44);return mo<24?`about ${mo} months left`:`about ${(n/365.25).toFixed(1)} years left`;
}
function status(d){
  const e=parse(d.exp),n=days(today(),e);
  if(n<0)return ['bad','Expired'];
  if(n<183)return ['bad','Under 6 months: many countries can refuse entry'];
  if(n<274)return ['warn','Under 9 months: a good time to start renewing'];
  return ['good','Valid'];
}
// ---------- add / edit ----------
let editing=null;
// default passport country from the device time zone (only a guess; the visitor can change it)
const TZC=(()=>{try{const z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
  if(/Kolkata|Calcutta/.test(z))return 'in';if(z==='Europe/London')return 'uk';if(z==='Europe/Dublin')return 'ie';if(/^Australia\//.test(z))return 'au';
  if(/Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal/.test(z))return 'ca';if(/^(America|Pacific\/Honolulu)/.test(z))return 'us';}catch(e){}return 'other';})();
function fillForm(d){
  $('xwho').value=d?d.who:'';$('xtype').value=d?d.type:'passport';$('xc').value=d&&d.c||TZC;
  $('xiss').value=d&&d.iss||'';$('xexp').value=d?d.exp:'';$('xadd').textContent=d?'Save changes':'Add document';
  $('xcancel').classList.toggle('hide',!d);typeUI();
}
function typeUI(){const t=$('xtype').value;$('xcrow').classList.toggle('hide',!(t==='passport'));}
$('xtype').addEventListener('change',typeUI);
$('xadd').addEventListener('click',()=>{
  const who=$('xwho').value.trim().slice(0,40)||'Me',exp=$('xexp').value,iss=$('xiss').value;
  const msg=$('xmsg');
  if(!parse(exp)){msg.textContent='Enter the expiry date printed on the document.';msg.className='note bad';$('xexp').focus();return;}
  if(iss&&parse(iss)>=parse(exp)){msg.textContent='The issue date must be before the expiry date.';msg.className='note bad';return;}
  const d={id:editing||Date.now().toString(36),who,type:$('xtype').value,c:$('xtype').value==='passport'?$('xc').value:'',iss:parse(iss)?iss:'',exp};
  if(editing){S.docs=S.docs.map(x=>x.id===editing?d:x);V.track('expiry-edit');}
  else{S.docs.push(d);V.track('expiry-add-'+d.type);if(S.docs.length===1)V.done('expiry');}
  editing=null;save();fillForm(null);msg.textContent=`Saved on this device: ${who} – ${TYPES[d.type]}.`;msg.className='note';render();
});
$('xcancel').addEventListener('click',()=>{editing=null;fillForm(null);$('xmsg').textContent='';});
// ---------- list ----------
function render(){
  const L=$('xlist'),docs=[...S.docs].sort((a,b)=>a.exp<b.exp?-1:1);
  $('xempty').classList.toggle('hide',docs.length>0);$('xtools').classList.toggle('hide',!docs.length);
  L.innerHTML=docs.map(d=>{
    const e=parse(d.exp),[cls,txt]=status(d),n=days(today(),e);
    let extra='';
    if(d.type==='passport'&&d.iss){const ten=addY(parse(d.iss),10);if(ten<e)extra=`<p class="note">Issued more than 10 years before it expires: for Schengen trips it counts only until <b>${nice(ten)}</b> (10 years from issue).</p>`;}
    const ph=d.type==='passport'?PHOTO[d.c||'other']:d.type==='oci'?['oci-photo/','OCI photo']:null;
    const renew=ph&&n<365?`<a class="btn sec sm" href="${ph[0]}" data-renew="${esc(d.c||d.type)}">📷 Make the ${esc(ph[1])} for the renewal</a>`:'';
    return `<li class="xdoc ${cls}"><div class="xhd"><b>${esc(d.who)}</b> · ${esc(TYPES[d.type]||'Document')}${d.c&&d.c!=='other'?' ('+esc(COUNTRY[d.c])+')':''}</div>`+
      `<div class="xexp">Expires ${nice(e)} – <b>${left(n)}</b></div><div class="xst ${cls}">${cls==='good'?'✅':cls==='warn'?'⏳':'⚠️'} ${esc(txt)}</div>${extra}`+
      `<div class="acts">${renew}<button type="button" class="btn sec sm" data-ics="${d.id}">📅 Reminders</button><button type="button" class="linkbtn" data-ed="${d.id}">Edit</button> · <button type="button" class="linkbtn" data-del="${d.id}">Remove</button></div></li>`;
  }).join('');
  L.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{S.docs=S.docs.filter(x=>x.id!==b.dataset.del);save();render();V.track('expiry-remove');});
  L.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{editing=b.dataset.ed;fillForm(S.docs.find(x=>x.id===editing));$('xwho').scrollIntoView({block:'center'});$('xwho').focus();});
  L.querySelectorAll('[data-ics]').forEach(b=>b.onclick=()=>ics(S.docs.filter(x=>x.id===b.dataset.ics)));
  L.querySelectorAll('[data-renew]').forEach(a=>a.addEventListener('click',()=>V.track('expiry-renew-photo-'+a.dataset.renew)));
  trip();
}
// ---------- trip check ----------
const RULES={schengen:'Schengen area – 3 months after you leave, issued within 10 years (EU rule)',
  six_in:'6 months from the day you arrive',six_out:'6 months after the day you leave',three_out:'3 months after the day you leave',stay:'Valid for the whole stay'};
function trip(){
  const T=S.trip,a=parse(T.a),b=parse(T.b)||a,out=$('xtrip');
  const pp=S.docs.filter(d=>TRAVEL.has(d.type));
  if(!a){out.innerHTML='<p class="note">Enter your travel dates to check every passport above.</p>';return;}
  if(b<a){out.innerHTML='<p class="note bad">The return date is before the arrival date.</p>';return;}
  if(!pp.length){out.innerHTML='<p class="note">Add a passport above to check it against this trip.</p>';return;}
  out.innerHTML='<ul class="xres">'+pp.map(d=>{
    const e=parse(d.exp);let need,why,ok=true,more='';
    if(T.rule==='schengen'){need=addM(b,3);why='valid until at least 3 months after you leave';
      if(d.iss){const ten=addY(parse(d.iss),10);if(ten<a){ok=false;more=` It was issued more than 10 years before you arrive (10 years ended ${nice(ten)}).`;}}
      else more=' Add the issue date to also check the 10-year rule.';}
    else if(T.rule==='six_in'){need=addM(a,6);why='valid 6 months from arrival';}
    else if(T.rule==='six_out'){need=addM(b,6);why='valid 6 months after you leave';}
    else if(T.rule==='three_out'){need=addM(b,3);why='valid 3 months after you leave';}
    else{need=b;why='valid on the day you leave';}
    if(e<need)ok=false;
    const head=ok?'✅ OK':'❌ Not valid enough';
    return `<li class="${ok?'good':'bad'}"><b>${esc(d.who)}</b>: ${head}. Needs to be ${why}: on or after ${nice(need)}; it expires ${nice(e)}.${more}`+
      (ok?'':` <a href="${(PHOTO[d.c||'other']||PHOTO.other)[0]}">Renew first – make the photo</a>.`)+'</li>';
  }).join('')+'</ul><p class="note">Airlines and border officers apply the rule of the country you enter. Check it on that country\'s official site before you book.</p>';
}
['xrule','xa','xb'].forEach(id=>$(id).addEventListener('change',()=>{S.trip={rule:$('xrule').value,a:$('xa').value,b:$('xb').value};save();trip();V.track('expiry-trip-'+S.trip.rule);}));
// ---------- reminders (.ics) ----------
function ical(s){return String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');}
function stamp(d){return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}`;}
function alerts(){return [...document.querySelectorAll('#xal input:checked')].map(i=>+i.value).sort((a,b)=>b-a);}
function ics(list){
  const al=alerts(),now=new Date(),ts=now.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const ev=[];
  for(const d of list){
    const e=parse(d.exp),name=`${d.who} – ${TYPES[d.type]||'document'}`;
    const when=al.map(m=>[addM(e,-m),`${m} month${m===1?'':'s'} left`]).concat([[e,'expires today']]);
    for(const [dt,lab] of when){
      if(dt<today())continue;
      const nx=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()+1);
      ev.push(['BEGIN:VEVENT',`UID:${d.id}-${stamp(dt)}@visaphotobooth.com`,`DTSTAMP:${ts}`,`DTSTART;VALUE=DATE:${stamp(dt)}`,`DTEND;VALUE=DATE:${stamp(nx)}`,
        `SUMMARY:${ical(`${name}: ${lab}`)}`,
        `DESCRIPTION:${ical(`${name} expires on ${nice(e)}. Many countries ask for 6 months of passport validity, so renew early.\nRenewal photo, free: https://visaphotobooth.com/${(d.type==='passport'?PHOTO[d.c||'other']:['passport-photo-size-by-country/'])[0]}\nTracker: https://visaphotobooth.com/passport-expiry-reminder/`)}`,
        'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${ical(name+': '+lab)}`,'TRIGGER:PT9H','END:VALARM','END:VEVENT'].join('\r\n'));
    }
  }
  if(!ev.length){$('xmsg').textContent='No reminder dates left in the future for that document.';$('xmsg').className='note bad';return;}
  const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//VisaPhotoBooth//Expiry reminders//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',...ev,'END:VCALENDAR'].join('\r\n')+'\r\n';
  const nm=list.length===1?`reminder-${V.base(list[0].who)}-${list[0].type}.ics`:'document-expiry-reminders.ics';
  V.save(nm,new Blob([body],{type:'text/calendar'}));
  $('xmsg').innerHTML=`📅 ${ev.length} reminder${ev.length===1?'':'s'} saved as a calendar file. Open it to add them to Google Calendar, Apple Calendar or Outlook – each one pops up at 9 am.`;$('xmsg').className='note';
  V.track('expiry-ics-'+(list.length===1?'one':'all'));
}
$('xicsall').addEventListener('click',()=>ics(S.docs));
document.querySelectorAll('#xal input').forEach(i=>{i.checked=S.alerts.includes(+i.value);i.addEventListener('change',()=>{S.alerts=alerts();save();});});
// ---------- backup: move the list to another phone ----------
$('xexport').addEventListener('click',()=>{
  V.save('my-document-dates.json',new Blob([JSON.stringify({vpb:'wallet',v:1,docs:S.docs},null,1)],{type:'application/json'}));V.track('expiry-export');
});
$('ximport').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const j=JSON.parse(await f.text());if(j.vpb!=='wallet'||!Array.isArray(j.docs))throw 0;
    const ok=j.docs.filter(d=>d&&parse(d.exp)&&TYPES[d.type]).map(d=>({id:String(d.id||Date.now().toString(36)+Math.random().toString(36).slice(2,5)),who:String(d.who||'Me').slice(0,40),type:d.type,c:COUNTRY[d.c]?d.c:'',iss:parse(d.iss)?d.iss:'',exp:d.exp}));
    const ids=new Set(S.docs.map(d=>d.id));S.docs=S.docs.concat(ok.filter(d=>!ids.has(d.id)));save();render();
    $('xmsg').textContent=`Added ${ok.length} document date${ok.length===1?'':'s'} from the backup.`;$('xmsg').className='note';V.track('expiry-import');
  }catch(_){$('xmsg').textContent='That file is not a backup made by this tool.';$('xmsg').className='note bad';}
});
// ---------- start ----------
$('xrule').innerHTML=Object.entries(RULES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('xrule').value=RULES[S.trip.rule]?S.trip.rule:'schengen';$('xa').value=S.trip.a||'';$('xb').value=S.trip.b||'';
fillForm(null);render();
})();

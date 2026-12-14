/* Application pack: say what you are applying for, make every file it needs at the right size,
   check each one, then download them together. Files stay on this device (IndexedDB) – nothing is uploaded.
   Sizes come from the same verified rules as the exam and photo pages (see GROWTH_LOG / ROADMAP). */
(function(){
'use strict';
const V=window.VPB,$=V.$;

// ---- item builders ----
// photo: made in the photo maker page (already preset); sg: made in the signature tool at exact px/KB
const ph=(page,chk,o)=>Object.assign({id:'photo',kind:'photo',label:'Photograph',page,chk},o||{});
const sg=(id,label,w,h,a,b,o)=>Object.assign({id,kind:'sig',label,chk:{w,h,kb:[a,b]},q:{fw:w,fh:h,kmin:a,kmax:b}},o||{});
const nt=(id,label,text,href,link)=>({id,kind:'note',label,text,href,link});
const BANK=page=>[ph(page,{w:200,h:230,kb:[20,50]},{spec:'200 × 230 px · 20–50 KB',hint:'Recent colour photo, light background'}),
  sg('signature','Signature',140,60,10,20,{hint:'Black ink on white paper, not in capitals'}),
  sg('thumb','Left thumb impression',240,240,20,50,{hint:'Black or blue ink on white paper'}),
  sg('declaration','Handwritten declaration',800,400,50,100,{hint:'Copy the wording from your notice, in English, not in capitals'})];
const PDF=nt('pdfs','Certificates & ID as PDF','Most portals want each document as a PDF under a size limit (often 200 KB–1 MB).','jpg-to-pdf-under-200kb/','Make a PDF under 200 KB');
const AGE=nt('age','Check your age on the cut-off date','The notice gives an "age as on" date and limits.','age-calculator/','Age calculator');
const LIVE=nt('live','Live photo on the portal','The portal takes a photo with your camera while you apply. Face a plain light wall, even light from the front, no cap or glasses.');

const PACKS=[
 {id:'sbi',g:'Bank exams',name:'SBI Clerk & PO',k:'sbi clerk po junior associate probationary officer state bank',page:'sbi-clerk-photo-signature-size/',items:[...BANK('sbi-clerk-photo-signature-size/'),LIVE,PDF,AGE]},
 {id:'ibps',g:'Bank exams',name:'IBPS PO, Clerk & SO',k:'ibps po clerk so specialist bank exam',page:'bank-exam-photo-signature-size/',items:[...BANK('bank-exam-photo-signature-size/'),LIVE,PDF,AGE]},
 {id:'ibps-rrb',g:'Bank exams',name:'IBPS RRB (Officer Scale I & Office Assistant)',k:'ibps rrb regional rural bank officer scale office assistant gramin',page:'ibps-rrb-photo-signature-size/',items:[...BANK('ibps-rrb-photo-signature-size/'),LIVE,PDF,AGE]},
 {id:'rbi',g:'Bank exams',name:'RBI Assistant & Grade B',k:'rbi reserve bank assistant grade b',page:'rbi-assistant-photo-signature-size/',items:[...BANK('rbi-assistant-photo-signature-size/'),LIVE,PDF,AGE]},
 {id:'neet',g:'Entrance exams',name:'NEET UG',k:'neet ug medical nta mbbs',page:'neet-photo-size/',items:[ph('neet-photo-size/',{w:350,h:450,kb:[10,200]},{label:'Passport-size photo',spec:'350 × 450 px · 10–200 KB',hint:'White background, about 80% face incl. ears, no mask'}),
   nt('postcard','Postcard-size photo (4 × 6 inch)','Same photo session, 10–200 KB. If your bulletin asks for name and date on it, use the name & date option.','photo-with-name-and-date/','Photo with name & date'),
   sg('signature','Signature',280,120,10,30,{hint:'Black ink, not in capitals'}),sg('thumb','Thumb impression',480,480,20,150,{hint:'Blue ink on white paper'}),PDF]},
 {id:'jee',g:'Entrance exams',name:'JEE Main',k:'jee main nta engineering iit',page:'jee-main-photo-size/',items:[ph('jee-main-photo-size/',{w:350,h:450,kb:[10,200]},{spec:'350 × 450 px · 10–200 KB',hint:'White background, about 80% face',file:'Photograph.jpg'}),
   sg('signature','Signature',350,150,10,50,{file:'Signature.jpg',hint:'On white paper'}),PDF]},
 {id:'cuet',g:'Entrance exams',name:'CUET UG',k:'cuet ug nta central university',page:'cuet-photo-size/',items:[ph('cuet-photo-size/',{w:350,h:450,kb:[10,200]},{spec:'350 × 450 px · 10–200 KB',hint:'White background, about 80% face',file:'Photo.jpg'}),
   sg('signature','Signature',350,150,10,50),PDF]},
 {id:'gate',g:'Entrance exams',name:'GATE / IIT JAM',k:'gate jam iit engineering postgraduate',page:'gate-photo-signature-size/',items:[ph('gate-photo-signature-size/',{w:360,h:480,kb:[50,200]},{spec:'360 × 480 px · 50–200 KB',hint:'White or very light background'}),
   sg('signature','Signature',420,120,50,150,{hint:'Black or dark blue ink'}),PDF]},
 {id:'upsc',g:'Government jobs',name:'UPSC (Civil Services & others)',k:'upsc ias civil services cse nda cds',page:'upsc-photo-signature-size/',items:[ph('upsc-photo-signature-size/',{w:400,h:500,kb:[20,200]},{spec:'400 × 500 px · 20–200 KB',hint:'Must match the live photo – use a recent one',file:'photo.jpg'}),
   sg('signature','Signature (three times on one sheet)',450,450,20,100,{file:'signature.jpg',hint:'Sign three times, one below the other, black ink'}),LIVE,PDF,AGE]},
 {id:'ssc',g:'Government jobs',name:'SSC CGL, CHSL & others',k:'ssc cgl chsl mts gd staff selection',page:'ssc-signature-size/',items:[sg('signature','Signature',140,60,10,20,{hint:'Running handwriting, not capitals'}),LIVE,PDF,AGE]},
 {id:'rrb',g:'Government jobs',name:'RRB NTPC & railway jobs',k:'rrb ntpc railway group d alp',page:'rrb-ntpc-signature-size/',items:[sg('signature','Signature',420,180,30,49,{hint:'Black ink, running handwriting'}),LIVE,PDF,AGE]},
 {id:'ctet',g:'Government jobs',name:'CTET (teachers)',k:'ctet teacher eligibility cbse tet',page:'ctet-photo-signature-size/',items:[ph('ctet-photo-signature-size/',{w:350,h:450,kb:[10,100]},{spec:'350 × 450 px · 10–100 KB',hint:'Plain light background'}),
   sg('signature','Signature',350,150,4,30),PDF]},
 {id:'in-passport',g:'Passports & visas',name:'Indian passport (Passport Seva)',k:'india indian passport seva renewal fresh',page:'india-passport-photo/',items:[ph('india-passport-photo/',{w:630,h:810,kb:[10,250],jpeg:1},{spec:'630 × 810 px · up to 250 KB',hint:'White background'}),
   nt('docs','Documents as PDF','Passport Seva takes scanned documents as PDF under its size limit.','passport-seva-document-upload/','Passport Seva document upload help')]},
 {id:'us-visa',g:'Passports & visas',name:'US visa (DS-160)',k:'us usa america visa ds-160 b1 b2 tourist',page:'us-visa-photo/',items:[ph('us-visa-photo/',{square:1,min:[600,600],max:[1200,1200],kb:[0,240],jpeg:1},{spec:'Square, 600–1200 px · up to 240 KB',hint:'No glasses, no editing of the background'}),
   nt('steps','DS-160, fee and interview','Step-by-step route with the official links.','visa-application-kit/','US visa steps'),
   nt('checklist','Document checklist','Tick off what to carry to the interview.','visa-document-checklist/','Visa document checklist')]},
 {id:'schengen',g:'Passports & visas',name:'Schengen visa',k:'schengen europe france germany italy spain switzerland visa',page:'schengen-visa-photo/',items:[ph('schengen-visa-photo/',{w:413,h:531},{spec:'35 × 45 mm (413 × 531 px)',hint:'Plain light background, print it at 100%'}),
   nt('cover','Cover letter','One form makes the cover letter, itinerary and leave letter.','visa-cover-letter/','Visa cover letter'),
   nt('itinerary','Day-by-day itinerary','','schengen-travel-itinerary/','Travel itinerary'),
   nt('insurance','Travel insurance (€30,000, whole stay)','Check your policy against the Schengen rules.','schengen-travel-insurance/','Insurance checker'),
   nt('checklist','Document checklist','','visa-document-checklist/','Visa document checklist')]},
 {id:'canada-visa',g:'Passports & visas',name:'Canada visa / PR (IRCC)',k:'canada visa pr ircc visitor study permit',page:'canada-visa-photo/',items:[ph('canada-visa-photo/',{w:420,h:540,kb:[0,240]},{spec:'420 × 540 px · up to 240 KB',hint:'Plain white or light background'}),
   nt('checklist','Document checklist','','visa-document-checklist/','Visa document checklist')]},
 {id:'uk-passport',g:'Passports & visas',name:'UK passport (online)',k:'uk british passport online renewal',page:'uk-passport-photo/',items:[ph('uk-passport-photo/',{min:[600,750],kb:[50,10000]},{spec:'At least 600 × 750 px · 50 KB–10 MB',hint:'Original photo, plain light grey or cream wall'})]},
 {id:'oci',g:'Passports & visas',name:'OCI card',k:'oci overseas citizen india card',page:'oci-photo/',items:[ph('oci-photo/',{square:1,min:[200,200],max:[900,900],kb:[0,200],jpeg:1},{spec:'Square · up to 200 KB',hint:'Plain light background'})]}
];
const byId=id=>PACKS.find(p=>p.id===id);
const ST=V.settings.get('pack',{cur:'',ticks:{}});
const saveST=()=>V.settings.set('pack',ST);

// ---- where each item is made ----
function makeHref(p,it){
  const pm='pack='+encodeURIComponent(p.id)+'&item='+encodeURIComponent(it.id)+'&lab='+encodeURIComponent(it.label);
  if(it.kind==='photo')return it.page+'?'+pm;
  const q=it.q;return `transparent-signature/?fw=${q.fw}&fh=${q.fh}&kmin=${q.kmin}&kmax=${q.kmax}&${pm}`;
}
function spec(it){
  if(it.spec)return it.spec;const c=it.chk;
  return `${c.w} × ${c.h} px · ${c.kb[0]}–${c.kb[1]} KB`;
}
// ---- checks on the saved file ----
async function dims(blob){try{const b=await createImageBitmap(blob);const r=[b.width,b.height];b.close&&b.close();return r;}catch(e){return null;}}
async function check(it,rec){
  const c=it.chk||{},out=[],d=await dims(rec.blob),kb=rec.blob.size;
  if(!d)return {ok:false,d:null,lines:[['bad','Could not read this image – make it again.']]};
  const [w,h]=d;
  if(c.w&&c.h)out.push([w===c.w&&h===c.h?'ok':'bad',`Size ${w} × ${h} px`+(w===c.w&&h===c.h?'':` – needs ${c.w} × ${c.h} px`)]);
  else{
    let ok=true,why='';
    if(c.square&&w!==h){ok=false;why=' – must be square';}
    if(c.min&&(w<c.min[0]||h<c.min[1])){ok=false;why=` – at least ${c.min[0]} × ${c.min[1]} px`;}
    if(c.max&&(w>c.max[0]||h>c.max[1])){ok=false;why=` – at most ${c.max[0]} × ${c.max[1]} px`;}
    out.push([ok?'ok':'bad',`Size ${w} × ${h} px`+why]);
  }
  if(c.kb){const [a,b]=c.kb,lo=kb>=a*V.KB,hi=kb<=b*V.KB;out.push([lo&&hi?'ok':'bad',`File ${V.fmt(kb)}`+(lo&&hi?'':(!lo?` – under the ${a} KB minimum`:` – over the ${b} KB limit`))]);}
  else out.push(['ok',`File ${V.fmt(kb)}`]);
  if(c.jpeg||c.kb){const j=/jpe?g/.test(rec.blob.type||rec.type||'');out.push([j?'ok':'bad',j?'JPG format':'Not a JPG – make it again']);}
  return {ok:out.every(x=>x[0]==='ok'),d,lines:out};
}

// ---- picker ----
function renderPicker(){
  const L=$('pklist');L.innerHTML='';let g='';
  PACKS.forEach(p=>{
    if(p.g!==g){g=p.g;const h=document.createElement('p');h.className='pkg';h.textContent=g;L.append(h);}
    const b=document.createElement('button');b.type='button';b.className='pkopt';b.dataset.k=(p.name+' '+p.k+' '+p.g).toLowerCase();b.dataset.id=p.id;
    b.textContent=p.name;b.addEventListener('click',()=>choose(p.id,true));L.append(b);
  });
}
function filter(q){
  const w=q.toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;
  document.querySelectorAll('#pklist .pkopt').forEach(b=>{const ok=w.every(x=>b.dataset.k.includes(x));b.hidden=!ok;if(ok)n++;});
  document.querySelectorAll('#pklist .pkg').forEach(h=>{let e=h.nextElementSibling,any=false;while(e&&!e.classList.contains('pkg')){if(!e.hidden)any=true;e=e.nextElementSibling;}h.hidden=!any;});
  $('pknone').hidden=n>0;
}
$('pkq').addEventListener('input',e=>filter(e.target.value));
$('pkq').addEventListener('keydown',e=>{if(e.key==='Enter'){const b=[...document.querySelectorAll('#pklist .pkopt')].find(x=>!x.hidden);if(b)b.click();}});
$('pkchange').addEventListener('click',()=>{$('pk-pick').classList.remove('hide');$('pk-view').classList.add('hide');$('pkq').focus();});

// ---- the pack ----
let urls=[];
async function choose(id,user){
  const p=byId(id);if(!p)return;
  ST.cur=id;saveST();if(user)V.track('pack-choose-'+id);
  try{history.replaceState(null,'','?p='+id+location.hash);}catch(e){}
  $('pk-pick').classList.add('hide');$('pk-view').classList.remove('hide');
  await render(p);
}
async function render(p){
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
  $('pkname').textContent=p.name;
  $('pkinfo').innerHTML='';const a=document.createElement('a');a.href=p.page;a.textContent='Size rules and sources for '+p.name;$('pkinfo').append(a);
  let recs=[];try{recs=await V.packStore.all(p.id);}catch(e){$('pkwarn').textContent='This browser is not letting the site keep files (private browsing?). You can still make each file and download it.';}
  const have={};recs.forEach(r=>have[r.item]=r);
  const ol=$('pkitems');ol.innerHTML='';
  let files=0,ready=0,tasks=0,ticked=0;const ticks=ST.ticks[p.id]||{};
  for(const it of p.items){
    const li=document.createElement('li');li.className='pkit';li.id='it-'+it.id;
    const h=document.createElement('h3');h.textContent=it.label;li.append(h);
    if(it.kind==='note'){
      tasks++;
      if(it.text){const t=document.createElement('p');t.className='note';t.textContent=it.text;li.append(t);}
      const row=document.createElement('div');row.className='pkrow';
      if(it.href){const l=document.createElement('a');l.href=it.href;l.textContent=it.link+' →';row.append(l);}
      const lab=document.createElement('label');lab.className='chk';const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!ticks[it.id];
      if(cb.checked){ticked++;li.classList.add('done');}
      cb.addEventListener('change',()=>{ST.ticks[p.id]=Object.assign({},ST.ticks[p.id],{[it.id]:cb.checked});if(!cb.checked)delete ST.ticks[p.id][it.id];saveST();render(p);});
      lab.append(cb,' Done');row.append(lab);li.append(row);ol.append(li);continue;
    }
    files++;
    const sp=document.createElement('p');sp.className='pkspec';sp.textContent=spec(it)+' · JPG'+(it.hint?' — '+it.hint:'');li.append(sp);
    const rec=have[it.id];
    if(!rec){
      const m=document.createElement('a');m.className='btn pri';m.href=makeHref(p,it);m.textContent='Make it →';
      m.addEventListener('click',()=>V.track('pack-make-'+p.id+'-'+it.id));li.append(m);ol.append(li);continue;
    }
    const r=await check(it,rec);if(r.ok)ready++;
    li.classList.add(r.ok?'done':'warn');
    const box=document.createElement('div');box.className='pkfile';
    const u=URL.createObjectURL(rec.blob);urls.push(u);
    const im=document.createElement('img');im.src=u;im.alt=it.label+' you made';box.append(im);
    const ul=document.createElement('ul');ul.className='pkchk';
    r.lines.forEach(([k,t])=>{const x=document.createElement('li');x.className=k;x.textContent=(k==='ok'?'✓ ':'⚠ ')+t;ul.append(x);});
    box.append(ul);li.append(box);
    const row=document.createElement('div');row.className='pkrow';
    const d=document.createElement('button');d.type='button';d.className='btn sec';d.textContent='Download';d.addEventListener('click',()=>{V.track('pack-download-one');V.save(fileName(p,it),rec.blob);});
    const re=document.createElement('a');re.href=makeHref(p,it);re.textContent='Make again';
    const rm=document.createElement('button');rm.type='button';rm.className='linkbtn';rm.textContent='Remove';rm.addEventListener('click',async()=>{await V.packStore.del(p.id,it.id);render(p);});
    row.append(d,re,rm);li.append(row);ol.append(li);
  }
  $('pkprog').textContent=files?`${ready} of ${files} file${files>1?'s':''} ready`+(tasks?` · ${ticked} of ${tasks} other step${tasks>1?'s':''} done`:''):`${ticked} of ${tasks} steps done`;
  $('pkzip').disabled=!recs.length;
  $('pkzip').onclick=async()=>{
    const list=p.items.filter(it=>have[it.id]).map(it=>({name:fileName(p,it),blob:have[it.id].blob}));if(!list.length)return;
    V.track('pack-zip-'+p.id);await V.save(p.id+'-application-files.zip',await V.zip(list));V.done('pack');
  };
  $('pkdel').onclick=async()=>{if(!confirm('Delete the files saved for '+p.name+' from this device?'))return;for(const r of recs)await V.packStore.del(p.id,r.item);delete ST.ticks[p.id];saveST();render(p);};
  if(files&&ready===files&&(!tasks||ticked===tasks))V.track('pack-complete-'+p.id);
  // just came back from a tool
  const m=/^#added-([a-z0-9-]+)$/.exec(location.hash);
  if(m){const li=$('it-'+m[1]);if(li){li.classList.add('flash');li.scrollIntoView({block:'center'});const s=document.createElement('p');s.className='pkadded';s.setAttribute('role','status');s.textContent='✓ Added to your pack';li.querySelector('h3').after(s);}
    try{history.replaceState(null,'','?p='+p.id);}catch(e){}}
}
function fileName(p,it){return it.file||(it.id==='photo'?'photo':it.id)+'.jpg';}

renderPicker();
const want=new URLSearchParams(location.search).get('p')||ST.cur;
if(want&&byId(want))choose(want,false);else $('pk-pick').classList.remove('hide');
window.addEventListener('pageshow',e=>{if(e.persisted&&ST.cur&&byId(ST.cur))render(byId(ST.cur));});
})();

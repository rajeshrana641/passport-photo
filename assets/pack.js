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
 {id:'canada-visa',g:'Passports & visas',name:'Canada temporary visa (IRCC)',k:'canada visa ircc visitor study permit',page:'canada-visa-photo/',items:[ph('canada-visa-photo/',{w:420,h:540,kb:[0,240]},{spec:'35 × 45 mm temporary visa layout',hint:'Keep digital photos original; check the portal requirements. Not for PR or citizenship.'}),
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
let urls=[],packRevision=0;
async function choose(id,user){
  const p=byId(id);if(!p)return;
  ST.cur=id;saveST();if(user)V.track('pack-choose-'+id);
  try{history.replaceState(null,'',location.pathname+'?p='+id+location.hash);}catch(e){}
  $('pk-pick').classList.add('hide');$('pk-view').classList.remove('hide');
  await render(p);
}
async function render(p){
  const revision=++packRevision;
  $('pkzip').disabled=true;
  $('pkzip').onclick=null;
  $('packFinish')?.remove();
  $('pkitems').replaceChildren();
  $('pkprog').replaceChildren();
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
  $('pkname').textContent=p.name;
  $('pkinfo').innerHTML='';const a=document.createElement('a');a.href=p.page;a.textContent='Size rules and sources for '+p.name;$('pkinfo').append(a);
  let recs=[];try{recs=await V.packStore.all(p.id);}catch(e){$('pkwarn').textContent='This browser is not letting the site keep files (private browsing?). You can still make each file and download it.';}
  if(revision!==packRevision)return;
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
    const r=await check(it,rec);if(revision!==packRevision)return;if(r.ok)ready++;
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
  // Count only the listed steps. A ready file is not a promise of acceptance.
  const total=files+tasks, complete=ready+ticked;
  const summary=$('pkprog');
  const meter=document.createElement('progress');
  meter.max=total||1;meter.value=complete;
  meter.setAttribute('aria-label','Application checklist completion');
  meter.style.cssText='display:block;width:100%;margin:.5em 0;accent-color:#08765d';
  summary.prepend(Math.floor(100*complete/(total||1))+'% complete · ');
  summary.append(meter);
  const remaining=Array.from(ol.children).filter(node=>!node.classList.contains('done'));
  const target=remaining.find(node=>node.classList.contains('warn'))||remaining[0];
  if(target){
    const jump=document.createElement('button');
    jump.type='button';jump.className='btn sec';
    jump.textContent=(target.classList.contains('warn')?'Fix first: ':'Next: ')+target.querySelector('h3').textContent;
    jump.onclick=()=>{
      const h=target.querySelector('h3');h.tabIndex=-1;h.focus();
      target.scrollIntoView({block:'center'});
      V.track('pack-next-step');
    };
    summary.append(jump);
  }else if(total){
    summary.append('Checklist complete. Compare the files with your current notice before submitting.');
  }
  const exportButton=$('pkzip');
  exportButton.disabled=true;
  exportButton.onclick=null;
  exportButton.textContent=remaining.length?'Download draft + checklist':'Download pack + checklist';
  const finish=document.createElement('section');
  finish.id='packFinish';
  finish.style.cssText='padding:16px;margin:16px 0;border:1px solid #92cabe;border-radius:14px;background:#f1faf7;color:#153c38;overflow-wrap:anywhere';
  finish.innerHTML='<h3></h3><p>Add supporting documents or a finished visa PDF after completing the steps above. These extra files are included as supplied, without portal checks. Reselect them after checklist changes or leaving this page.</p><label>Optional PDFs, JPGs or PNGs · up to 12 files, 25 MB total<br><input style="max-width:100%" type="file" multiple accept=".pdf,.jpeg,.jpg,.png"></label><ul></ul><p role="status"></p><small>Unencrypted ZIP includes original attachment names in the checklist. Use a private device. A completed checklist does not guarantee acceptance. Extract it and upload the requested files individually on the official portal. Nothing is submitted here.</small>';
  exportButton.parentNode.before(finish);
  finish.querySelector('h3').textContent=remaining.length?remaining.length+' steps left · save a draft':'Checklist complete · review your files';
  const input=finish.querySelector('input'),notice=finish.querySelector('[role=status]');
  const baseFiles=p.items.filter(it=>have[it.id]).map(it=>({name:fileName(p,it),blob:have[it.id].blob}));
  function refresh(){
    const extras=Array.from(input.files);
    const ul=finish.querySelector('ul');ul.replaceChildren();
    extras.forEach(f=>{const li=document.createElement('li');li.textContent=f.name;ul.append(li);});
    const invalid=extras.length>12||extras.reduce((n,f)=>n+f.size,0)>25000000||extras.some(f=>!f.size||!/[.](pdf|jpe?g|png)$/i.test(f.name));
    exportButton.disabled=invalid||!(baseFiles.length+extras.length);
    notice.textContent=invalid?'Choose up to 12 nonempty PDF, JPG or PNG files within 25 MB.':(baseFiles.length+extras.length)+' files selected, plus your checklist.';
  }
  input.onchange=refresh;refresh();
  exportButton.onclick=async()=>{
    exportButton.disabled=input.disabled=true;
    try{
      const list=baseFiles.slice();
      const lines=[p.name,remaining.length?'DRAFT - unfinished steps below':'Checklist complete - verify against your current notice',''];
      for(const li of ol.children)lines.push((li.classList.contains('done')?'[Done] ':li.classList.contains('warn')?'[Fix] ':'[Pending] ')+li.querySelector('h3').textContent);
      lines.push('','Additional files (not checked against portal rules):');
      for(const [i,f] of Array.from(input.files).entries()){
        const ext=f.name.split('.').pop().toLowerCase().replace('jpeg','jpg');
        const bytes=new Uint8Array(await f.slice(0,8).arrayBuffer());
        if(!({jpg:[255,216,255],png:[137,80,78,71,13,10,26,10],pdf:[37,80,68,70,45]})[ext].every((v,j)=>bytes[j]===v))throw Error('Check the file type of '+f.name);
        const name='attachment-'+(i+1)+'.'+ext;
        list.push({name,blob:f});lines.push(name+' - '+f.name.replace(/[\\r\\n]/g,' '));
      }
      lines.push('','Extract this ZIP. Check the official requirements, upload the requested files individually and save the receipt.',a.href);
      list.push({name:'checklist.txt',blob:new Blob([lines.join('\\n')])});
      const archive=await V.zip(list);
      if(!finish.isConnected)return;
      await V.save(p.id+(remaining.length?'-draft':'-application-files')+'.zip',archive);
      V.track(remaining.length?'pack-draft':'pack-zip-'+p.id);
      if(!remaining.length)V.done('pack');
      notice.textContent='ZIP prepared. Open checklist.txt before submitting.';
    }catch(e){notice.textContent=e.message||'Unable to prepare ZIP. Try fewer files.';}
    finally{if(finish.isConnected)exportButton.disabled=input.disabled=false;}
  };
  $('pkdel').onclick=async()=>{if(!confirm('Delete the files saved for '+p.name+' from this device?'))return;for(const r of recs)await V.packStore.del(p.id,r.item);delete ST.ticks[p.id];saveST();render(p);};
  if(files&&ready===files&&(!tasks||ticked===tasks))V.track('pack-complete-'+p.id);
  await renderVF(p,have);
  // just came back from a tool
  const m=/^#added-([a-z0-9-]+)$/.exec(location.hash);
  if(m){const li=$('it-'+m[1]);if(li){li.classList.add('flash');li.scrollIntoView({block:'center'});const s=document.createElement('p');s.className='pkadded';s.setAttribute('role','status');s.textContent='✓ Added to your pack';li.querySelector('h3').after(s);}
    try{history.replaceState(null,'',location.pathname+'?p='+p.id);}catch(e){}}
}
function fileName(p,it){return it.file||(it.id==='photo'?'photo':it.id)+'.jpg';}


// ---- Visa File: one print-ready PDF in the order the checklist lists documents ----
// Sections follow the verified checklists on /visa-document-checklist/ (German missions in India for Schengen,
// travel.state.gov for the US, both checked 6 Dec 2026). Files are added from this device and kept in IndexedDB.
const VF={
 'schengen':{title:'Schengen visa file',mm:[35,45],sections:[
  ['form','Visa application form','VIDEX form – all pages printed with the barcodes, signed.'],
  ['decl','Signed declarations','Declaration of true and complete information; declaration of travel with valid medical insurance.'],
  ['passport','Passport copies','Photo page and address page; copies of earlier visas if you have them.'],
  ['photo','Photograph','35 × 45 mm, taken within the last 6 months.'],
  ['cover','Covering letter and itinerary','Purpose, dates and day-by-day travel plan.',['visa-cover-letter/','Write the cover letter'],['schengen-travel-itinerary/','Make the itinerary']],
  ['flight','Flight reservation','Return or onward reservation for your dates.'],
  ['stay','Proof of accommodation','Hotel bookings, or host letter with the host\'s address proof and ID – for each country you stay in.'],
  ['insurance','Travel medical insurance','At least €30,000, all Schengen countries, whole trip.',['schengen-travel-insurance/','Check your policy']],
  ['job','Proof of job or business','Employees: last 3 months\' salary slips, employment contract, leave letter. Self-employed: company registration with GST number.',['leave-letter-for-visa/','Draft the leave letter']],
  ['bank','Bank statements','Last 3 months, stamped by the bank (passbook copies are not accepted).'],
  ['itr','Income tax','ITR acknowledgements for the last 2 assessment years, or Form 16.'],
  ['civil','Civil status documents','Only if they apply: marriage certificate, divorce or custody decree, children\'s birth certificates.',null,null,true]]},
 'us-visa':{title:'US visitor visa (B1/B2) interview file',mm:[50.8,50.8],sections:[
  ['passport','Passport copy','Photo page (bring the passport itself to the interview, valid 6 months beyond your stay).'],
  ['ds160','DS-160 confirmation page','Printed with the barcode.'],
  ['photo','Photograph','2 × 2 inch – bring a printed copy in case the upload failed.'],
  ['appt','Appointment confirmation','Confirmation and instructions page from your booking.'],
  ['fee','Visa fee receipt','If your embassy or consulate asks you to pay before the interview.'],
  ['support','Supporting documents','Purpose of your trip, plans to return home, how you will pay – e.g. job letter, salary slips, bank statements, ITRs, invitation.',null,null,true]]}
};
let pdfLib=null;
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
async function PDFLibGet(){if(!pdfLib){await loadScript('vendor/pdf-lib.min.js');pdfLib=window.PDFLib;}return pdfLib;}
const vfKey=p=>'vf-'+p.id;
const isPdf=f=>/pdf/i.test(f.type||'')||/\.pdf$/i.test(f.name||'');
async function renderVF(p,have){
  let box=$('vfbox');const def=VF[p.id];
  if(!def){if(box)box.remove();return;}
  if(!box){box=document.createElement('section');box.id='vfbox';box.className='vfbox';$('pkitems').after(box);}
  let recs=[];try{recs=await V.packStore.all(vfKey(p));}catch(e){}
  const by={};recs.forEach(r=>{const sid=r.item.split('~')[0];(by[sid]=by[sid]||[]).push(r);});
  Object.values(by).forEach(a=>a.sort((x,y)=>x.time-y.time));
  const info=(ST.vf=ST.vf||{})[p.id]||{};
  const P=V.pay,locked=P.ready('visafile')&&P.needs('visa:'+p.id);
  box.innerHTML=`<h2>Visa File – one print-ready PDF</h2>
   <p class="note">Add your scans to each section. You get one PDF with a cover page, contents with page numbers, a divider before every section and your photo at the exact print size – in the order of the checklist. Files stay on this device.</p>
   <div class="vfmeta"><label class="lab">Applicant name<input type="text" id="vfname" maxlength="60" autocomplete="name" value=""></label>
   <label class="lab">Travel dates (optional)<input type="text" id="vfdates" maxlength="60" placeholder="e.g. 12–26 May 2027" value=""></label></div>
   <ol class="vflist" id="vflist"></ol>
   <div class="acts top"><button class="btn pri" id="vfgo">Make my Visa File (PDF)</button></div>
   <p class="note" id="vfst" aria-live="polite"></p><div id="vfplans"></div>`;
  $('vfname').value=info.name||'';$('vfdates').value=info.dates||'';
  const keep=()=>{ST.vf[p.id]={name:$('vfname').value.trim(),dates:$('vfdates').value.trim()};saveST();};
  $('vfname').addEventListener('change',keep);$('vfdates').addEventListener('change',keep);
  const L=$('vflist');
  def.sections.forEach(([sid,label,hint,l1,l2,opt],n)=>{
    const li=document.createElement('li');li.className='vfit';
    const files=sid==='photo'?(have.photo?[{name:'Photo from this pack',auto:1}]:[]):(by[sid]||[]);
    li.innerHTML=`<b>${n+1}. ${label}</b>${opt?' <span class="note">(only if it applies)</span>':''}<span class="note">${hint}</span>`;
    const row=document.createElement('div');row.className='pkrow';
    if(sid==='photo'){
      const t=document.createElement('span');t.className='note';t.textContent=have.photo?'✓ Uses the photo you made in this pack, printed at '+def.mm[0]+' × '+def.mm[1]+' mm.':'Make the photo in the pack above first.';row.append(t);
    }else{
      const lab=document.createElement('label');lab.className='btn sec';lab.textContent='Add files';
      const inp=document.createElement('input');inp.type='file';inp.multiple=true;inp.accept='application/pdf,.pdf,image/*';inp.hidden=true;lab.append(inp);
      inp.addEventListener('change',async()=>{for(const f of inp.files){try{await V.packStore.put(vfKey(p),sid+'~'+Date.now()+Math.random().toString(36).slice(2,6),{blob:f,name:f.name,type:f.type,size:f.size});}catch(e){$('vfst').textContent='This browser is not letting the site keep files (private browsing?).';}}V.track('vf-add-'+p.id+'-'+sid);renderVF(p,have);});
      row.append(lab);
      [l1,l2].filter(Boolean).forEach(([h,t])=>{const a=document.createElement('a');a.href=h;a.textContent=t+' →';row.append(a);});
    }
    li.append(row);
    if(sid!=='photo'&&files.length){const ul=document.createElement('ul');ul.className='vffiles';
      files.forEach(r=>{const x=document.createElement('li');x.textContent=(isPdf(r)?'📄 ':'🖼️ ')+r.name+' · '+V.fmt(r.size||r.blob.size)+' ';
        const rm=document.createElement('button');rm.type='button';rm.className='linkbtn';rm.textContent='Remove';rm.addEventListener('click',async()=>{await V.packStore.del(vfKey(p),r.item);renderVF(p,have);});
        x.append(rm);ul.append(x);});li.append(ul);}
    li.classList.toggle('done',files.length>0);L.append(li);
  });
  $('vfgo').addEventListener('click',()=>{keep();buildVF(p,def,by,have,locked);});
  if(locked){$('vfgo').textContent='Make a preview of my Visa File (PDF)';}
}
async function buildVF(p,def,by,have,locked){
  const st=$('vfst');st.textContent='Building your Visa File…';$('vfgo').disabled=true;
  try{
    const {PDFDocument,StandardFonts,rgb,degrees}=await PDFLibGet();
    const doc=await PDFDocument.create(),f=await doc.embedFont(StandardFonts.Helvetica),fb=await doc.embedFont(StandardFonts.HelveticaBold);
    const A4=[595.28,841.89],M=48,safe=t=>String(t||'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x20-\x7E\xA0-\xFF€]/g,'');
    const wrap=(t,font,size,w)=>{const out=[];let line='';safe(t).split(/\s+/).forEach(word=>{const tr=line?line+' '+word:word;if(font.widthOfTextAtSize(tr,size)>w&&line){out.push(line);line=word;}else line=tr;});if(line)out.push(line);return out;};
    const text=(pg,t,x,y,size,font,col)=>pg.drawText(safe(t),{x,y,size,font:font||f,color:col||rgb(.12,.16,.22)});
    const info=(ST.vf||{})[p.id]||{},name=info.name||'Applicant';
    const problems=[],toc=[];
    // cover + contents placeholder
    const cover=doc.addPage(A4);
    cover.drawRectangle({x:0,y:A4[1]-210,width:A4[0],height:210,color:rgb(.12,.23,.37)});
    text(cover,def.title,M,A4[1]-110,26,fb,rgb(1,1,1));text(cover,name,M,A4[1]-150,18,f,rgb(1,1,1));
    if(info.dates)text(cover,'Travel: '+info.dates,M,A4[1]-178,13,f,rgb(.85,.9,.95));
    let y=A4[1]-260;
    ['Documents are in the order of the checklist, each section starting with a divider page.','Check your own embassy or VFS checklist for extra documents before you submit.','Made on '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+' with visaphotobooth.com – the files never left this device.'].forEach(t=>{wrap(t,f,11,A4[0]-2*M).forEach(l=>{text(cover,l,M,y,11);y-=16;});y-=6;});
    const contents=doc.addPage(A4);
    // sections
    for(let n=0;n<def.sections.length;n++){
      const [sid,label,hint,, ,opt]=def.sections[n];const files=by[sid]||[];
      const missing=sid==='photo'?!have.photo:!files.length;
      const div=doc.addPage(A4);toc.push([n+1,label,doc.getPageCount(),missing&&!opt]);
      text(div,'Section '+(n+1),M,A4[1]-120,12,fb,rgb(.06,.54,.53));
      wrap(label,fb,24,A4[0]-2*M).forEach((l,i)=>text(div,l,M,A4[1]-152-i*30,24,fb));
      let dy=A4[1]-200;wrap(hint,f,12,A4[0]-2*M).forEach(l=>{text(div,l,M,dy,12);dy-=17;});
      if(missing){dy-=14;div.drawRectangle({x:M,y:dy-46,width:A4[0]-2*M,height:56,borderColor:rgb(.8,.5,.1),borderWidth:1.5,color:rgb(1,.97,.9)});
        text(div,opt?'Only if it applies – insert here if needed.':'NOT ADDED YET – insert this document here before you submit.',M+12,dy-16,12,fb,rgb(.55,.32,.02));}
      if(sid==='photo'&&have.photo){
        const pg=doc.addPage(A4),mm=x=>x*72/25.4,[w,h]=def.mm.map(mm);
        let im;const bytes=new Uint8Array(await have.photo.blob.arrayBuffer());
        try{im=await doc.embedJpg(bytes);}catch(e){im=await doc.embedPng(bytes);}
        text(pg,'Print this page at 100% (actual size, not "fit to page"). Cut along the grey lines.',M,A4[1]-70,11);
        for(let i=0;i<2;i++){const x=M+i*(w+mm(15)),yy=A4[1]-110-h;pg.drawImage(im,{x,y:yy,width:w,height:h});pg.drawRectangle({x,y:yy,width:w,height:h,borderColor:rgb(.6,.6,.6),borderWidth:.5});}
        text(pg,def.mm[0]+' x '+def.mm[1]+' mm',M,A4[1]-130-h,10,f,rgb(.4,.4,.4));
        continue;
      }
      for(const r of files){
        try{
          if(isPdf(r)){const src=await PDFDocument.load(await r.blob.arrayBuffer());const pages=await doc.copyPages(src,src.getPageIndices());pages.forEach(x=>doc.addPage(x));}
          else{
            let bytes,jpg=/jpe?g/i.test(r.type||'')||/\.jpe?g$/i.test(r.name||''),png=/png/i.test(r.type||'');
            if(!jpg&&!png){const im=await V.loadImage(r.blob,2400);bytes=new Uint8Array(await (await new Promise(ok=>im.canvas.toBlob(ok,'image/jpeg',.88))).arrayBuffer());jpg=true;}
            else bytes=new Uint8Array(await r.blob.arrayBuffer());
            const im=jpg?await doc.embedJpg(bytes):await doc.embedPng(bytes);
            const pg=doc.addPage(A4),sc=Math.min((A4[0]-2*M)/im.width,(A4[1]-2*M)/im.height,1.5);
            pg.drawImage(im,{x:(A4[0]-im.width*sc)/2,y:(A4[1]-im.height*sc)/2,width:im.width*sc,height:im.height*sc});
          }
        }catch(e){console.error(e);problems.push(r.name+(/encrypt|password/i.test(String(e&&e.message))?' is password-protected – remove the password with Unlock PDF, then add it again':' could not be read'));}
      }
    }
    // contents page
    text(contents,'Contents',M,A4[1]-90,22,fb);let cy=A4[1]-130;
    toc.forEach(([n,label,pg,miss])=>{text(contents,n+'.  '+label+(miss?'  (not added yet)':''),M,cy,12,miss?fb:f,miss?rgb(.55,.32,.02):undefined);const s='page '+pg;text(contents,s,A4[0]-M-f.widthOfTextAtSize(s,12),cy,12);cy-=22;});
    // footer page numbers + preview watermark
    const N=doc.getPageCount();
    doc.getPages().forEach((pg,i)=>{
      if(i>0){const s=safe(name)+' · '+def.title+' · page '+(i+1)+' of '+N;text(pg,s,M,24,9,f,rgb(.45,.45,.45));}
      if(locked){for(let k=0;k<3;k++)pg.drawText('PREVIEW - visaphotobooth.com',{x:60,y:180+k*250,size:34,font:fb,color:rgb(.75,.75,.75),opacity:.45,rotate:degrees(30)});}
    });
    const out=await doc.save(),blob=new Blob([out],{type:'application/pdf'});
    const fname=(safe(name).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'applicant')+'-'+p.id+'-visa-file'+(locked?'-preview':'')+'.pdf';
    await V.save(fname,blob);V.track('vf-made-'+p.id+(locked?'-preview':''));
    const miss=toc.filter(t=>t[3]).length;
    st.textContent=`Done: ${fname} – ${N} pages, ${V.fmt(blob.size)}.`+(miss?` ${miss} section${miss>1?'s are':' is'} still empty and marked in the file.`:'')+(problems.length?' Skipped: '+problems.join('; ')+'.':'')+(blob.size>10e6?' The file is large – use Compress PDF if a portal has a size limit.':'');
    if(locked)vfPlans(p);
  }catch(e){console.error(e);st.textContent='Something went wrong while building the file. Please try again.';}
  finally{$('vfgo').disabled=false;}
}
function vfPlans(p){
  const P=V.pay,el=$('vfplans');
  el.innerHTML=`<button type="button" class="btn pri" id="vfbuy">Remove the watermark — ${P.price('visafile')}</button>`+
    `<p class="note">One payment for this ${VF[p.id].title.toLowerCase()} – rebuild it as often as you like for ${P.days('visafile')} days on this device. Secure checkout by Dodo Payments opens in a new tab; come back here and tap Make my Visa File again.</p>`;
  $('vfbuy').addEventListener('click',()=>P.checkout('visafile','visa:'+p.id));
}
V.pay.onPaid(()=>{const p=byId(ST.cur);if(p&&VF[p.id])render(p);});


function addUploadCheck(){
  const pane=document.createElement('details');
  pane.className='pane';
  pane.id='upload-check';
  const counted=new Set();
  function milestone(name){
    if(counted.has(name)||!window.goatcounter?.count)return;
    counted.add(name);V.track(name);
  }
  pane.style.cssText='min-width:0;margin-bottom:16px;overflow-wrap:anywhere';
  pane.innerHTML='<summary style="cursor:pointer"><b>Fix My Rejection · Photo or signature</b></summary>'+
    '<p class="note">Crop out personal details. Use one English error message. Both images stay on this device.</p>'+
    '<label>1. Add the error screenshot (PNG or JPG)<input type="file" accept="image/png,image/jpeg" id="ruleShot"></label>'+
    '<p role="status" id="readState"></p>'+
    '<label>Or paste the error message<textarea rows="3" id="ruleText" placeholder="JPG, 200 × 230 pixels, 20–50 KB" spellcheck="false" autocomplete="off"></textarea></label>'+
    ''+
    '<p id="ruleState" role="status"></p><p class="note">2. Review the limits. Edit any mistakes. Blank fields are skipped.</p>'+
    '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">'+
    ['Width (px)','Height (px)','Minimum KB','Maximum KB'].map((label,i)=>'<label>'+label+'<input type="number" min="1" max="100000" step="1" id="limit'+i+'"></label>').join('')+
    '</div><label>Allowed format<select id="ruleFormat"><option value="">Skip format</option><option>JPG</option><option>PNG</option><option>JPG or PNG</option></select></label>'+
    '<label>3. Choose your original photo or signature<input type="file" id="actualFile" accept="image/jpeg,image/png"></label>'+
    '<button type="button" class="btn pri" id="runChecks">Recheck file</button> <button type="button" class="btn sec" id="resetChecks">Clear</button>'+
    '<div aria-live="polite" id="fileResult"></div><p class="note">Sizes use 1,000 bytes per KB for maximums and 1,024 for minimums to cover both conventions. Only entered technical limits are checked. The portal decides acceptance. <a href="exam-form-photo-resizer/">Resize a photo</a> · <a href="image-to-text/">Read another language</a></p>';
  $('pk-pick').before(pane);
  const style=document.createElement('style');
  style.textContent='#upload-check summary{font-size:1.1rem;padding:8px 0} #upload-check input,#upload-check textarea,#upload-check select{font:inherit;min-height:44px;padding:9px;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit} #upload-check input[type=file]{padding:6px} #upload-check input::file-selector-button{border:none;border-radius:6px;padding:10px;background:#096961;color:white;cursor:pointer} #upload-check label{font-weight:600} #upload-check button{min-height:44px} #upload-check #fileResult{scroll-margin-top:76px} #fileResult button{display:block;margin:12px auto} #fileResult details{margin:8px 0} #fileResult summary{font-size:1rem} #upload-check #fileResult:empty{display:none} #upload-check #fileResult:not(:empty){border-top:1px solid currentColor;padding-top:12px;margin-top:12px} #upload-check #ruleState{font-weight:600} #upload-check p:empty{display:none}';
  pane.append(style);
  pane.style.scrollMarginTop='80px';
  function showFromLink(){
    if(location.hash!=='#upload-check')return;
    pane.open=true;
    requestAnimationFrame(()=>pane.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange',showFromLink);
  showFromLink();
  pane.querySelectorAll('label,input,select,textarea,button').forEach(el=>el.style.cssText='display:block;min-width:0;max-width:100%;box-sizing:border-box;margin:8px 0;white-space:normal');
  pane.querySelectorAll('input,textarea,select').forEach(el=>el.style.width='100%');
  const txt=$('ruleText'), fmt=$('ruleFormat'), res=$('fileResult'), shot=$('ruleShot');
  const limits=[0,1,2,3].map(i=>$('limit'+i));
  let revision=0;
  function invalidate(){revision++;res.replaceChildren();}
  function clearRules(){limits.forEach(f=>f.value='');fmt.value='';$('ruleState').textContent='';invalidate();}
  pane.addEventListener('input',e=>{if(e.target!==txt)invalidate();});
  function extract(){
    clearRules();
    const s=txt.value.toLowerCase().replace(/[–—]/g,'-')
      .replace(/\b(?:exceeds?|exceeded|must not exceed|cannot exceed|must be no more than|not more than|maximum allowed(?: file)? size|limit(?: is)?)\s*[:=]?\s*(?=\d+\s*kb\b)/g,'max ')
      .replace(/\bbetween\s+(\d+)\s*(?:kb)?\s+and\s+(\d+)\s*kb\b/g,'$1-$2 kb');
    if(!s.trim())return;
    const pixels=[...s.matchAll(/\b(\d{1,5})\s*(?:px|pixels?)?\s*[x×*]\s*(\d{1,5})\s*(?:px|pixels?)\b/g)];
    const sizes=[...s.matchAll(/(\d+(?:\.\d+)?)\s*kb\b/g)];
    const range=s.match(/\b(\d+)\s*(?:kb)?\s*(?:-|to)\s*(\d+)\s*kb\b/);
    const uncertainSize=/\b(?:max(?:imum)?|min(?:imum)?|at most|at least|up to)\s*(?:size|dimensions?|width|height)?\s*[:=]?\s*\d+\s*(?:px|pixels?|[x×*])/.test(s);
    const uncertain=uncertainSize||/\b(?:not allowed|unsupported format|invalid format|not supported|at least \d+\s*(?:px|pixels)|maximum dimensions|minimum dimensions)\b/.test(s)||/\bphoto\b/.test(s)&&/\bsignature\b/.test(s)||/\d\s*(?:mb|cm|mm|dpi)\b/.test(s)||pixels.length>1||sizes.length>2||/\d,\d{3}|\b(?:under|less than|more than|below)\s+\d/i.test(s)||/\b(?:mb|cm|mm|inches|dpi|pdf|webp)\b|\d\.\d|height\s*[x×]\s*width/.test(s);
    if(!uncertain){
      if(pixels.length){limits[0].value=pixels[0][1];limits[1].value=pixels[0][2];}
      if(range&&sizes[sizes.length-1][1]===range[2]){limits[2].value=range[1];limits[3].value=range[2];}
      else {
        for(const m of s.matchAll(/\b(min(?:imum)?|max(?:imum)?|up to|at most|at least|not exceeding)(?:\s+(?:file|size|of|is))*\s*[:=]?\s*(\d+)\s*kb\b/g))
          limits[/^(min|at least)/.test(m[1])?2:3].value=m[2];
      }
      const jpg=/\bjpe?g\b/.test(s),png=/\bpng\b/.test(s);
      fmt.value=jpg&&png?'JPG or PNG':jpg?'JPG':png?'PNG':'';
    }
    const kbMentions=(s.match(/\b\d+\s*kb\b/g)||[]).length;
    if(!uncertain && ((kbMentions && !limits[2].value && !limits[3].value) ||
        (kbMentions>1&&!range&&(!limits[2].value||!limits[3].value)) ||
        (!pixels.length && /\d\s*[x×*]\s*\d/.test(s)))){
      clearRules();$('ruleState').textContent='I could not separate the limits. Enter them below or paste only the required values.';return;
    }
    const found=limits.filter(e=>e.value).length+Number(!!fmt.value);
    $('ruleState').textContent=uncertain?'Multiple or unsupported specifications. Isolate one rule or enter limits manually.':found?'Filled '+found+' fields. Check for missing or misread values.':'No clear limits found. Enter values manually.';
  }

  txt.addEventListener('input',()=>{$('readState').textContent='';extract();});
  shot.onchange=async()=>{
    const file=shot.files[0];if(!file)return;
    clearRules();txt.value='';const msg=$('readState');
    if(file.size>8*1024*1024||!/^image\/(png|jpeg)$/.test(file.type)){msg.textContent='Use a PNG or JPG up to 8 MB.';return;}
    const tb=new URL('vendor/tesseract/',document.baseURI).href;
    let worker,timer;
    msg.textContent='Reading the screenshot on this device…';
    pane.querySelectorAll('input,button,textarea,select').forEach(e=>e.disabled=true);
    try{
      await Promise.race([new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error()),45000);}), (async()=>{
      const size=await dims(file);
      if(!size||size[0]*size[1]>12000000)throw Error();
      if(!window.Tesseract)await loadScript(tb+'tesseract.min.js');
      worker=await window.Tesseract.createWorker(['eng'],1,{workerPath:tb+'worker.min.js',corePath:tb,langPath:tb+'lang',workerBlobURL:false});
      if(!timer){worker.terminate();return;}
      const result=await worker.recognize(file);
      if(!timer)return;
      txt.value=result.data.text.trim();extract();
      msg.textContent='Compare the extracted text with your screenshot.';
      })()]);
    }catch(e){msg.textContent='Could not read this image. Crop it closer or paste the text below.';}
    finally{clearTimeout(timer);timer=null;pane.querySelectorAll('input,button,textarea,select').forEach(e=>e.disabled=false);shot.value='';if(worker)worker.terminate();}
  };
  $('resetChecks').onclick=()=>{clearRules();txt.value='';shot.value='';$('actualFile').value='';$('readState').textContent='';};
  // Keep the original untouched and make the chosen framing visible before saving.
  function offerCopy(file,token,type,w,h,min,max){
    const output=document.createElement('div');
    res.append(output);
    async function previewCopy(){
      if(revision!==token)return;
      output.textContent='Preparing your preview…';
      let image;
      try{
        image=await createImageBitmap(file);
        if(revision!==token)return;
        const width=w||Math.max(1,Math.round(image.width*(h||image.height)/image.height));
        const height=h||Math.max(1,Math.round(image.height*(w||image.width)/image.width));
        if(width>6000||height>6000||width*height>12000000){
          output.textContent='This preview supports up to 6,000 px per side and 12 megapixels.';return;
        }
        const kind=fmt.value==='PNG'?'PNG':fmt.value==='JPG'?'JPG':type;
        const canvas=document.createElement('canvas');
        canvas.width=width;canvas.height=height;
        const ctx=canvas.getContext('2d');
        if(!ctx)throw Error();
        const scale=Math.min(width/image.width,height/image.height);
        const dw=image.width*scale,dh=image.height*scale;
        const margins=width-dw>0.5||height-dh>0.5;
        if(margins||kind==='JPG'){ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);}
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(image,(width-dw)/2,(height-dh)/2,dw,dh);
        image.close();image=null;
        const mime=kind==='PNG'?'image/png':'image/jpeg';
        const blob=kind==='PNG'?await V.toBlob(canvas,mime):
          (await V.encode(canvas,{type:mime,fixedSize:true,minBytes:min*1024,maxBytes:max*1000})).blob;
        if(revision!==token)return;
        const decoded=await dims(blob);
        if(!decoded||decoded[0]!==width||decoded[1]!==height||blob.type!==mime)throw Error();
        if(revision!==token)return;
        output.textContent=kind+' · '+width+' × '+height+' px · '+(blob.size/1000).toFixed(2)+' KB. ';
        if((max&&blob.size>max*1000)||blob.size<min*1024){
          output.append(blob.size<min*1024?'Still below the minimum. Try a more detailed original.':'Still too large at these dimensions. Check whether the portal allows a different format or size.');return;
        }
        const resultTitle=document.createElement('strong');
        resultTitle.textContent='✓ '+output.textContent;
        output.replaceChildren(resultTitle,document.createElement('br'));
        const preview=document.createElement('img');
        preview.alt='Preview of the exported file';
        preview.style.cssText='display:block;max-width:100%;max-height:260px;margin:12px auto';
        const url=URL.createObjectURL(blob);
        preview.onload=preview.onerror=()=>URL.revokeObjectURL(url);
        preview.src=url;
        const save=document.createElement('button');
        save.type='button';save.className='btn pri';save.style.whiteSpace='normal';
        save.textContent='Download corrected '+kind;
        save.onclick=()=>{V.save('checked-copy.'+kind.toLowerCase(),blob);milestone('upload-copy-download-request');
          if(output.querySelector('[data-share-fix]'))return;
          const link='https://visaphotobooth.com/application-pack/?utm_source=tool_share&utm_medium=referral&utm_campaign=fix_rejection#upload-check';
          const share=document.createElement('div'),copy=document.createElement('button'),status=document.createElement('small');
          share.dataset.shareFix='';share.style.marginTop='12px';
          copy.type='button';copy.className='btn';copy.textContent='Copy tool link';
          status.setAttribute('role','status');status.style.display='block';
          status.textContent='Only the public tool link is copied. Your file stays private.';
          copy.onclick=async()=>{
            try{await navigator.clipboard.writeText(link);status.textContent='Link copied. Share it with someone who needs it.';milestone('fix-link-copied');}
            catch{
              const field=document.createElement('input');field.readOnly=true;field.value=link;field.style.width='100%';
              field.setAttribute('aria-label','Public tool link');status.replaceChildren('Select and copy this link.',field);field.focus();field.select();
            }
          };
          share.append(copy,status);output.append(share);
        };
        output.append('Matches your limits. '+(margins?'Check that white margins are allowed. ':'')+
          (scale>1?'Enlarging can reduce sharpness. ':'')+'Review the preview before using it.',preview,save);
      }catch(e){output.textContent='Unable to make a copy. Try a smaller source image.';}
      finally{if(image)image.close();}
    }
    return previewCopy();
  }
  $('actualFile').addEventListener('change',()=>{if($('actualFile').files.length)$('runChecks').click();});
  $('runChecks').onclick=async()=>{
    invalidate();const token=revision;
    const [w,h,min,max]=limits.map(e=>Number(e.value)), file=$('actualFile').files[0];
    if(limits.some(e=>!e.validity.valid)||(max&&min*1024>max*1000)){res.textContent='Check the limits. Use positive whole numbers and leave room between the minimum and maximum.';return;}
    if(!file||file.size>20*1024*1024){res.textContent='Choose a photo or signature up to 20 MB.';return;}
    if(!fmt.value&&!w&&!h&&!min&&!max){res.textContent='Enter at least one requirement.';return;}
    try{
      milestone('upload-check-start');
      const bytes=new Uint8Array(await file.slice(0,8).arrayBuffer());
      const type=bytes[0]===255&&bytes[1]===216?'JPG':bytes.join(',')==='137,80,78,71,13,10,26,10'?'PNG':'';
      const size=await dims(file);if(token!==revision)return;
      if(!type||!size)throw Error();
      if(size[0]*size[1]>24000000){res.textContent='Choose an original under 24 megapixels.';return;}
      const issues=[];
      if(fmt.value&&!fmt.value.includes(type))issues.push('Convert to '+fmt.value+'.');
      if(!((type==='JPG'?/\.jpe?g$/i:/\.png$/i).test(file.name)))issues.push('Filename extension does not match the image format.');
      if(w&&w!==size[0])issues.push('Set width to '+w+' px.');
      if(h&&h!==size[1])issues.push('Set height to '+h+' px.');
      if(min&&file.size<min*1024)issues.push('Below '+min+' KB. Export at higher quality.');
      if(max&&file.size>max*1000)issues.push('Above '+max+' KB. Compress the file.');
      res.textContent=type+' · '+size.join(' × ')+' px · '+(file.size/1000).toFixed(2)+' KB. '+(issues.length?issues.join(' '):'Your original meets the limits you entered.');
      if(issues.length){
        const info=document.createElement('details'),summary=document.createElement('summary');
        summary.textContent='Original file · '+issues.length+(issues.length===1?' issue':' issues');
        info.append(summary,res.textContent);res.replaceChildren(info);
      }
      milestone('upload-check-finished');
      if(issues.length){
        await offerCopy(file,token,type,w,h,min,max);
      }else res.append(' Keep your original file.');
      if(token===revision)res.scrollIntoView({block:'start'});
    }catch(e){if(token===revision)res.textContent='Cannot decode this file as a JPG or PNG. Export a fresh image.';}
  };
}
addUploadCheck();

renderPicker();
const want=new URLSearchParams(location.search).get('p')||ST.cur;
if(want&&byId(want))choose(want,false);else $('pk-pick').classList.remove('hide');
window.addEventListener('pageshow',e=>{if(e.persisted&&ST.cur&&byId(ST.cur))render(byId(ST.cur));});
})();

/* US passport renewal kit: online vs. by mail (DS-82) vs. in person (DS-11), fee total, mailing address and checklist.
   Rules and amounts from travel.state.gov (renew by mail page updated 1 Oct 2026, online renewal page 30 Sep 2026,
   fees page 19 Mar 2026, processing times 5 Oct 2026) – re-check monthly (CHECKED below). Nothing is sent anywhere. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const CHECKED='15 December 2026';
const FEE={book:130,card:30,both:160,expedite:60,delivery:26.87};
const IRVING=['CA','FL','IL','MN','NY','TX'];
const ADDR={irving:'National Passport Processing Center\nPost Office Box 640155\nIrving, TX 75064-0155',
  phila:'National Passport Processing Center\nPost Office Box 90155\nPhiladelphia, PA 19190-0155',
  exp:'National Passport Processing Center\nPost Office Box 90955\nPhiladelphia, PA 19190-0955'};
const STATES='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI'.split(' ');
const S=V.settings.get('renew',{});
const pad=n=>String(n).padStart(2,'0');
const parse=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null;};
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const addY=(d,n)=>{const y=d.getFullYear()+n;return new Date(y,d.getMonth(),Math.min(d.getDate(),dim(y,d.getMonth())));};
const today=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate());};
const nice=d=>d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('rstate').innerHTML='<option value="">Choose…</option>'+STATES.map(s=>`<option>${s}</option>`).join('')+'<option value="abroad">I live outside the US</option>';
const F=['rdob','riss','rexp','rhave','rdmg','rname','rhas','rwant','rstate','rtrip','rspeed'];
F.forEach(id=>{if(S[id]!=null&&$(id))$(id).value=S[id];$(id).addEventListener('change',go);$(id).addEventListener('input',go);});
$('rdelc').checked=S.rdel==='yes';$('rdelc').addEventListener('change',go);
let used=false;
function go(){
  F.forEach(id=>S[id]=$(id).value);S.rdel=$('rdelc').checked?'yes':'no';V.settings.set('renew',S);
  const out=$('rout'),dob=parse(S.rdob),iss=parse(S.riss),exp=parse(S.rexp),t=today();
  if(!dob||!iss||!exp){out.innerHTML='<p class="note">Fill in the three dates from your passport to see how you can renew.</p>';return;}
  if(iss>=exp||dob>=iss){out.innerHTML='<p class="note bad">Check the dates: birth, then issue, then expiry.</p>';return;}
  const ageAtIssue=(iss-dob)/(365.25*864e5),age=(t-dob)/(365.25*864e5),tenYear=ageAtIssue>=16&&(exp-iss)/(365.25*864e5)>=9.5;
  const within15=addY(iss,15)>=t,have=S.rhave==='yes',undamaged=S.rdmg==='no',name=S.rname;
  // ---- by mail (DS-82) ----
  const mailNo=[];
  if(!have)mailNo.push('you must send your most recent passport with the form');
  if(!undamaged)mailNo.push('a damaged passport, or one reported lost or stolen, cannot be renewed');
  if(!within15)mailNo.push(`it was issued more than 15 years ago (on ${nice(iss)})`);
  if(!tenYear)mailNo.push('it was issued before you turned 16 (a 5-year passport)');
  if(name==='nodoc')mailNo.push('your name changed and you have no certified document showing the change');
  const mailOK=!mailNo.length;
  // ---- online ----
  const onNo=[];
  const expSoon=exp<=addY(t,1),expRecent=exp>=addY(t,-5);
  if(!mailOK)onNo.push('you cannot renew by mail either');
  if(!tenYear)onNo.push('the passport was not valid for 10 years');
  if(!(expSoon&&expRecent))onNo.push(exp>addY(t,1)?`it does not expire within the next year (expires ${nice(exp)})`:`it expired more than 5 years ago`);
  if(age<25)onNo.push('you must be 25 or older');
  if(name!=='same')onNo.push('you cannot change your name online');
  if(S.rstate==='abroad'||!S.rstate)onNo.push(S.rstate==='abroad'?'you must be in a US state or territory when you apply':'choose where you live');
  if(S.rtrip==='soon')onNo.push('online renewal is for trips at least 6 weeks away (no expedite)');
  const combo=S.rhas+'>'+S.rwant;
  if(['card>book','book>card'].includes(combo)||['card>both'].includes(combo))onNo.push('switching between a book and a card must be done by mail');
  const onlineOK=mailOK&&!onNo.length;
  // ---- route ----
  let route,html='';
  if(onlineOK&&S.rspeed!=='expedite')route='online';else if(mailOK)route='mail';else route='person';
  const want=S.rwant||'book',appFee=FEE[want];
  if(route==='online'){
    const del=S.rdel==='yes'&&want!=='card'?FEE.delivery:0,tot=appFee+del;
    html=`<div class="rroute good"><p class="rbig">✅ You can renew online</p><p>Apply only at <a href="https://opr.travel.state.gov/" rel="noopener">opr.travel.state.gov</a> – the State Department warns that other sites offering online renewal may be fraudulent. Your old passport is cancelled once you apply, so don't travel on it.</p></div>`+
      fees([[`Application fee (${label(want)})`,appFee]].concat(del?[['1–3 day delivery after issue',FEE.delivery]]:[]),tot,'Pay by credit or debit card in the application.')+
      list([`<b>Digital photo</b>: JPG, PNG, HEIC or HEIF, 54 KB to 10 MB, taken by someone else, unedited. <a href="./?doc=usr" data-go="usr">Make it free here</a> (saved above 54 KB).`,
        'Your passport in front of you (number, issue and expiry dates).',
        'Routine processing is 4–6 weeks; online renewals cannot be expedited.']);
  }else if(route==='mail'){
    const exp=S.rspeed==='expedite',del=S.rdel==='yes'&&want!=='card'?FEE.delivery:0,tot=appFee+(exp?FEE.expedite:0)+del;
    const st=S.rstate,addr=exp?ADDR.exp:IRVING.includes(st)?ADDR.irving:ADDR.phila;
    const why=onlineOK?'You chose expedited service, which is by mail only.':`Online is not open to you: ${onNo.filter(x=>x!=='you cannot renew by mail either').join('; ')}.`;
    html=`<div class="rroute good"><p class="rbig">✅ Renew by mail with Form DS-82</p><p class="note">${esc(why)}</p></div>`+
      fees([[`Application fee (${label(want)})`,appFee]].concat(exp?[['Expedited service',FEE.expedite]]:[],del?[['1–3 day delivery after issue',FEE.delivery]]:[]),tot,
        'One check or money order payable to <b>"U.S. Department of State"</b>, with your full name and date of birth written on it. Post offices should not charge the $35 acceptance fee for a DS-82.')+
      `<h3 class="sub">Mail it to</h3><pre class="raddr">${exp?'Write "EXPEDITE" on the outside of the envelope.\n\n':''}${esc(addr)}</pre>`+
      (st?'':'<p class="note bad">Choose your state above – routine renewals from CA, FL, IL, MN, NY and TX go to a different address.</p>')+
      list(['<b>Form DS-82</b>, filled in with the State Department\'s <a href="https://pptform.state.gov/" rel="noopener">Form Filler</a>, printed single-sided, signed and dated.',
        `<b>Your most recent passport</b> (${S.rhas==='both'?'book and card':S.rhas==='card'?'card':'book'}).`,
        '<b>One 2×2 inch photo</b>, attached with four staples. <a href="./?doc=us" data-go="us">Make it free</a>, then print it on the <a href="passport-photo-print-sheet/">4×6 print sheet</a> at any pharmacy kiosk.',
        name==='doc'?'<b>A certified name change document</b> (marriage certificate, divorce decree or court order).':null,
        '<b>The check or money order</b> above.',
        'Tip: a trackable mail service shows when it arrives. Your old passport and documents come back separately, up to 4 weeks after the new passport.',
        exp?'Expedited: 2–3 weeks to process, plus mailing time.':'Routine: 4–6 weeks to process, plus up to 2 weeks for your application to arrive and up to 2 weeks for the passport to reach you.'].filter(Boolean));
  }else{
    html=`<div class="rroute bad"><p class="rbig">⚠️ You need to apply in person with Form DS-11</p><p>You can't renew because ${esc(mailNo.join('; '))}. Apply at a passport acceptance facility (many post offices and county clerks) – see <a href="https://travel.state.gov/content/travel/en/passports/need-passport/apply-in-person.html" rel="noopener">Apply in person</a> for what to bring. In-person applications also pay a $35 acceptance fee.</p></div>`+
      list(['<b>One 2×2 inch photo</b>. <a href="./?doc=us" data-go="us">Make it free</a> and print it on a <a href="passport-photo-print-sheet/">4×6 sheet</a>.','Proof of citizenship and a photo ID – full list on travel.state.gov.']);
  }
  html+=`<p class="note">Next: <a href="passport-expiry-reminder/">add your new passport to the expiry reminder</a> so you get a calendar alert next time. Rules and fees checked on ${CHECKED} on <a href="https://travel.state.gov/content/travel/en/passports/have-passport/renew.html" rel="noopener">travel.state.gov</a>. This is a free guide, not a government site.</p>`+
    `<div class="acts noprint"><button type="button" class="btn sec" id="rprint">🖨️ Print my checklist</button></div>`;
  out.innerHTML=html;
  $('rprint').onclick=()=>{V.track('renew-print-'+route);window.print();};
  out.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',()=>V.track('renew-photo-'+a.dataset.go)));
  if(!used){used=true;V.done('renew');}
  V.track('renew-route-'+route);
}
const label=w=>w==='both'?'book and card':w==='card'?'card':'book';
function fees(rows,tot,how){
  return `<h3 class="sub">What it costs</h3><table class="rfee">${rows.map(([a,b])=>`<tr><td>${a}</td><td>${usd(b)}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${usd(tot)}</td></tr></table><p class="note">${how}</p>`;
}
function list(items){return `<h3 class="sub">Your checklist</h3><ul class="rchk">${items.map(i=>`<li><label><input type="checkbox"> <span>${i}</span></label></li>`).join('')}</ul>`;}
go();
})();

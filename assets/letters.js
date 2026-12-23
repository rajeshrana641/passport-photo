/* Visa letters: cover letter, day-by-day itinerary, employer leave letter (NOC) and sponsorship letter.
   Everything is written in this browser from the form; nothing is sent anywhere.
   pdf-lib (vendor/pdf-lib.min.js) loads only when a PDF is made. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const P=window.TOOL_PRESET||{};
const SCHENGEN=['Austria','Belgium','Bulgaria','Croatia','Czechia','Denmark','Estonia','Finland','France','Germany','Greece','Hungary','Iceland','Italy','Latvia','Liechtenstein','Lithuania','Luxembourg','Malta','Netherlands','Norway','Poland','Portugal','Romania','Slovakia','Slovenia','Spain','Sweden','Switzerland'];
const ALIAS={'czech republic':'Czechia','holland':'Netherlands','the netherlands':'Netherlands'};
const DOCS={cover:'Cover letter',itin:'Travel itinerary',leave:'Leave letter / NOC',sponsor:'Sponsorship letter'};
// Countries with an official form for a host or sponsor who lives there (sources on /sponsorship-letter-for-visa/, checked 23 Dec 2026)
const HOST_FORM={
  France:'If you stay in their home, they get an <i>attestation d\'accueil</i> from their town hall before you apply.',
  Germany:'If they pay for your trip, they sign a <i>Verpflichtungserklärung</i> at their local foreigners\' office.',
  Netherlands:'If they pay or you stay with them, they complete the Dutch <i>proof of sponsorship and/or private accommodation</i> form.',
  Belgium:'If they pay, they can sign a formal obligation (<i>annex 3bis</i>), legalised by their municipality.',
  Spain:'If you stay in their home, they may need a <i>carta de invitación</i> from the National Police.',
  Switzerland:'If a declaration of sponsorship is needed, the Swiss embassy gives you the form.'};
const KEY='letters';
let type=P.doc||'cover',pdflib=null,lastText='',lastRows=null;

// ---------- form state (remembered on this device only) ----------
const FIELDS=['name','pass','nat','pexp','addr','phone','email','home','dest','purpose','why','with','host','job','org','title','since','fund','sname','srel','sphone','semail','saddr','sid','socc','spay','cname','caddr','sign','sdesig','salary','ties','letterhead'];
function stays(){
  return [...document.querySelectorAll('#stays .stay')].map(r=>({
    city:r.querySelector('.s-city').value.trim(),country:normCountry(r.querySelector('.s-country').value.trim()),
    from:r.querySelector('.s-from').value,to:r.querySelector('.s-to').value,
    acc:r.querySelector('.s-acc').value.trim(),by:r.querySelector('.s-by').value,
    see:r.querySelector('.s-see').value.trim()}));
}
function normCountry(c){const k=c.toLowerCase();if(ALIAS[k])return ALIAS[k];const m=SCHENGEN.find(s=>s.toLowerCase()===k);return m||c;}
function read(){
  const d={};
  FIELDS.forEach(f=>{const el=$('l-'+f);if(el)d[f]=el.type==='checkbox'?el.checked:el.value.trim();});
  d.stays=stays();return d;
}
function save(){V.settings.set(KEY,read());}
function load(){
  const d=V.settings.get(KEY,{});
  FIELDS.forEach(f=>{const el=$('l-'+f);if(el&&d[f]!==undefined){if(el.type==='checkbox')el.checked=!!d[f];else el.value=d[f];}});
  const s=Array.isArray(d.stays)&&d.stays.length?d.stays:[{},{}];
  s.forEach(addStay);
}

// ---------- stays editor ----------
const BY=['Flight','Train','Bus','Car','Ferry'];
function addStay(v){
  v=v||{};
  const li=document.createElement('li');li.className='stay';
  const n=document.querySelectorAll('#stays .stay').length+1;
  li.innerHTML=`<p class="sh"><span>Stop <span class="sn">${n}</span></span> <button type="button" class="rm" aria-label="Remove this stop">Remove</button></p>
  <div class="row"><div><label>City<input type="text" class="s-city" autocomplete="off" placeholder="Paris"></label></div>
  <div><label>Country<input type="text" class="s-country" list="l-countries" autocomplete="off" placeholder="France"></label></div></div>
  <div class="row"><div><label>Arrive<input type="date" class="s-from"></label></div><div><label>Leave<input type="date" class="s-to"></label></div></div>
  <div class="row"><div><label>Stay at (hotel or host)<input type="text" class="s-acc" placeholder="Hotel name, address"></label></div>
  <div><label>Getting there by<select class="s-by">${BY.map(b=>`<option>${b}</option>`).join('')}</select></label></div></div>
  <label>Places you plan to see <span class="opt">(optional, comma separated)</span><input type="text" class="s-see" placeholder="Eiffel Tower, Louvre, Seine cruise"></label>`;
  li.querySelector('.s-city').value=v.city||'';li.querySelector('.s-country').value=v.country||'';
  li.querySelector('.s-from').value=v.from||'';li.querySelector('.s-to').value=v.to||'';
  li.querySelector('.s-acc').value=v.acc||'';li.querySelector('.s-by').value=v.by||(n===1?'Flight':'Train');
  li.querySelector('.s-see').value=v.see||'';
  li.querySelector('.rm').onclick=()=>{if(document.querySelectorAll('#stays .stay').length>1){li.remove();renum();changed();}};
  // the next stop starts the day this one ends
  li.querySelector('.s-to').addEventListener('change',()=>{const nx=li.nextElementSibling;if(nx){const f=nx.querySelector('.s-from');if(!f.value)f.value=li.querySelector('.s-to').value;}});
  $('stays').appendChild(li);
}
function renum(){document.querySelectorAll('#stays .sn').forEach((s,i)=>s.textContent=i+1);}

// ---------- dates ----------
const D=s=>{if(!s)return null;const [y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d));};
const ISO=d=>d.toISOString().slice(0,10);
const fmt=d=>d?d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'';
const fmtS=d=>d?d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'';
const addDays=(d,n)=>new Date(d.getTime()+n*864e5);
const nights=(a,b)=>Math.round((b-a)/864e5);
const today=()=>{const t=new Date();return new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()));};

// ---------- trip summary ----------
function trip(d){
  const s=d.stays.filter(x=>x.city||x.country);
  const ok=s.filter(x=>D(x.from)&&D(x.to)&&D(x.to)>=D(x.from));
  const start=ok.length?D(ok[0].from):null,end=ok.length?D(ok[ok.length-1].to):null;
  const days=start&&end?nights(start,end)+1:0;
  const countries=[...new Set(s.map(x=>x.country).filter(Boolean))];
  const allSch=countries.length>0&&countries.every(c=>SCHENGEN.includes(c));
  // main destination: most nights; on a tie, the first country visited
  const per={};ok.forEach(x=>{per[x.country]=(per[x.country]||0)+nights(D(x.from),D(x.to));});
  let main='',best=-1;countries.forEach(c=>{if((per[c]||0)>best){best=per[c]||0;main=c;}});
  const tie=countries.filter(c=>(per[c]||0)===best).length>1;
  const area=d.dest==='uk'?'the United Kingdom':d.dest==='us'?'the United States':d.dest==='ca'?'Canada':allSch?'the Schengen area':(countries.length===1?countries[0]:'these countries');
  return {s,ok,start,end,days,countries,allSch,main:d.dest==='uk'?'the United Kingdom':d.dest==='us'?'the United States':d.dest==='ca'?'Canada':main,per,tie,area};
}
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function visaName(d,t){
  const kind={tourism:'tourist',family:'visit (family and friends)',business:'business'}[d.purpose]||'visitor';
  if(d.dest==='uk')return 'UK Standard Visitor visa';
  if(d.dest==='us')return 'US B1/B2 visitor visa';
  if(d.dest==='ca')return 'Canadian visitor visa';
  return (t.allSch?'Schengen ':'')+kind+' visa';
}
function embassy(t){return t.main?(/^the /.test(t.main)?'Embassy / High Commission':'Embassy / Consulate of '+t.main):'Embassy / Consulate';}

// ---------- checks shown beside the form ----------
function checks(d,t){
  const out=[];const add=(ok,txt)=>out.push(`<li class="${ok?'ok':ok===null?'info':'bad'}">${txt}</li>`);
  if(!t.ok.length){add(null,'Add your stops with dates to see the checks.');return out.join('');}
  if(t.s.some(x=>!(D(x.from)&&D(x.to)))) add(false,'Some stops are missing dates.');
  if(t.ok.some(x=>D(x.to)<D(x.from))) add(false,'A stop leaves before it arrives.');
  for(let i=1;i<t.ok.length;i++)if(D(t.ok[i].from)<D(t.ok[i-1].to))add(false,`Stop ${i+1} starts before stop ${i} ends.`);
  for(let i=1;i<t.ok.length;i++){const a=D(t.ok[i-1].to),b=D(t.ok[i].from);if(b>a)add(false,`No stop covers ${nights(a,b)===1?'the night of '+fmt(a):fmt(a)+' to '+fmt(b)+' ('+nights(a,b)+' nights)'} – add where you will be.`);}
  if(type==='itin'){const no=t.ok.filter(x=>!x.acc&&D(x.to)>D(x.from));if(no.length)add(null,`Add where you stay in ${esc(list([...new Set(no.map(x=>x.city||x.country))]))}. The itinerary should show a place for every night.`);}
  if(t.allSch&&d.dest==='sch'){
    add(null,`<b>Apply at: ${esc(t.main)}</b> – ${t.countries.length>1?(t.tie?'equal longest stays, so the first country you visit':'your longest stay')+` (${t.per[t.main]||0} nights)`:'your only Schengen country'}.`);
    add(t.days<=90,`${t.days} days in the Schengen area${t.days>90?' – a short-stay visa allows at most 90 days in any 180.':' (limit: 90 days in any 180).'}`);
    const lead=nights(today(),t.start);
    if(lead>183)add(false,`You can apply at most 6 months before the trip – earliest about ${fmt(addDays(t.start,-182))}.`);
    else if(lead<15)add(false,'Apply at least 15 days before you travel – your trip starts sooner than that.');
    else add(true,`Your trip starts in ${lead} days – inside the 15 days to 6 months window for applying.`);
    if(d.pexp){const need=addDays(t.end,91);add(D(d.pexp)>=need,`Passport valid until ${fmt(D(d.pexp))}${D(d.pexp)>=need?' – at least 3 months after you return.':` – it must be valid until at least ${fmt(need)} (3 months after you leave).`}`);}
    const form=type==='sponsor'||d.purpose==='family'?t.countries.filter(c=>HOST_FORM[c]):[];
    form.forEach(c=>add(null,`<b>Host in ${esc(c)}?</b> ${HOST_FORM[c]}`));
  }else if(d.dest==='sch'&&t.countries.length&&!t.allSch){
    const non=t.countries.filter(c=>!SCHENGEN.includes(c));
    add(null,`Not in the Schengen area: ${esc(non.join(', '))}. Check the spelling, or choose another destination above.`);
  }
  return out.join('');
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

// ---------- letter text ----------
// "Sponsor is my…" is typed in the applicant's words ("father", "my father", "Father")
function relation(d){return (d.srel||'').replace(/^(?:my|the|an?)\s+/i,'').replace(/[.,]+$/,'').replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase()).trim();}
// the same relationship in the sponsor's words: "the father of", "a friend of"
function relationOf(d){
  const r=relation(d);if(!r)return 'the [relationship, e.g. father]';
  const many={parents:'parent',friends:'friend',relatives:'relative'}[r.toLowerCase()]||r;
  if(/(friend|cousin|colleague|relative|neighbou?r|parent|uncle|aunt)$/i.test(many))return (/^[aeiou]/i.test(many)?'an ':'a ')+many;
  return 'the '+many;
}
const job=d=>d.job||'employed';
function enclosed(d,t){
  const e=[];
  e.push(d.dest==='us'?'DS-160 confirmation page':d.dest==='uk'?'Online application (printed)':'Visa application form, signed');
  e.push('Passport and copies of previous visas','Photograph');
  if(d.dest==='sch'||t.allSch)e.push('Travel medical insurance');
  e.push('Flight reservation','Hotel bookings'+(d.purpose==='family'?' / host invitation letter':''),'Day-by-day travel itinerary');
  const j=job(d);
  if(j==='employed')e.push('Leave approval letter from my employer','Salary slips for the last 3 months');
  if(j==='self')e.push('Business registration documents');
  if(j==='student')e.push('No objection certificate from my school / university');
  if(j==='retired')e.push('Pension statements');
  e.push('Bank statements for the last 3 months','Income tax returns');
  if(d.fund==='sponsor')e.push('Sponsorship letter, sponsor\'s bank statements and passport/ID copy');
  return e;
}
function header(lines){return lines.filter(Boolean).join('\n');}
function cover(d,t){
  const N=d.name||'[Your full name]',v=visaName(d,t);
  const from=fmt(t.start)||'[start date]',to=fmt(t.end)||'[end date]';
  const p=[];
  p.push(header([N,d.addr,[d.phone,d.email].filter(Boolean).join(' · ')]));
  p.push(fmt(today()));
  p.push(header(['To','The Visa Officer',embassy(t)]));
  p.push(`Subject: Application for a ${v}, ${from} to ${to}`);
  p.push('Dear Sir or Madam,');
  p.push(`I, ${N}${d.nat?', a citizen of '+d.nat:''}${d.pass?', holding passport number '+d.pass:''}, am applying for a ${v} to visit ${list(t.countries)||'[countries]'} from ${from} to ${to} (${t.days||'[number of]'} days).${d.with?' I will be travelling with '+d.with+'.':' I will be travelling alone.'}`);
  const why={tourism:'The purpose of my trip is tourism',family:'The purpose of my trip is to visit '+(d.host||'my family / friends'),business:'The purpose of my trip is business'}[d.purpose]||'The purpose of my trip is tourism';
  p.push(why+(d.why?': '+d.why.replace(/\.$/,'')+'.':'.')+(t.ok.length?' My plan is: '+t.ok.map(x=>`${x.city}${x.country?', '+x.country:''} from ${fmt(D(x.from))} to ${fmt(D(x.to))} (${nights(D(x.from),D(x.to))} nights${x.acc?', staying at '+x.acc:''})`).join('; ')+'. A day-by-day itinerary is enclosed.':''));
  if(d.dest==='sch'&&t.allSch&&t.countries.length>1)p.push(`I am submitting my application to the ${embassy(t).replace('Embassy / Consulate','Embassy')} because ${t.main} is ${t.tie?'the first country I will visit, and my stays are of equal length':'where I will spend the longest time'} (${t.per[t.main]} nights).`);
  const j=job(d),org=d.org||'[organisation]';
  const since=d.since?` since ${d.since}`:'';
  const ret=t.end?fmt(addDays(t.end,1)):'[date]';
  if(j==='employed')p.push(`${d.since?'I have worked':'I work'} as ${d.title||'[job title]'} at ${org}${since}. My employer has approved my leave from ${from} to ${to}, and I will return to work on ${ret}. My leave letter and salary slips are enclosed.`);
  if(j==='self')p.push(`${d.since?'I have run':'I run'} my own business, ${org}${since}${d.title?', as '+d.title:''}. I have arranged for the business to run while I am away, and I will be back at work on ${ret}.`);
  if(j==='student')p.push(`I am a student at ${org}${d.title?' ('+d.title+')':''}. The trip falls during my vacation, and a no objection certificate from my institution is enclosed.`);
  if(j==='retired')p.push(`I am retired${d.org?' from '+d.org:''} and live on my pension and savings.`);
  if(j==='home')p.push('I look after our home and family.');
  if(d.fund==='sponsor')p.push(`My ${relation(d)||'[relationship]'}, ${d.sname||'[sponsor name]'}, will pay for ${d.spay||'all costs of the trip'}. Their sponsorship letter, bank statements and passport/ID copy are enclosed.`);
  else p.push('I will pay for the trip myself, including flights, accommodation, insurance and daily expenses. My bank statements for the last 3 months are enclosed.');
  p.push(`I will return to ${d.home||'my home country'} on ${to}.${d.ties?' '+d.ties.replace(/\.$/,'')+'.':''} I will respect the conditions of the visa and leave ${t.area} before it expires.`);
  p.push('Enclosed documents:\n'+enclosed(d,t).map(x=>'- '+x).join('\n'));
  p.push(`Thank you for considering my application. If you need any further information, please contact me${d.phone?' on '+d.phone:''}${d.email?(d.phone?' or':'')+' at '+d.email:''}.`);
  p.push('Yours faithfully,\n\n\n'+N);
  return p.join('\n\n');
}
function leave(d,t){
  const N=d.name||'[Employee name]',C=d.cname||d.org||'[Company name]';
  const from=fmt(t.start)||'[start date]',to=fmt(t.end)||'[end date]',ret=t.end?fmt(addDays(t.end,1)):'[date]';
  const why={tourism:'a holiday',family:'a family visit',business:'a business trip'}[d.purpose]||'a holiday';
  const p=[];
  if(d.letterhead)p.push('\n\n\n');
  p.push(fmt(today()));
  p.push(header(['To','The Visa Officer',embassy(t)]));
  p.push(`Subject: Leave approval and no objection certificate for ${N}${d.pass?', passport number '+d.pass:''}`);
  p.push('Dear Sir or Madam,');
  p.push(`This is to certify that ${N}${d.pass?', holding passport number '+d.pass+',':''} ${d.since?'has been':'is'} employed with ${C} as ${d.title||'[designation]'}${d.since?' since '+d.since:''}.${d.salary?' Their current salary is '+d.salary+'.':''}`);
  p.push(`${C} has approved ${N}'s leave from ${from} to ${to} for ${why} to ${list(t.countries)||'[countries]'}. ${N} will resume duties on ${ret}.`);
  p.push(`We have no objection to this trip, and ${N} will continue in employment with ${C} after returning.`);
  p.push('For any verification, please contact the undersigned.');
  p.push(`Yours faithfully,\nFor ${C}\n\n\n${d.sign||'[Name of signatory]'}\n${d.sdesig||'[Designation, e.g. HR Manager]'}${d.caddr?'\n'+d.caddr:''}\n(Signature and company stamp)`);
  return p.join('\n\n');
}
function sponsor(d,t){
  const S=d.sname||'[Sponsor name]',N=d.name||'[Applicant name]';
  const from=fmt(t.start)||'[start date]',to=fmt(t.end)||'[end date]';
  const p=[];
  p.push(header([S,d.saddr,[d.sphone,d.semail].filter(Boolean).join(' · ')]));
  p.push(fmt(today()));
  p.push(header(['To','The Visa Officer',embassy(t)]));
  p.push(`Subject: Sponsorship of ${N}${d.pass?', passport number '+d.pass:''}`);
  p.push('Dear Sir or Madam,');
  p.push(`I, ${S}${d.sid?', passport / ID number '+d.sid:''}${d.saddr?', residing at '+d.saddr.replace(/\n/g,', '):''}${d.socc?' (occupation: '+d.socc+')':''}, am ${relationOf(d)} of ${N}. I confirm that I will sponsor ${N}'s trip to ${list(t.countries)||'[countries]'} from ${from} to ${to}.`);
  p.push(`I will pay for ${d.spay||'all costs of the trip: flights, accommodation, travel insurance and daily expenses'}.`);
  p.push('To show that I can support this trip, I enclose my bank statements for the last 3 months, my latest income tax return, a copy of my passport / ID and proof of our relationship.');
  p.push(`${N} will return to ${d.home||'their home country'} at the end of the trip, on ${to}.`);
  p.push(`Please contact me${d.sphone?' on '+d.sphone:''}${d.semail?(d.sphone?' or':'')+' at '+d.semail:''} if you need any further information.`);
  p.push(`Yours faithfully,\n\n\n${S}`);
  return p.join('\n\n');
}
function itinRows(d,t){
  const rows=[];
  t.ok.forEach((x,i)=>{
    const a=D(x.from),b=D(x.to),n=nights(a,b),see=x.see?x.see.split(',').map(s=>s.trim()).filter(Boolean):[];
    const place=x.city+(x.country?', '+x.country:'');
    let k=0;
    for(let j=0;j<n||(j===0&&n===0);j++){
      const day=addDays(a,j);
      let plan;
      if(j===0)plan=(i===0?`Arrive in ${x.city||place} by ${x.by.toLowerCase()}${d.home?' from '+d.home:''}`:`Travel from ${t.ok[i-1].city} to ${x.city} by ${x.by.toLowerCase()}`)+(x.acc?'; check in':'')+(n<=1&&see.length?'; visit '+see.join(', '):'');
      else plan=see[k]?'Visit '+see.slice(k,k+(Math.ceil((see.length-k)/Math.max(1,n-j)))).join(', '):`Explore ${x.city}`;
      if(j>0&&see[k])k+=Math.ceil((see.length-k)/Math.max(1,n-j));
      rows.push({date:day,city:place,plan,stay:n?x.acc:''});
    }
  });
  if(t.ok.length){const l=t.ok[t.ok.length-1];rows.push({date:D(l.to),city:l.city+(l.country?', '+l.country:''),plan:`${D(l.to)>D(l.from)?'Check out; return':'Return'}${d.home?' to '+d.home:''}`,stay:''});}
  // join rows that fall on the same date (a stop without a night), so no visit is lost
  const out=[];rows.forEach(r=>{const p=out[out.length-1];if(p&&+p.date===+r.date){p.plan+='; '+r.plan.charAt(0).toLowerCase()+r.plan.slice(1);p.city=r.city;p.stay=r.stay||p.stay;}else out.push(r);});
  return out.map((r,i)=>Object.assign(r,{day:i+1}));
}

// ---------- render ----------
function render(){
  const d=read(),t=trip(d);
  $('chk').innerHTML=checks(d,t);
  document.querySelectorAll('[data-for]').forEach(el=>{el.hidden=!el.dataset.for.split(' ').includes(type);});
  document.querySelectorAll('[data-job]').forEach(el=>{el.hidden=!el.dataset.job.split(' ').includes(job(d));});
  $('l-sp').hidden=d.fund!=='sponsor'&&type!=='sponsor';
  $('l-hostw').hidden=d.purpose!=='family';
}
function make(){
  const d=read(),t=trip(d);save();
  $('outc').classList.remove('hide');
  $('outh').textContent=DOCS[type];
  if(type==='itin'){
    lastRows=itinRows(d,t);
    $('txt').hidden=true;$('itw').hidden=false;
    $('it').innerHTML='<thead><tr><th>Day</th><th>Date</th><th>Place</th><th>Plan</th><th>Stay</th></tr></thead><tbody>'+
      lastRows.map((r,i)=>`<tr><td>${r.day}</td><td>${fmtS(r.date)}</td><td>${esc(r.city)}</td><td><textarea rows="3" data-i="${i}" aria-label="Plan for day ${r.day}">${esc(r.plan)}</textarea></td><td>${esc(r.stay)}</td></tr>`).join('')+'</tbody>';
    $('it').querySelectorAll('textarea').forEach(inp=>inp.oninput=()=>{lastRows[+inp.dataset.i].plan=inp.value;});
    $('meta').textContent=lastRows.length?`${lastRows.length} days. Edit any plan above, then download.`:'Add your stops with dates first.';
  }else{
    lastText=(type==='cover'?cover:type==='leave'?leave:sponsor)(d,t);
    $('itw').hidden=true;$('txt').hidden=false;$('txt').value=lastText;
    const miss=(lastText.match(/\[[^\]]+\]/g)||[]).length;
    $('meta').textContent=(miss?`${miss} gaps in [brackets] still to fill – add them in the form or type here. `:'')+'You can edit the text before downloading.';
  }
  V.track('letters-'+type);
  $('outc').scrollIntoView({behavior:'smooth',block:'start'});
}

// ---------- PDF ----------
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
// Standard PDF fonts cover Latin-1 plus a few marks; anything else becomes '?'
const EXTRA='–—‘’“”•€…';
const PLAIN={'ł':'l','Ł':'L','đ':'d','Đ':'D','ı':'i','œ':'oe','Œ':'OE','−':'-','‑':'-'};
let lost=false; // true when a letter could not be printed in the PDF
const clean=s=>String(s).replace(/\t/g,'    ').replace(/₹\s*/g,'Rs ').normalize('NFC').replace(/[^\n\x20-\x7e\xa0-\xff]/g,c=>{
  if(EXTRA.includes(c))return c;if(PLAIN[c])return PLAIN[c];
  const b=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(/^[\x20-\x7e\xa0-\xff]+$/.test(b))return b;
  if(/[\u200b-\u200f\u2060\ufe0f]/.test(c))return '';
  if(/\s/.test(c))return ' ';
  lost=true;return '?';});
function wrap(text,font,size,width){
  const lines=[];
  text.split('\n').forEach(par=>{
    if(!par){lines.push('');return;}
    let cur='';
    par.split(/(\s+)/).forEach(w=>{
      const tryL=cur+w;
      if(font.widthOfTextAtSize(tryL,size)<=width||!cur.trim()){cur=tryL;}
      else{lines.push(cur.trimEnd());cur=w.trimStart();}
      while(font.widthOfTextAtSize(cur,size)>width){let k=cur.length;while(k>1&&font.widthOfTextAtSize(cur.slice(0,k),size)>width)k--;lines.push(cur.slice(0,k));cur=cur.slice(k);}
    });
    lines.push(cur.trimEnd());
  });
  return lines;
}
async function pdf(){
  if(!pdflib){await loadScript('vendor/pdf-lib.min.js');pdflib=window.PDFLib;}
  const {PDFDocument,StandardFonts,rgb}=pdflib;
  const doc=await PDFDocument.create();
  const d=read(),t=trip(d);
  doc.setTitle(DOCS[type]+(d.name?' – '+clean(d.name):''));doc.setProducer('VisaPhotoBooth – made on this device');doc.setCreator('VisaPhotoBooth');
  const W=595.28,H=841.89,M=62;
  let page=doc.addPage([W,H]),y=H-M;
  const newPage=()=>{page=doc.addPage([W,H]);y=H-M;};
  if(type==='itin'){
    const f=await doc.embedFont(StandardFonts.Helvetica),b=await doc.embedFont(StandardFonts.HelveticaBold);
    page.drawText('Travel itinerary',{x:M,y,size:20,font:b});y-=26;
    const info=[['Name',d.name],['Passport',d.pass],['Nationality',d.nat],['Travel dates',t.start?fmt(t.start)+' – '+fmt(t.end)+` (${t.days} days)`:''],
      ['Countries',list(t.countries)],['Purpose',{tourism:'Tourism',family:'Visiting family / friends',business:'Business'}[d.purpose]||'Tourism'],
      ['Travelling with',d.with]].filter(r=>r[1]);
    info.forEach(([k,v])=>{page.drawText(clean(k),{x:M,y,size:10,font:b});wrap(clean(v),f,10,W-2*M-100).forEach((l,i)=>{page.drawText(l,{x:M+100,y:y-i*13,size:10,font:f});});y-=13*Math.max(1,wrap(clean(v),f,10,W-2*M-100).length)+3;});
    y-=10;
    const cols=[{h:'Day',w:30},{h:'Date',w:92},{h:'Place',w:92},{h:'Plan',w:W-2*M-30-92-92-110},{h:'Stay',w:110}];
    const head=()=>{let x=M;page.drawRectangle({x:M,y:y-5,width:W-2*M,height:18,color:rgb(0.12,0.23,0.37)});cols.forEach(c=>{page.drawText(c.h,{x:x+4,y,size:9.5,font:b,color:rgb(1,1,1)});x+=c.w;});y-=20;};
    head();
    (lastRows||[]).forEach((r,ri)=>{
      const cells=[String(r.day),fmtS(r.date),r.city,r.plan,r.stay].map((v,i)=>wrap(clean(v||''),f,9,cols[i].w-8));
      const h=Math.max(...cells.map(c=>c.length))*11.5+6;
      if(y-h<M){newPage();head();}
      if(ri%2)page.drawRectangle({x:M,y:y-h+9,width:W-2*M,height:h,color:rgb(0.95,0.96,0.98)});
      let x=M;cells.forEach((c,i)=>{c.forEach((l,k)=>page.drawText(l,{x:x+4,y:y-k*11.5,size:9,font:f}));x+=cols[i].w;});
      y-=h;
    });
  }else{
    const f=await doc.embedFont(StandardFonts.TimesRoman),b=await doc.embedFont(StandardFonts.TimesRomanBold);
    const size=11.5,lh=15.5;
    $('txt').value.replace(/\r/g,'').split('\n').forEach(raw=>{
      const line=clean(raw),bold=/^Subject:/.test(line)||/^Enclosed documents:/.test(line),bullet=/^- /.test(line);
      const font=bold?b:f,ind=bullet?14:0;
      const ls=line?wrap(bullet?line.slice(2):line,font,size,W-2*M-ind):[''];
      ls.forEach((l,i)=>{
        if(y<M){newPage();}
        if(bullet&&i===0)page.drawText('•',{x:M+3,y,size,font:f});
        if(l)page.drawText(l,{x:M+ind,y,size,font});
        y-=lh;
      });
    });
  }
  return new Blob([await doc.save()],{type:'application/pdf'});
}
// Real Word file (.docx) – opens in Word, Google Docs, LibreOffice and Pages, for printing on a company letterhead
function docx(text){
  const x=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const run=(t,bold)=>`<w:r>${bold?'<w:rPr><w:b/></w:rPr>':''}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
  const body=text.replace(/\r/g,'').split('\n').map(l=>{
    const bold=/^Subject:/.test(l)||/^Enclosed documents:/.test(l),bullet=/^- /.test(l);
    const ppr=bullet?'<w:pPr><w:ind w:left="567" w:hanging="283"/></w:pPr>':'';
    return `<w:p>${ppr}${l?run(bullet?'\u2022\t'+l.slice(2):l,bold):''}</w:p>`;
  }).join('');
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="23"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>';
  const ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
  const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  const drels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  const b=t=>new Blob([t],{type:'text/xml'});
  return V.zip([{name:'[Content_Types].xml',blob:b(ct)},{name:'_rels/.rels',blob:b(rels)},{name:'word/document.xml',blob:b(doc)},{name:'word/_rels/document.xml.rels',blob:b(drels)},{name:'word/styles.xml',blob:b(styles)}])
    .then(z=>new Blob([z],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
}
function fileBase(){const n=($('l-name').value||'').trim().replace(/[^\w\- ]+/g,'').replace(/\s+/g,'-');return {cover:'visa-cover-letter',itin:'travel-itinerary',leave:'leave-letter-noc',sponsor:'sponsorship-letter'}[type]+(n?'-'+n:'');}
function plain(){
  if(type!=='itin')return $('txt').value;
  return (lastRows||[]).map(r=>`Day ${r.day} – ${fmtS(r.date)} – ${r.city}: ${r.plan}${r.stay?' (stay: '+r.stay+')':''}`).join('\n');
}

// ---------- wire up ----------
function setType(tp){
  type=tp;document.querySelectorAll('#ltype button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===tp)));
  $('go').textContent='Create '+{cover:'cover letter',itin:'itinerary',leave:'leave letter',sponsor:'sponsorship letter'}[tp];$('outc').classList.add('hide');render();
}
let tm=null;function changed(){render();clearTimeout(tm);tm=setTimeout(save,400);}
function init(){
  $('l-countries').innerHTML=SCHENGEN.concat(['United Kingdom','Ireland','United States','Canada','Australia','New Zealand','Japan','Singapore','United Arab Emirates','Cyprus']).map(c=>`<option value="${c}">`).join('');
  load();
  if(!$('l-dest').value)$('l-dest').value=P.dest||'sch';
  document.querySelectorAll('#ltype button').forEach(b=>b.onclick=()=>setType(b.dataset.t));
  $('addstay').onclick=()=>{addStay({});renum();changed();};
  $('lform').addEventListener('input',changed);$('lform').addEventListener('change',changed);
  $('lform').addEventListener('submit',ev=>{ev.preventDefault();make();});
  $('dl').onclick=async()=>{const btn=$('dl');btn.disabled=true;lost=false;try{const b=await pdf();await V.save(fileBase()+'.pdf',b);$('meta').textContent=`PDF ready (${V.fmt(b.size)}). ${lost?'Some letters could not be printed and show as “?”. Write them in English letters'+(type==='itin'?'':', or use the Word file')+'.':'Print it'+(type==='itin'?'':', sign it,')+' and add it to your application.'}`;V.track('letters-pdf-'+type);V.done&&V.done('letters');}catch(e){$('meta').textContent='Could not make the PDF: '+e.message;}btn.disabled=false;};
  $('rtf').onclick=async()=>{try{await V.save(fileBase()+'.docx',await docx($('txt').value));V.track('letters-docx-'+type);}catch(e){$('meta').textContent='Could not make the Word file: '+e.message;}};
  $('cp').onclick=async()=>{try{await navigator.clipboard.writeText(plain());$('meta').textContent='Copied. Paste it into an email or document.';}catch(e){$('meta').textContent='Copy did not work here – select the text and copy it.';}};
  $('clr').onclick=()=>{if(!confirmClear())return;V.settings.set(KEY,{});location.reload();};
  setType(type);
}
function confirmClear(){const b=$('clr');if(b.dataset.armed){return true;}b.dataset.armed='1';b.textContent='Tap again to clear';setTimeout(()=>{delete b.dataset.armed;b.textContent='Clear form';},3000);return false;}
init();
})();

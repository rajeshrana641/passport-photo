/* Schengen travel insurance checker: checks a policy against Article 15 of the Visa Code (Regulation 810/2009)
   and, for applicants in India, against the Schengen consulates' approved list of Indian insurers and age bands.
   Everything runs in the browser; only the form values are remembered on this device. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const CHECKED='13 December 2026';
// Approved list of Indian travel insurers (Schengen consular posts in India, effective July 2022), as published by the
// German Missions in India: india.diplo.de/in-en/service/-/1984578 (cross-checked with the VFS Global Portugal-India PDF).
// Ages: min/max in completed years; minDays for "0/3/6 months" or "91 days"; max null = no upper limit. Names as listed.
const Y=365.25;
const INS=[
 ['Acko General Insurance',[['All plans',91,null]]],
 ['Aditya Birla Health Insurance',[['All plans',0,null]]],
 ['Bajaj Allianz General Insurance',[['Standard travel plans',183,70],['Travel Prime Super Age policy',0,null]]],
 ['Bharti AXA General Insurance',[['All plans',91,85]]],
 ['Care Health Insurance',[['All plans',0,null]]],
 ['Cholamandalam MS General Insurance',[['All plans',0,70]]],
 ['CoCo by Navi General Insurance',[['All plans',91,85]]],
 ['Edelweiss General Insurance',[['All plans',5*Y,45]]],
 ['Future Generali India Insurance',[['All plans',183,70]]],
 ['GO Digit General Insurance',[['All plans',0,99]]],
 ['HDFC ERGO General Insurance',[['All plans',91,70]]],
 ['ICICI Lombard General Insurance',[['Standard travel plans',91,50],['Policy for Schengen countries (ages 51–85)',51*Y,85]]],
 ['IFFCO-Tokio General Insurance',[['All plans',91,70]]],
 ['Manipal Cigna Health Insurance',[['All plans',0,95]]],
 ['Niva Bupa Health Insurance',[['New policy (maximum entry age 65)',0,65],['Renewal of an existing policy (lifelong renewability)',0,null]]],
 ['National Insurance',[['Standard travel plans',183,60],['Schengen plan (ages 61–80)',61*Y,80]]],
 ['The New India Assurance',[['All plans',183,70]]],
 ['The Oriental Insurance',[['All plans',183,60]]],
 ['Reliance General Insurance',[['Standard travel plans',91,70],['Travel Care policy – Schengen plan (up to 80)',91,80]]],
 ['Royal Sundaram General Insurance',[['All plans',91,100]]],
 ['SBI General Insurance',[['All plans',183,70]]],
 ['Star Health & Allied Insurance',[['All plans',183,70]]],
 ['Tata AIG General Insurance',[['Standard travel plans',183,55],['Travel Guard (ages 56–70)',183,70],['Travel Guard Senior (71 and above)',71*Y,null]]],
 ['United India Insurance',[['All plans',0,null]]],
 ['Universal Sompo General Insurance',[['All plans',0,70]]],
];
const OTHER='__other';
const S=V.settings.get('inscheck',{});
const F=['from','ins','plan','dob','t1','t2','p1','p2','amt','cur','rate','area','multi','corp','group','c_rep','c_urg','c_hosp','c_death','agecap'];
const el=id=>$('ic_'+id);

// fill the insurer list
const sel=el('ins');
sel.innerHTML='<option value="">Choose your insurer…</option>'+INS.map((r,i)=>`<option value="${i}">${r[0]}</option>`).join('')+`<option value="${OTHER}">Another insurer (not on the list)</option>`;
function plans(){
  const i=sel.value,p=el('plan');
  if(i===''||i===OTHER){p.innerHTML='<option value="0">–</option>';p.disabled=true;return;}
  p.disabled=false;
  p.innerHTML=INS[+i][1].map((x,j)=>`<option value="${j}">${x[0]}</option>`).join('');
}
// restore
F.forEach(k=>{const n=el(k);if(!n||S[k]===undefined)return;if(n.type==='checkbox')n.checked=!!S[k];else n.value=S[k];if(k==='ins')plans();});
if(!S.from){try{el('from').value=/Calcutta|Kolkata/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)?'in':'other';}catch(e){el('from').value='other';}}
plans();if(S.plan!==undefined)el('plan').value=S.plan;

const parse=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null;};
const nice=d=>d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
function age(dob,on){let y=on.getFullYear()-dob.getFullYear();if(on.getMonth()<dob.getMonth()||(on.getMonth()===dob.getMonth()&&on.getDate()<dob.getDate()))y--;return y;}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let used=false;

function run(){
  F.forEach(k=>{const n=el(k);if(n)S[k]=n.type==='checkbox'?n.checked:n.value;});V.settings.set('inscheck',S);
  const india=el('from').value==='in';
  $('ic_inbox').classList.toggle('hide',!india);
  const cur=el('cur').value;$('ic_ratebox').classList.toggle('hide',cur==='EUR');
  const out=[];const add=(lv,t,d)=>out.push([lv,t,d||'']);
  const t1=parse(el('t1').value),t2=parse(el('t2').value),p1=parse(el('p1').value),p2=parse(el('p2').value),dob=parse(el('dob').value);

  // 1. cover amount
  const amt=parseFloat(el('amt').value),rate=cur==='EUR'?1:parseFloat(el('rate').value);
  if(!(amt>0))add('warn','Medical cover amount','Type the medical expenses limit from your policy schedule.');
  else if(!(rate>0))add('warn','Medical cover amount','Type how many euros 1 '+cur+' is worth today, so the cover can be compared with €30,000.');
  else{const eur=amt*rate;
    if(eur>=30000)add('ok','Medical cover at least €30,000',`Your cover is about €${Math.round(eur).toLocaleString()}.`+(cur!=='EUR'&&eur<33000?' That is close to the minimum – a small change in the exchange rate could take it below €30,000, so a higher cover is safer.':''));
    else add('bad','Medical cover below €30,000',`Your cover is about €${Math.round(eur).toLocaleString()}. The minimum is €30,000 (Visa Code, Article 15(3)).`);}
  if(el('agecap').checked)add('bad','Cover reduced by age','If the policy cuts medical cover for your age so it falls below €30,000, it does not meet the minimum. Consulates check this.');

  // 2. dates
  const multi=el('multi').checked;
  if(!t1||!t2)add('warn','Policy dates','Enter your trip dates (first day in the Schengen area and the day you leave).');
  else if(t2<t1)add('bad','Trip dates','Your return date is before your arrival date.');
  else if(!p1||!p2)add('warn','Policy dates','Enter the start and end dates printed on your policy.');
  else if(p1<=t1&&p2>=t2)add('ok','Covers your whole '+(multi?'first ':'')+'trip',`Policy ${nice(p1)} – ${nice(p2)}; trip ${nice(t1)} – ${nice(t2)}.`);
  else{const gap=[];if(p1>t1)gap.push('starts after you arrive');if(p2<t2)gap.push('ends before you leave');
    add('bad','Does not cover the whole '+(multi?'first ':'')+'trip','The policy '+gap.join(' and ')+'. It must cover the entire stay (Article 15(3)).');}
  if(multi)add('warn','Multiple-entry visa','Insurance for your first trip is enough to apply, but you sign a declaration that you will be insured on every later trip (Article 15(2)). Keep a policy for each visit.');

  // 3. area
  const area=el('area').value;
  if(area==='sch'||area==='world'||area==='europe')add('ok','Valid in all Schengen countries',area==='world'?'Worldwide cover includes the Schengen area – just make sure no Schengen country is listed as excluded.':'');
  else if(area==='some')add('bad','Only some countries covered','The insurance must be valid in all Schengen countries, not only the ones you visit (Article 15(3)).');
  else add('warn','Countries covered','Check the "geographical scope" or "area" line on your policy: it must include all Schengen countries.');

  // 4. what it pays for
  const need=[['c_urg','urgent medical attention'],['c_hosp','emergency hospital treatment'],['c_rep','return home for medical reasons (medical repatriation)'],['c_death','repatriation in case of death']];
  const miss=need.filter(x=>!el(x[0]).checked).map(x=>x[1]);
  if(!miss.length)add('ok','Pays for treatment, hospital and repatriation','');
  else add('bad','Missing cover: '+miss.join(', '),'Article 15(1) lists all of these. Ask the insurer to confirm in writing, or choose a policy that names them.');

  // 5. India: approved insurer list
  if(india){
    const i=sel.value;
    if(i==='')add('warn','Approved insurer (applying from India)','Choose your insurer to check it against the Schengen consulates\' approved list.');
    else if(i===OTHER)add('bad','Insurer not on the approved list','Schengen consulates in India accept Indian travel medical insurance only from the approved insurers. An Indian policy from another insurer can be refused. You may instead hold a policy from another country if claims can be recovered in a Schengen state.');
    else{
      const [name,ps]=INS[+i],pl=ps[+el('plan').value||0];
      let msg=`${name} is on the approved list (${pl[0]}).`;
      if(!dob||!t1)add('warn','Approved insurer – age band',msg+' Enter your date of birth and trip dates to check the approved age band.');
      else{
        const end=t2&&t2>t1?t2:t1,dStart=(t1-dob)/864e5,aEnd=age(dob,end),aStart=age(dob,t1);
        let max=pl[2];if(el('corp').checked&&(max===null||max>70))max=70;
        const low=dStart<pl[1],high=max!==null&&aEnd>max;
        const band=(pl[1]>=Y?Math.round(pl[1]/Y)+' years':pl[1]>=180?'6 months':pl[1]>=90?'3 months (91 days)':'birth')+' to '+(max===null?'no upper limit':max+' years');
        if(!low&&!high)add('ok','Approved insurer and age band',`${msg} Approved ages: ${band}. You are ${aStart}${aEnd!==aStart?'–'+aEnd:''} during the trip.`);
        else{
          const alt=ps.filter(x=>x!==pl&&dStart>=x[1]&&(x[2]===null||aEnd<=x[2])).map(x=>x[0]);
          add('bad','Outside the approved age band',`${msg} Approved ages for this plan: ${band}${el('corp').checked?' (corporate policies: up to 70)':''}. You are ${aStart}${aEnd!==aStart?'–'+aEnd:''} during the trip.`+(alt.length?' This insurer\'s approved plan for your age: '+alt.join('; ')+'.':' Choose an insurer whose approved age band includes you.'));
        }
        if(/Niva Bupa/.test(name)&&/Renewal/.test(pl[0]))add('warn','Niva Bupa renewal','The list gives a maximum entry age of 65 with lifelong renewability. Carry proof that your policy is a renewal.');
      }
    }
    if(el('group').checked)add('warn','Group or tour policy','Group policies are accepted only if the consulate can verify your own cover on the General Insurance Council\'s Travel Insurance Portal. If it cannot, you may be asked for a new policy.');
  } else add('warn','Where the policy is bought','You should normally buy it in the country where you live; if that is not possible, elsewhere (Article 15(4)). The consulate checks that claims can be recovered in a Schengen state (Article 15(5)) – some consulates publish lists of accepted insurers.');

  // render
  const nb=out.filter(x=>x[0]==='bad').length,nw=out.filter(x=>x[0]==='warn').length;
  const verdict=nb?`<li class="ck verdict bad"><span class="ic">!</span><span><b>${nb} problem${nb>1?'s':''} to fix before you apply</b></span></li>`:
    nw?`<li class="ck verdict warn"><span class="ic">?</span><span><b>No problems found yet – ${nw} thing${nw>1?'s':''} to check</b></span></li>`:
    `<li class="ck verdict ok"><span class="ic">✓</span><span><b>Your policy meets the Schengen insurance rules we can check</b></span></li>`;
  $('ic_out').innerHTML='<ul class="checks dchk">'+verdict+out.map(([lv,t,d])=>`<li class="ck ${lv}"><span class="ic">${lv==='ok'?'✓':lv==='bad'?'!':'?'}</span><span><b>${esc(t)}</b>${d?'<br>'+esc(d):''}</span></li>`).join('')+'</ul>'+
    `<p class="note">Rules: Visa Code Article 15 (Regulation (EC) No 810/2009)${india?' and the approved list of Indian insurers used by Schengen consulates in India':''}, checked ${CHECKED}. The consulate decides; when unsure, ask your insurer for a "Schengen visa" certificate that states the cover, dates and area.</p>`;
  const filled=out.filter(x=>x[0]!=='warn').length;
  if(!used&&filled>=3){used=true;V.track('inscheck-'+(nb?'bad':nw?'warn':'ok'));V.done('inscheck');}
}
F.forEach(k=>{const n=el(k);if(!n)return;n.addEventListener(n.tagName==='SELECT'||n.type==='checkbox'||n.type==='date'?'change':'input',()=>{if(k==='ins'){plans();}run();});});
$('ic_copy').addEventListener('click',async()=>{
  const q='Before I buy, please confirm in writing that this policy:\n1. Covers medical expenses of at least EUR 30,000 (no lower limit because of my age).\n2. Is valid in all Schengen countries.\n3. Covers urgent medical attention, emergency hospital treatment, medical repatriation and repatriation of remains.\n4. Covers every day of my trip, from my arrival to my departure.\n5. Is accepted for a Schengen visa application (a visa certificate/letter in English).';
  try{await navigator.clipboard.writeText(q);$('ic_copy').textContent='Copied ✓';V.track('inscheck-copy');}catch(e){prompt('Copy these questions:',q);}
});
run();
})();

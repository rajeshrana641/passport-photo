/* Age calculator: exact age in years, months and days on any date ("age as on" for exam and job forms),
   with an optional age-limit check. Runs in the browser; nothing is stored except the last limits used. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const S=V.settings.get('age',{min:'',max:''});
$('amin').value=S.min;$('amax').value=S.max;
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null;};
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const nice=d=>d.toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
// whole years, months and days from a to b (b ≥ a); day borrow uses the month before b
function diff(a,b){
  let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();
  if(d<0){m--;const pm=b.getMonth()===0?11:b.getMonth()-1,py=b.getMonth()===0?b.getFullYear()-1:b.getFullYear();d+=dim(py,pm);}
  if(m<0){y--;m+=12;}
  return {y,m,d};
}
// birthday in a given year (29 Feb → 28 Feb in non-leap years)
const bdayIn=(dob,y)=>new Date(y,dob.getMonth(),Math.min(dob.getDate(),dim(y,dob.getMonth())));
let used=false;
$('asof').value=$('asof').value||iso(new Date());
function calc(){
  const dob=parse($('dob').value),on=parse($('asof').value),out=$('out');
  if(!dob||!on){out.innerHTML='<p class="note">Enter your date of birth to see your age.</p>';return;}
  if(dob>on){out.innerHTML='<p class="bad">The date of birth is after the "age on" date.</p>';return;}
  const a=diff(dob,on),days=Math.round((on-dob)/864e5);
  let nb=bdayIn(dob,on.getFullYear());if(nb<=on)nb=bdayIn(dob,on.getFullYear()+1);
  const toNb=Math.round((nb-on)/864e5),isBday=bdayIn(dob,on.getFullYear()).getTime()===on.getTime();
  let lim='';
  const mn=parseFloat($('amin').value),mx=parseFloat($('amax').value);
  if(mn>0||mx>0){
    // upper limit "max 30" means not yet 31 on the date (the usual reading in exam notices – check yours)
    const over=mx>0&&a.y>mx,under=mn>0&&a.y<mn;
    if(over)lim=`<p class="bad">❌ Over the upper age limit: you are ${a.y}, the limit is ${mx}.</p>`;
    else if(under){const turns=bdayIn(dob,dob.getFullYear()+mn);lim=`<p class="bad">❌ Under the minimum age of ${mn}: you turn ${mn} on ${nice(turns)}.</p>`;}
    else lim=`<p class="good">✅ Within the age limit${mn>0?` (minimum ${mn}`:''}${mn>0&&mx>0?', ':mx>0?' (':''}${mx>0?`maximum ${mx}`:''}).</p>`+
      (mx>0?`<p class="note">You stay within a maximum of ${mx} until the day before your ${mx+1}th birthday, ${nice(new Date(bdayIn(dob,dob.getFullYear()+mx+1)-864e5))}.</p>`:'');
    lim+='<p class="note">Notices count limits differently, and some give relaxation by category – check the exact wording in your notification.</p>';
  }
  out.innerHTML=`<p class="agebig">${plural(a.y,'year')}, ${plural(a.m,'month')}, ${plural(a.d,'day')}</p>`+
    `<p class="note">Age on ${nice(on)}${isBday?' – happy birthday! 🎂':''}</p>${lim}`+
    `<ul class="agelist"><li><b>${(a.y*12+a.m).toLocaleString()}</b> months and ${plural(a.d,'day')}</li><li><b>${Math.floor(days/7).toLocaleString()}</b> weeks and ${plural(days%7,'day')}</li><li><b>${days.toLocaleString()}</b> days in total</li>`+
    `<li>Born on a <b>${dob.toLocaleDateString(undefined,{weekday:'long'})}</b></li><li>Next birthday: <b>${nice(nb)}</b>, a ${nb.toLocaleDateString(undefined,{weekday:'long'})} – in ${plural(toNb,'day')}</li></ul>`;
  if(!used){used=true;V.track('age-calc');V.done('age');}
}
['dob','asof','amin','amax'].forEach(id=>$(id).addEventListener('input',()=>{S.min=$('amin').value;S.max=$('amax').value;V.settings.set('age',S);calc();}));
document.querySelectorAll('[data-asof]').forEach(b=>b.addEventListener('click',()=>{
  const y=new Date().getFullYear(),v=b.dataset.asof;
  $('asof').value=v==='today'?iso(new Date()):`${y}-${v}`;calc();V.track('age-asof-'+v);
}));
calc();
})();

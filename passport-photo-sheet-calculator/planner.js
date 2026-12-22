'use strict';
const by=id=>document.getElementById(id);
const track=action=>{try{window.goatcounter?.count?.({path:'vpb-studio-'+action,title:'vpb-studio-'+action,event:true})}catch{}};
const label=id=>by(id).selectedOptions[0].textContent;
function refresh(){
 const output=by('result');output.replaceChildren();
 let spec='';
 const [w,h]=by('paper').value.split(',').map(Number),[x,y]=by('photo').value.split(',').map(Number);
 const q=by('qty').valueAsNumber,m=by('edge').valueAsNumber,g=by('gap').valueAsNumber;
 const fit=(size,side)=>Math.max(0,Math.floor((size-2*m+g+1e-7)/(side+g)));
 const [cols,rows,rotated]=[[fit(w,x),fit(h,y),false],[fit(w,y),fit(h,x),true]].sort((a,b)=>b[0]*b[1]-a[0]*a[1])[0];
 const n=cols*rows;
 if(![...document.querySelectorAll('input')].every(e=>e.validity.valid))output.textContent='Use 1–10,000 whole copies, 0–50 mm margins and 0–20 mm gaps.';
 else if(!n)output.textContent='No photo fits. Reduce margins or choose larger paper.';
 else{
 const count=Math.ceil(q/n);
 output.textContent=n+' per sheet · '+count+(count===1?' sheet':' sheets')+' for '+q+' copies. '+cols+' columns × '+rows+' rows'+(rotated?' (rotate photos 90°).':'.');
 spec='Paper: '+label('paper')+' | Photo: '+label('photo')+' | Margin: '+m+' mm | Gap: '+g+' mm';}
 by('print').disabled=!spec;by('request').hidden=!spec;by('invalid').hidden=!!spec;
 const brief='Hello VisaPhotoBooth, please send pricing, scope and timing for the Batch printing for photo studios pilot.'+'\n'+spec+'\nWeekly orders: '+label('volume');
 by('brief').value=spec?brief:'';
 by('email').href='mailto:contact@visaphotobooth.com?subject='+encodeURIComponent('VisaPhotoBooth | Batch printing for photo studios')+'&body='+encodeURIComponent(brief);
 by('msg').textContent='';
}
document.addEventListener('input',refresh);
by('print').onclick=()=>{track('print-intent');window.print()};
by('email').onclick=()=>track('email-open');
by('copy').onclick=async()=>{try{await navigator.clipboard.writeText(by('brief').value);by('msg').textContent='Copied. Paste into your email app.';track('brief-copied')}catch{by('brief').select();by('msg').textContent='Copy the selected text manually.'}};
refresh();
for(const btn of document.querySelectorAll('[data-copy]'))btn.onclick=async()=>{const el=by(btn.dataset.copy);try{await navigator.clipboard.writeText(el.value);by('copied').textContent='Copied.';track('share-'+el.id)}catch{el.select();by('copied').textContent='Copy the selected text.'}};

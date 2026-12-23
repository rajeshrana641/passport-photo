/* Photo request, tool side. Loaded on the form photo page and the signature page, right after core.js.
   Does nothing unless the page was opened from a photo request (?pack=rq-…#r=…): then the size is fixed
   to what was asked for, and the finished file goes back to the request page instead of the application pack.
   The request itself stays in the # part of the address, which browsers never send to a server. */
(function(){
'use strict';
const V=window.VPB;if(!V||!V.pack||!/^rq-/.test(V.pack.pack))return;
const q=new URLSearchParams(location.search),r=(/[#&]r=([\w-]+)/.exec(location.hash)||[])[1];
if(!r)return;
const back='request-a-photo/#r='+r,$=V.$,n=k=>{const x=parseInt(q.get(k),10);return x>0?x:0;};
if(n('w')&&n('h'))window.EX_DEFAULT={w:n('w'),h:n('h'),min:n('kmin'),max:n('kmax')||5000};
const BTN='✓ Use this for my request';
V.packPut=async function(blob,name){
  try{await V.packStore.put(V.pack.pack,V.pack.item,{blob,name,type:blob.type,size:blob.size});}
  catch(e){alert('This browser is not letting the site keep the file (private mode?). It will download instead. Send that file to the person who asked.');return false;}
  V.track('rq-made-'+(V.pack.item==='photo'?'photo':'signature'));
  location.href=back+'&a='+V.pack.item;
  return true;
};
function ready(){
  const bar=document.querySelector('.packbar');
  if(bar){bar.textContent='';const s=document.createElement('span'),b=document.createElement('b'),a=document.createElement('a');
    b.textContent=V.pack.item==='photo'?'the photo you were asked for':'the signature you were asked for';
    s.append('📩 Making ',b,window.EX_DEFAULT?` (${window.EX_DEFAULT.w} × ${window.EX_DEFAULT.h} px)`:'','. The size is already set.');a.href=back;a.textContent='← Back to the request';bar.append(s,' ',a);}
  const h=document.querySelector('header.strip h1');
  if(h){h.textContent=V.pack.item==='photo'?'Make your photo':'Make your signature file';h.parentNode.querySelectorAll('p:not(.home)').forEach(p=>{p.hidden=true;});}
  // the sender chose the size: keep it from being changed by accident
  ['doc','cw','ch','kmin','kmax','fw','fh'].forEach(i=>{const x=$(i);if(x)x.disabled=true;});
  // nothing to choose here, so leave out the document list and size boxes and go straight to the photo
  const css=document.createElement('style');css.textContent='label[for=doc],#doc,#docpick,#custom'+(window.EX_DEFAULT?',#spec':'')+'{display:none!important}';document.head.append(css);
  const t=$('fltitle');if(t){const name=()=>{if(/^Which photo/.test(t.textContent))t.textContent='Add your photo';};name();new MutationObserver(name).observe(t,{childList:true});}
  ['dlink','djpg'].forEach(i=>{const x=$(i);if(!x)return;
    const set=()=>{if(/my pack/.test(x.textContent))x.textContent=BTN;};set();
    new MutationObserver(set).observe(x,{childList:true,characterData:true,subtree:true});});
}
if(document.readyState==='complete')ready();else window.addEventListener('DOMContentLoaded',ready);
})();

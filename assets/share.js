/* Chooser page for files shared from another app (Android share sheet). */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const n=+(new URLSearchParams(location.search).get('n')||0);
V.track('share-received');
if(!/from=share/.test(location.search))$('got').textContent='Open this page from the Share menu of your phone gallery, or pick a tool.';
else if(n)$('got').textContent=`${n} file${n>1?'s':''} received. Choose what to do – the files stay on this device.`;
else $('got').textContent='No files arrived. Pick a tool and choose your files there.';
if(!n)document.querySelectorAll('.pick').forEach(a=>a.href=a.getAttribute('href').replace(/\?from=share$/,''));
document.querySelectorAll('.pick').forEach(a=>a.addEventListener('click',()=>V.track('share-pick-'+(a.textContent.trim().split(/\s/)[0]||'tool').toLowerCase())));
})();

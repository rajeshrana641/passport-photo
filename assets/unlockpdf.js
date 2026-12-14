/* Unlock PDF: remove the open password from a PDF when the user types that password.
   qpdf (WebAssembly, vendor/qpdf/) loads from this site only when a PDF is chosen; the file never leaves the device.
   It does not guess passwords, and it does not touch PDFs that already open without one. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const QP=new URL('vendor/qpdf/',document.baseURI).href;
let qpdf=null,file=null,bytes=null;
const st=t=>{$('st').textContent=t;};
const isPdf=f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name||'');
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
async function engine(){
  if(qpdf)return qpdf;
  const prev=window.Module;
  await loadScript(QP+'qpdf.js');
  const make=window.Module;window.Module=prev;
  qpdf=await make({locateFile:()=>QP+'qpdf.wasm'});
  return qpdf;
}
// Is there an /Encrypt entry in the trailer? (stays readable even when the rest is encrypted)
function encrypted(b){
  const n=b.length,chunk=4096;let s='';
  for(let i=0;i<n;i+=chunk)s+=String.fromCharCode.apply(null,b.subarray(i,Math.min(n,i+chunk)));
  return /\/Encrypt\s*(\d+\s+\d+\s+R|<<)/.test(s);
}
// Run qpdf --decrypt with this password → Uint8Array, or null if it can't be opened with it
// (exit code 2 = wrong password or unreadable file; this qpdf build prints its reasons straight to the console)
function decrypt(q,pw){
  try{q.FS.unlink('/out.pdf');}catch(e){}
  let rc;try{rc=q.callMain(['--decrypt','--password='+pw,'/in.pdf','/out.pdf']);}catch(e){rc=2;}
  let out=null;try{out=q.FS.readFile('/out.pdf');q.FS.unlink('/out.pdf');}catch(e){}
  return out&&out.length&&rc!==2?out:null;
}
function reset(){$('pwrow').classList.add('hide');$('go').classList.add('hide');$('pw').value='';}
async function open(fs){
  file=fs[0];bytes=null;reset();
  $('res').classList.remove('hide');$('info').textContent=file.name+' – '+V.fmt(file.size);
  st('Checking the PDF…');
  try{
    bytes=new Uint8Array(await file.arrayBuffer());
    if(String.fromCharCode.apply(null,bytes.subarray(0,1024)).indexOf('%PDF')<0){st('This file could not be opened as a PDF. Is it a valid PDF file?');bytes=null;return;}
    if(!encrypted(bytes)){st('This PDF has no password – you can upload or use it as it is.');V.track('unlock-notlocked');bytes=null;return;}
    st('Loading the unlock tool (about 1.3 MB, only the first time)…');
    const q=await engine();q.FS.writeFile('/in.pdf',bytes);
    if(decrypt(q,'')){ // opens without any password: only its creator's restrictions are set
      st('This PDF already opens without a password. It only has printing or editing restrictions set by whoever made it, and this tool does not remove those – ask the sender for an unrestricted copy.');
      V.track('unlock-owneronly');bytes=null;return;
    }
    $('pwrow').classList.remove('hide');$('go').classList.remove('hide');
    st('This PDF is locked. Type the password you use to open it, then tap Unlock.');
    $('pw').focus();V.track('unlock-open');
  }catch(e){console.error(e);st('This PDF could not be read. It may be damaged, or use a kind of protection this tool cannot open.');V.track('unlock-fail');bytes=null;}
}
async function go(){
  if(!bytes)return;
  const pw=$('pw').value;
  if(!pw){st('Type the PDF password first.');$('pw').focus();return;}
  $('go').disabled=true;st('Unlocking…');
  try{
    const q=await engine();q.FS.writeFile('/in.pdf',bytes);
    const out=decrypt(q,pw);
    if(!out){st('That password did not open the PDF. Check capital letters – e-Aadhaar and bank PDFs often use part of your name plus your date of birth (see the tips below). If you are sure it is right, the file may be damaged: download it again.');$('pw').select();V.track('unlock-wrongpw');return;}
    const blob=new Blob([out],{type:'application/pdf'}),name=V.base(file.name)+'-unlocked.pdf';
    await V.save(name,blob);V.track('unlock-download');V.done('unlock');
    st(`Done: ${name} (${V.fmt(blob.size)}) opens without a password. Pages, text and quality are unchanged.`);
  }catch(e){console.error(e);st('Something went wrong while unlocking this PDF. Please try again.');}
  finally{$('go').disabled=false;try{qpdf&&qpdf.FS.unlink('/in.pdf');}catch(e){}}
}
$('go').addEventListener('click',go);
$('pw').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go();}});
$('show').addEventListener('change',()=>{$('pw').type=$('show').checked?'text':'password';});
V.onFiles({input:$('files'),drop:$('drop'),accept:isPdf,handler:open});
V.takeShared().then(fs=>{fs=fs.filter(isPdf);if(fs.length){open(fs);V.clearShared();}});
})();

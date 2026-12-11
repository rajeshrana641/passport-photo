/* PDF to Word: reads the text of a PDF on this device with pdf.js, rebuilds lines, paragraphs, headings,
   bold/italic and tab-separated columns, and writes a .docx (Word, Google Docs, LibreOffice, WPS).
   Scanned pages (no text layer) are read with Tesseract (English/Hindi). Nothing is uploaded. */
(function(){
'use strict';
const V=window.VPB,$=V.$;
const PDFJS=new URL('vendor/pdfjs/',document.baseURI).href,TB=new URL('vendor/tesseract/',document.baseURI).href;
const MAX_PAGES=200,MAX_OCR=30;
let pdfjs=null,worker=null,workerLang='',busy=false,result=null;
const S=V.settings.get('pdfword',{lang:'eng',ocr:true});
$('lang').value=S.lang;$('ocr').checked=S.ocr;
$('lang').addEventListener('change',()=>{S.lang=$('lang').value;V.settings.set('pdfword',S);});
$('ocr').addEventListener('change',()=>{S.ocr=$('ocr').checked;V.settings.set('pdfword',S);});
const st=t=>{$('st').textContent=t;};
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}

async function ocrWorker(){
  if(worker&&workerLang===S.lang)return worker;
  if(worker){try{await worker.terminate();}catch(e){}worker=null;}
  st('Getting the text reader ready for scanned pages (one time, about 8 MB)…');
  if(!window.Tesseract)await loadScript(TB+'tesseract.min.js');
  worker=await window.Tesseract.createWorker(S.lang.split('+'),1,{workerPath:TB+'worker.min.js',corePath:TB,langPath:TB+'lang',workerBlobURL:false});
  workerLang=S.lang;return worker;
}

// ---------- text layer → lines → paragraphs ----------
function fontInfo(page,id){
  let n='';try{const f=page.commonObjs.get(id);n=(f&&(f.name||f.loadedName))||'';}catch(e){}
  return {b:/bold|black|heavy|semibold|demi/i.test(n),i:/italic|oblique/i.test(n)};
}
function linesOf(items){
  items.sort((a,b)=>b.y-a.y||a.x-b.x);
  const lines=[];
  for(const it of items){
    const L=lines.find(l=>Math.abs(l.y-it.y)<Math.max(2,Math.min(l.h,it.h)*0.45));
    if(L){L.items.push(it);L.h=Math.max(L.h,it.h);}else lines.push({y:it.y,h:it.h,items:[it]});
  }
  lines.sort((a,b)=>b.y-a.y);
  for(const l of lines){
    l.items.sort((a,b)=>a.x-b.x);
    l.x0=l.items[0].x;const last=l.items[l.items.length-1];l.x1=last.x+last.w;
    // runs: text pieces with spaces or tabs between them
    const runs=[];let prev=null;
    for(const it of l.items){
      let sep='';
      if(prev){const gap=it.x-(prev.x+prev.w);
        if(gap>it.h*1.6)sep='\t';
        else if(gap>it.h*0.12&&!/\s$/.test(prev.s)&&!/^\s/.test(it.s))sep=' ';}
      const r=runs[runs.length-1];
      if(r&&r.b===it.b&&r.i===it.i&&Math.abs(r.size-it.h)<0.6&&sep!=='\t')r.t+=sep+it.s;
      else{if(sep==='\t')runs.push({t:'\t',b:false,i:false,size:it.h});else if(sep&&r)r.t+=sep;runs.push({t:it.s,b:it.b,i:it.i,size:it.h});}
      prev=it;
    }
    l.runs=runs;l.text=runs.map(r=>r.t).join('');
  }
  return lines.filter(l=>l.text.trim());
}
function paragraphs(lines,pageW){
  const paras=[];let p=null,prev=null;
  const right=Math.max(...lines.map(l=>l.x1),pageW*0.6);
  for(const l of lines){
    let brk=!p;
    if(p&&prev){
      const gap=prev.y-l.y,lh=Math.max(prev.h,l.h);
      if(gap>lh*1.75)brk=true;
      else if(Math.abs(prev.h-l.h)>1.2)brk=true;
      else if(prev.x1<right-lh*6&&/[.:!?;)"”]$/.test(prev.text.trim()))brk=true;   // short line ending a sentence
      else if(/^\s*([•▪●◦\-–*]|\d{1,3}[.)]|[a-z][.)])\s/i.test(l.text))brk=true;    // list item
      else if(l.text.includes('\t')||prev.text.includes('\t'))brk=true;            // table-like rows stay separate
    }
    if(brk){p={runs:[],size:l.h,indent:l.x0};paras.push(p);}
    else{ // join with the previous line: drop a word-break hyphen, else a space
      const last=p.runs[p.runs.length-1];
      if(last&&/[A-Za-z]-$/.test(last.t)&&/^[a-z]/.test(l.text))last.t=last.t.slice(0,-1);
      else if(last&&!/\s$/.test(last.t))last.t+=' ';
    }
    for(const r of l.runs){const q=p.runs[p.runs.length-1];if(q&&q.b===r.b&&q.i===r.i&&Math.abs(q.size-r.size)<0.6&&r.t!=='\t'&&!q.t.endsWith('\t'))q.t+=r.t;else p.runs.push({...r});}
    prev=l;
  }
  return paras;
}

// ---------- .docx writer ----------
const x=s=>s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function runXml(r,base){
  const sz=Math.max(12,Math.min(144,Math.round(r.size*2)));
  const pr=(r.b?'<w:b/>':'')+(r.i?'<w:i/>':'')+(Math.abs(r.size-base)>0.6?`<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`:'');
  return r.t.split('\t').map((t,k)=>(k?`<w:r>${pr?`<w:rPr>${pr}</w:rPr>`:''}<w:tab/></w:r>`:'')+(t?`<w:r>${pr?`<w:rPr>${pr}</w:rPr>`:''}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`:'')).join('');
}
function docx(pages,body,size){
  const half=Math.round(body*2);
  let xml='';
  pages.forEach((pg,i)=>{
    pg.paras.forEach(p=>{
      const big=p.size/body,style=big>=1.6?'Heading1':big>=1.25?'Heading2':'';
      const base=style?p.size:body;
      xml+=`<w:p>${style?`<w:pPr><w:pStyle w:val="${style}"/></w:pPr>`:''}${p.runs.map(r=>runXml(r,base)).join('')}</w:p>`;
    });
    if(i<pages.length-1)xml+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  });
  const W=Math.round(size[0]*20),H=Math.round(size[1]*20);
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${xml}<w:sectPr><w:pgSz w:w="${W}" w:h="${H}"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Mangal" w:eastAsia="Calibri"/><w:sz w:val="${half}"/><w:szCs w:val="${half}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="${Math.round(half*1.6)}"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="${Math.round(half*1.3)}"/></w:rPr></w:style></w:styles>`;
  const ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
  const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  const drels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  const b=s=>new Blob([s],{type:'application/xml'});
  return V.zip([{name:'[Content_Types].xml',blob:b(ct)},{name:'_rels/.rels',blob:b(rels)},{name:'word/document.xml',blob:b(doc)},{name:'word/_rels/document.xml.rels',blob:b(drels)},{name:'word/styles.xml',blob:b(styles)}])
    .then(z=>new Blob([z],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
}

async function convert(f){
  if(busy)return;busy=true;result=null;$('outc').classList.add('hide');$('res').classList.remove('hide');
  V.track('pdfword-add');
  try{
    st('Opening the PDF…');
    if(!pdfjs){pdfjs=await import(PDFJS+'pdf.min.js');pdfjs.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';}
    let doc;
    try{doc=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,enableXfa:false}).promise;}
    catch(e){if(e&&e.name==='PasswordException'){st('This PDF is locked with a password. Open it, save or print it as a new PDF without the password, then try again.');V.track('pdfword-locked');return;}throw e;}
    const n=Math.min(doc.numPages,MAX_PAGES),pages=[];let size=null,ocrPages=0,sizes={};
    for(let i=1;i<=n;i++){
      st(`Reading page ${i} of ${n}…`);
      const page=await doc.getPage(i),vp=page.getViewport({scale:1});
      if(!size)size=[vp.width,vp.height];
      const tc=await page.getTextContent();
      const chars=tc.items.reduce((s,it)=>s+(it.str||'').trim().length,0);
      if(chars<15&&S.ocr&&ocrPages<MAX_OCR){   // scanned page: read the picture
        ocrPages++;
        const sc=2,v2=page.getViewport({scale:sc}),c=V.canvas(v2.width,v2.height),g=c.getContext('2d');
        g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await page.render({canvasContext:g,viewport:v2}).promise;
        const w=await ocrWorker();st(`Reading scanned page ${i} of ${n}…`);
        const r=await w.recognize(c);
        const paras=(r.data.text||'').split(/\n\s*\n/).map(t=>t.replace(/\s*\n\s*/g,' ').trim()).filter(Boolean).map(t=>({size:11,runs:[{t,b:false,i:false,size:11}]}));
        pages.push({paras});sizes[11]=(sizes[11]||0)+paras.reduce((s,p)=>s+p.runs[0].t.length,0);
        continue;
      }
      if(chars)await page.getOperatorList();   // loads the fonts so bold / italic can be detected
      const items=[];
      for(const it of tc.items){
        if(!it.str)continue;
        const t=it.transform,h=Math.hypot(t[2],t[3])||Math.hypot(t[0],t[1]);
        if(Math.abs(t[1])>Math.abs(t[0])*0.2)continue;    // skip rotated text (stamps, side notes)
        const fi=fontInfo(page,it.fontName);
        items.push({s:it.str,x:t[4],y:t[5],w:it.width,h,b:fi.b,i:fi.i});
        const k=Math.round(h*2)/2;sizes[k]=(sizes[k]||0)+it.str.length;
      }
      pages.push({paras:paragraphs(linesOf(items),vp.width)});
    }
    const body=+Object.entries(sizes).sort((a,b)=>b[1]-a[1])[0]?.[0]||11;
    const words=pages.reduce((s,p)=>s+p.paras.reduce((t,q)=>t+q.runs.map(r=>r.t).join('').split(/\s+/).filter(Boolean).length,0),0);
    if(!words){st(S.ocr?'No text found in this PDF.':'No text found – this looks like a scanned PDF. Tick “Read scanned pages” and try again.');V.track('pdfword-empty');return;}
    st('Writing the Word file…');
    const blob=await docx(pages,body,size||[595,842]);
    result={name:V.base(f.name)+'.docx',blob};
    $('meta').textContent=`${n} page${n>1?'s':''} · ${words.toLocaleString()} words · ${V.fmt(blob.size)}`+(ocrPages?` · ${ocrPages} scanned page${ocrPages>1?'s':''} read`:'');
    $('prev').textContent=pages.slice(0,2).map(p=>p.paras.map(q=>q.runs.map(r=>r.t).join('')).join('\n\n')).join('\n\n— page break —\n\n').slice(0,1500);
    $('outc').classList.remove('hide');
    $('shr').classList.toggle('hide',!V.canShare([new File([blob],result.name,{type:blob.type})]));
    st((doc.numPages>MAX_PAGES?`Only the first ${MAX_PAGES} pages were converted. `:'')+(ocrPages?'Check the scanned pages: reading from pictures can get a few letters wrong. ':'')+'Pictures and complex tables are not copied – the text and its order are.');
    V.track('pdfword-done'+(ocrPages?'-ocr':''));
  }catch(e){console.error(e);st('Could not convert this PDF on this device. Try another file, or a computer.');V.track('pdfword-fail');}
  finally{busy=false;}
}
$('dl').onclick=()=>{if(!result)return;V.track('pdfword-download');V.save(result.name,result.blob);V.done('pdfword');};
$('shr').onclick=()=>{if(result)V.share([new File([result.blob],result.name,{type:result.blob.type})],'pdfword');};
$('clr').onclick=()=>{result=null;$('outc').classList.add('hide');$('res').classList.add('hide');$('files').value='';};
const isPdf=f=>/pdf$/i.test(f.type)||/\.pdf$/i.test(f.name||'');
V.onFiles({input:$('files'),drop:$('drop'),handler:fs=>{const f=fs.find(isPdf);if(f)convert(f);else st('Choose a PDF file.');}});
V.takeShared().then(fs=>{const f=fs.find(isPdf);if(f){convert(f);V.clearShared();}});
})();

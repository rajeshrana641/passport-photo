/* A small PDF writer for JPEG pages (about 3 KB instead of a 500 KB PDF library).
   Each page holds one JPEG image, embedded as-is (DCTDecode), so the PDF size is
   the sum of the JPEG sizes plus about 0.5 KB per page. */
(function(){
'use strict';
const V=window.VPB;
// width, height and colour channels from the JPEG's frame header
function jpegInfo(u){
  let i=2;
  while(i<u.length){
    if(u[i]!==0xFF){i++;continue;}
    const m=u[i+1];
    if(m===0xD8||m===0x01||(m>=0xD0&&m<=0xD7)){i+=2;continue;}
    const len=(u[i+2]<<8)|u[i+3];
    if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC)
      return {h:(u[i+5]<<8)|u[i+6],w:(u[i+7]<<8)|u[i+8],n:u[i+9]};
    i+=2+len;
  }
  throw new Error('Not a JPEG');
}
V.PAGE={a4:[595.28,841.89],letter:[612,792]};
V.PDF_OVERHEAD=n=>600+n*520;
/* pages: [{jpeg:Blob, pw, ph, x, y, w, h}] in PDF points (1/72 in), origin bottom-left.
   returns a Blob */
V.makePdf=async function(pages,title){
  const enc=new TextEncoder(),chunks=[],offs=[];let pos=0;
  const put=x=>{const u=typeof x==='string'?enc.encode(x):x;chunks.push(u);pos+=u.length;};
  const n=pages.length,obj=k=>{offs[k]=pos;};
  // objects: 1 catalog, 2 pages, 3 info, then per page: page, content, image
  const pageId=i=>4+i*3;
  put('%PDF-1.4\n');put(new Uint8Array([37,0xE2,0xE3,0xCF,0xD3,10])); // binary marker line
  obj(1);put('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  obj(2);put(`2 0 obj\n<< /Type /Pages /Count ${n} /Kids [${pages.map((p,i)=>pageId(i)+' 0 R').join(' ')}] >>\nendobj\n`);
  const esc=s=>String(s).replace(/[^\x20-\x7e]/g,'').replace(/([\\()])/g,'\\$1');
  obj(3);put(`3 0 obj\n<< /Producer (VisaPhotoBooth - made on this device) /Title (${esc(title||'Document')}) >>\nendobj\n`);
  const f=v=>(Math.round(v*100)/100).toString();
  for(let i=0;i<n;i++){
    const p=pages[i],id=pageId(i),data=new Uint8Array(await p.jpeg.arrayBuffer()),info=jpegInfo(data);
    const cs=info.n===1?'/DeviceGray':info.n===4?'/DeviceCMYK':'/DeviceRGB';
    const content=`q ${f(p.w)} 0 0 ${f(p.h)} ${f(p.x)} ${f(p.y)} cm /Im0 Do Q`;
    obj(id);put(`${id} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(p.pw)} ${f(p.ph)}] /Resources << /XObject << /Im0 ${id+2} 0 R >> >> /Contents ${id+1} 0 R >>\nendobj\n`);
    obj(id+1);put(`${id+1} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
    obj(id+2);put(`${id+2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${info.w} /Height ${info.h} /ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode${info.n===4?' /Decode [1 0 1 0 1 0 1 0]':''} /Length ${data.length} >>\nstream\n`);
    put(data);put('\nendstream\nendobj\n');
  }
  const total=4+n*3,xref=pos;
  let x=`xref\n0 ${total}\n0000000000 65535 f \n`;
  for(let k=1;k<total;k++)x+=String(offs[k]).padStart(10,'0')+' 00000 n \n';
  put(x+`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks,{type:'application/pdf'});
};
})();

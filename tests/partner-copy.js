const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../content/add-to-your-site.html'),'utf8');
const script=src.match(/<script>([\s\S]*?)<\/script>/)[1];
function setup(clipboard,legacy){
  let click,events=[],selected=false,focused=false;
  const button={textContent:'Copy client link',dataset:{copy:'c4'},addEventListener(_,fn){click=fn;}};
  const field={value:'https://visaphotobooth.com/?utm_source=partner',focus(){focused=true;},select(){selected=true;}};
  const VPB={track(e){events.push(e);}};
  vm.runInNewContext(script,{navigator:{clipboard},document:{getElementById(id){return id==='c4'?field:null;},querySelectorAll(){return [button];},execCommand(){return legacy();}},window:{VPB},VPB,clearTimeout(){},setTimeout(){}});
  return {button,events,click:()=>click(),selected:()=>selected,focused:()=>focused};
}
test('successful modern clipboard copy records success',async()=>{
 const a=setup({writeText:async text=>assert.match(text,/utm_source=partner/)},()=>{throw Error('unexpected fallback')});await a.click();assert.equal(a.button.textContent,'Copied');assert.deepEqual(a.events,['embed-copy-c4']);assert.equal(a.button.disabled,false);
});
test('denied clipboard uses successful legacy fallback',async()=>{
 const a=setup({writeText:async()=>{throw Error('denied');}},()=>true);await a.click();assert.equal(a.button.textContent,'Copied');assert.equal(a.selected(),true);assert.deepEqual(a.events,['embed-copy-c4']);
});
test('both methods failing never reports a copy',async()=>{
 const a=setup({writeText:async()=>{throw Error('denied');}},()=>false);await a.click();assert.equal(a.button.textContent,'Select and copy manually');assert.equal(a.focused(),true);assert.deepEqual(a.events,['embed-copy-manual-c4']);
});
test('clipboard unavailable and legacy throws',async()=>{
 const a=setup(undefined,()=>{throw Error('unsupported');});await a.click();assert.equal(a.button.textContent,'Select and copy manually');assert.deepEqual(a.events,['embed-copy-manual-c4']);
});

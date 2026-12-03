'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('eye toggle preserves SVG and updates state and accessibility labels',()=>{
 const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8'),html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
 assert.match(html,/<button id="privacyToggle"[^>]*data-hidden="true"><svg/);assert.match(html,/class="privacy-slash"/);
 const attrs={},btn={dataset:{},setAttribute:(k,v)=>attrs[k]=v};Object.defineProperty(btn,'textContent',{set(){throw Error('SVG would be removed')}});
 const ctx={document:{body:{classList:{toggle(){}}},getElementById:id=>id==='privacyToggle'?btn:null},privacyHidden:true};
 const code=app.slice(app.indexOf('function applyPrivacy(){'),app.indexOf('function togglePrivacy()'));
 vm.runInNewContext(code+';applyPrivacy()',ctx);assert.equal(btn.dataset.hidden,'true');assert.equal(attrs['aria-label'],'Mostra importi');assert.equal(attrs['aria-pressed'],'false');
 ctx.privacyHidden=false;vm.runInNewContext(code+';applyPrivacy()',ctx);assert.equal(btn.dataset.hidden,'false');assert.equal(attrs['aria-label'],'Nascondi importi');assert.equal(attrs['aria-pressed'],'true');
});

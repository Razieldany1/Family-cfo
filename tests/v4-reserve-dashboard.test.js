'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('dashboard reserve totals use configurable account roles',()=>{
 const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
 const state={accounts:[{id:'a',goal:{target:400}},{id:'b',goal:{target:600}},{id:'c',goal:{target:900}}],universalProfile:{accounts:[{id:'a',role:'reserve'},{id:'b',role:'reserve'},{id:'c',role:'operating'}]}};
 const code=app.slice(app.indexOf('const reserveAccounts='),app.indexOf('const p=forecastCalculate()',app.indexOf('const reserveAccounts=')));
 const result=vm.runInNewContext(code+';[target,emergency,pct]',{state,sum:a=>a.reduce((n,x)=>n+x,0),bal:id=>({a:100,b:200,c:900}[id])});
 assert.deepEqual(Array.from(result),[1000,300,30]);
});

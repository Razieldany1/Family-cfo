'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('household assets support three arbitrary dependent accounts',()=>{
 const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
 const state={accounts:['a','b','c','d'].map(id=>({id})),universalProfile:{accounts:['a','b','c','d'].map(id=>({id,role:id==='d'?'operating':'dependent'}))}};
 const ctx=vm.createContext({state,bal:id=>({a:10,b:20,c:30,d:40}[id]),sum:a=>a.reduce((n,x)=>n+x,0)});
 vm.runInContext(app.slice(app.indexOf('function familyAssets(){'),app.indexOf('function savingsBreakdown(){')),ctx);
 assert.equal(vm.runInContext('familyAssets()',ctx),40);
 assert.equal(vm.runInContext('childrenAssets().total',ctx),60);
});

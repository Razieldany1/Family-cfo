'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),FamilyProfile=require('../js/profile');
test('operating liquidity supports arbitrary accounts and subtracts earmarks once',()=>{
 const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
 const state={universalProfile:{accounts:[{id:'a',role:'operating'},{id:'b',role:'cash'},{id:'c',role:'reserve'}],earmarks:[{id:'e',accountId:'a',cents:1000}]}};
 const ctx={state,FamilyProfile,bal:id=>({a:100,b:20,c:300}[id]),sum:a=>a.reduce((n,x)=>n+x,0)};
 assert.equal(vm.runInNewContext(app.slice(app.indexOf('function operatingBreakdown(){'),app.indexOf('function expenseType('))+';freeTotal()',ctx),110);
 const split=vm.runInNewContext(app.slice(app.indexOf('function operatingBreakdown(){'),app.indexOf('function expenseType('))+';operatingBreakdown()',ctx);assert.equal(split.bank,90);assert.equal(split.cash,20);
});

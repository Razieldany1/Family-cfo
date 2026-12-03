'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),FamilyProfile=require('../js/profile');
const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
test('quick entry validates explicit category, amount, endpoints and income exception',()=>{
 const state={accounts:[{id:'a'},{id:'b'},{id:'c'}],universalProfile:{accounts:[{id:'a'},{id:'b'},{id:'c',status:'archived'}],incomeRules:[{id:'r',accountId:'a',month:12,year:2026,enabled:true,skipPeriods:['2026-12']}]}};
 const ctx={state,FamilyProfile,isISODate:d=>d==='2026-12-01'};
 vm.runInNewContext(app.slice(app.indexOf('function validateQuickMovement('),app.indexOf('function quickNew()')),ctx);
 const valid={type:'expense',date:'2026-12-01',amount:12.34,category:'Food',from:'a',to:''};
 assert.equal(ctx.validateQuickMovement(valid,state),'');
 for(const patch of [{category:''},{amount:1.234},{from:'c'},{from:''},{date:'bad'},{type:'transfer',to:'a'},{type:'income',from:'',to:'a',forecastRuleId:'r'}])assert.notEqual(ctx.validateQuickMovement({...valid,...patch},state),'');
 assert.equal(ctx.validateQuickMovement({...valid,type:'transfer',to:'b'},state),'');
});
test('new movement and history are independent screens',()=>{
 const history=app.slice(app.indexOf('function movements(){'),app.indexOf('function listTx(){'));
 assert.ok(history.includes('movementSearch'));assert.ok(!history.includes('quickPanel()'));
 assert.match(app,/function quickNew\(\)\{layout\(quickPanel\(\)\);initQuick\(\)\}/);
 assert.match(app,/setTab\('quickNew'\);document\.getElementById\('qamount'\)/);
});

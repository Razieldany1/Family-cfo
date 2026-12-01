'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),FamilyProfile=require('../js/profile'),FamilyForecast=require('../js/forecast');
test('forecast calculation integrates arbitrary operating accounts',()=>{
 const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
 const state={accounts:[{id:'a'},{id:'b'}],forecast:{horizon:1,reserve:20},universalProfile:{accounts:[{id:'a',role:'operating'},{id:'b',role:'operating'}],earmarks:[{id:'e',accountId:'a',cents:1000}]}};
 const ctx={state,FamilyProfile,FamilyForecast,ensureForecast(){},todayLocal:()=> '2026-12-01',datePlus:()=> '2026-12-02',bal:id=>id==='a'?100:50,forecastEvents:()=>[{date:'2026-12-02',from:'a',to:'b',amount:30}],forecastCashBalance:()=>0,fmtDate:x=>x,euro:String};
 const x=vm.runInNewContext(app.slice(app.indexOf('function forecastCalculate(){'),app.indexOf('function forecastCard()'))+';forecastCalculate()',ctx);
 assert.equal(x.openingFree,140);assert.equal(x.minFree,140);assert.equal(x.available,120);
});

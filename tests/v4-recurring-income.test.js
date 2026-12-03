'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),f=require('../js/forecast');
test('monthly and combined annual income rules reconcile explicit receipts',()=>{
 const rules=[{id:'salary',enabled:true,accountId:'a',amount:1600,day:27},{id:'combined',enabled:true,accountId:'b',month:12,year:2026,amount:3200,day:15}];
 const tx=[{type:'income',to:'b',date:'2026-12-15',amount:3200,forecastRuleId:'combined'}];
 assert.equal(f.annualIncomeEvents('2026-12',tx,rules).length,1);
 assert.equal(f.annualIncomeEvents('2027-01',[],rules)[0].to,'a');
});

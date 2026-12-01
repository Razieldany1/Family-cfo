'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {annualIncomeEvents}=require('../js/forecast.js');
const rule={id:'bonus',enabled:true,month:12,day:15,account:'free',amount:1200};
test('annual rule repeats across years unless year is specified',()=>{
 assert.equal(annualIncomeEvents('2027-12',[],[rule])[0].amount,1200);
 assert.equal(annualIncomeEvents('2028-12',[],[rule])[0].date,'2028-12-15');
 assert.equal(annualIncomeEvents('2027-11',[],[rule]).length,0);
 assert.equal(annualIncomeEvents('2028-12',[],[{...rule,year:2027}]).length,0);
});
test('explicit rule link subtracts partial receipts only on matching account and period',()=>{
 const tx=[{type:'income',to:'free',date:'2027-12-15',amount:500,forecastRuleId:'bonus'},{type:'income',to:'free',date:'2027-12-15',amount:200}];
 assert.equal(annualIncomeEvents('2027-12',tx,[rule])[0].amount,700);
 assert.equal(annualIncomeEvents('2027-12',[...tx,{...tx[0],amount:700}],[rule]).length,0);
});
test('annual rules clamp month end and reject duplicate identifiers',()=>{
 assert.equal(annualIncomeEvents('2028-02',[],[{...rule,month:2,day:31}])[0].date,'2028-02-29');
 assert.throws(()=>annualIncomeEvents('2027-12',[],[rule,rule]));
});

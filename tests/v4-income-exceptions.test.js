'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),f=require('../js/forecast');
test('monthly salary excluded in combined receipt month only',()=>{
 const rules=[{id:'salary',enabled:true,accountId:'a',amount:1600,day:27,skipPeriods:['2026-12']},{id:'combined',enabled:true,accountId:'a',month:12,year:2026,amount:3200,day:15}];
 assert.equal(f.annualIncomeEvents('2026-12',[],rules).length,1);
 assert.equal(f.annualIncomeEvents('2026-12',[],rules)[0].amount,3200);
 assert.equal(f.annualIncomeEvents('2026-12',[{type:'income',to:'a',date:'2026-12-15',amount:3200,forecastRuleId:'combined'}],rules).length,0);
 assert.equal(f.annualIncomeEvents('2027-01',[],rules)[0].amount,1600);
});

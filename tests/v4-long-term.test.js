const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('zero return and monthly deposits',()=>{const x=p.capitalProjection({capital:3000,monthly:100,years:15,annualReturn:0});assert.equal(x.net,21000);assert.equal(x.paid,21000)});
test('costs and inflation reduce projected purchasing power',()=>{const x=p.capitalProjection({capital:10000,monthly:0,years:10,annualReturn:5,annualCost:1,inflation:2,tax:26});assert.ok(x.real<x.net&&x.net<x.value)});
test('loan includes fees and handles zero interest',()=>{assert.deepEqual(p.loanProjection({principal:12000,annualRate:0,months:12,fees:100}),{payment:1000,total:12100,interest:0,creditCost:100});assert.ok(p.loanProjection({principal:12000,annualRate:6,months:36}).interest>0)});

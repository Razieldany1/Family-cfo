'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('net worth separates dependent assets and negative accounts',()=>{const profile={accounts:[{id:'a'},{id:'b'},{id:'c',role:'dependent'}],earmarks:[{accountId:'a',cents:100}],externalPositions:[{kind:'asset',cents:500},{kind:'debt',cents:200}]};assert.deepEqual(p.financialPosition(profile,{a:1000,b:-100,c:300}),{financialAssets:1000,realAssets:500,liabilities:300,dependentAssets:300,netWorth:1200})});
test('emergency coverage and contribution timeline',()=>{assert.deepEqual(p.emergencyMetrics(300000,100000,8,50000),{target:800000,gap:500000,coverage:3,completion:.375,months:10});assert.equal(p.emergencyMetrics(0,100,6,0).months,null)});

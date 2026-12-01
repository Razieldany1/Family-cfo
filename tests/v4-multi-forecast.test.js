'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),f=require('../js/forecast');
test('multi-account forecast preserves internal transfers and reserves',()=>{
 const x=f.projectAccounts({balances:{a:10000,b:5000,c:0},operatingIds:['a','b'],earmarks:{a:2000},start:'2026-12-01',end:'2026-12-03',reserveCents:3000,events:[{date:'2026-12-02',from:'a',to:'b',cents:4000},{date:'2026-12-03',from:'b',to:'c',cents:6000}]});
 assert.equal(x.openingCents,13000);assert.equal(x.days[0].freeCents,13000);assert.equal(x.minimumCents,7000);assert.equal(x.availableCents,4000);assert.deepEqual(x.closingBalances,{a:6000,b:3000,c:6000});
});
test('empty configuration is valid and unknown account rejected',()=>{
 const o={balances:{},operatingIds:[],events:[],start:'2026-12-01',end:'2026-12-02'};
 assert.equal(f.projectAccounts(o).minimumCents,0);
 assert.throws(()=>f.projectAccounts({...o,events:[{date:'2026-12-02',to:'unknown',cents:100}]}));
});

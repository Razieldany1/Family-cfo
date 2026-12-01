'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('classified liquidity does not duplicate virtual reservations',()=>{
 const s=p.emptyProfile();s.accounts=[{id:'a',type:'checking'},{id:'b',type:'investment'},{id:'c'}];
 p.setEarmark(s,{id:'e',name:'Goal',accountId:'a',cents:10000},50000);
 assert.deepEqual(p.liquiditySummary(s,{a:50000,b:20000,c:3000}),{totalCents:73000,reservedCents:10000,freeCents:40000,shortfallCents:0,unclassifiedCents:3000,illiquidCents:20000});
 assert.throws(()=>p.liquiditySummary(s,{a:50000,b:20000}));
});

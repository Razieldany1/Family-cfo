'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('earmarks reserve existing balance without creating money',()=>{
 const s=p.migrateLegacy({accounts:[{id:'a',name:'A',opening:5000}],transactions:[]});
 p.setEarmark(s.universalProfile,{id:'e',accountId:'a',name:'Goal',cents:100000},500000);
 assert.deepEqual(p.earmarkSummary(s.universalProfile,'a',500000),{balanceCents:500000,reservedCents:100000,freeCents:400000,shortfallCents:0});
 assert.equal(s.accounts[0].opening,5000);assert.equal(s.transactions.length,0);
 assert.throws(()=>p.setEarmark(s.universalProfile,{id:'f',accountId:'a',name:'Other',cents:400001},500000));
 assert.equal(p.earmarkSummary(s.universalProfile,'a',50000).shortfallCents,50000);
});

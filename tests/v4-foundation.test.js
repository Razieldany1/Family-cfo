'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const ledger=require('../js/ledger.js');
const analytics=require('../js/analytics.js');
test('reject impossible dates in financial periods',()=>{
 for(const date of ['2026-02-29','2026-02-31','2026-04-31']){
  assert.throws(()=>ledger.financialKey(date));
  assert.equal(analytics.periodOf(date),'');
 }
 assert.equal(ledger.financialKey('2028-02-29'),'2028-03');
 assert.throws(()=>ledger.financialRange('2026-13'));
});
test('observed average is separate from full window average',()=>{
 const state={transactions:[{id:'a',date:'2026-11-10',type:'expense',amount:90,category:'Test'}]};
 const a=analytics.averages(state,'2026-11')[0];
 assert.equal(a.avgExpense,30);
 assert.equal(a.avgObservedExpense,90);
 assert.equal(a.complete,false);
 assert.equal(analytics.averages({transactions:[]},'2026-11')[0].avgObservedExpense,null);
});

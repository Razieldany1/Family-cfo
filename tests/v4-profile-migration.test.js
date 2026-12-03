'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const p=require('../js/profile.js');
const ledger=require('../js/ledger.js');
test('migration preserves all original ledger fields and balances',()=>{
 const old={accounts:[{id:'free',name:'Custom',opening:100},{id:'emergency',name:'Reserve',opening:20,goal:{target:500,monthly:10}}],transactions:[{id:'t1',type:'transfer',from:'free',to:'emergency',date:'2026-11-27',amount:10}],planning:{cycleDay:27}};
 const original=structuredClone(old),next=p.migrateLegacy(old);
 assert.deepEqual(old,original);
 assert.deepEqual(next.accounts,old.accounts);
 assert.deepEqual(next.transactions,old.transactions);
 for(const a of old.accounts)assert.equal(ledger.balanceAt(next.accounts,next.transactions,a.id),ledger.balanceAt(old.accounts,old.transactions,a.id));
 assert.equal(next.universalProfile.cycleDay,27);
 assert.equal(next.universalProfile.goals[0].accountId,'emergency');
 assert.deepEqual(p.migrateLegacy(next),next);
});
test('migration rejects duplicate account IDs',()=>{
 assert.throws(()=>p.migrateLegacy({accounts:[{id:'a'},{id:'a'}],transactions:[]}));
});

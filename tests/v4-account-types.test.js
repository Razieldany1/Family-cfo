'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('classification is explicit and preserves ledger',()=>{
 const s=p.migrateLegacy({accounts:[{id:'a',name:'Example',opening:10}],transactions:[]});
 p.setAccountType(s.universalProfile,'a','investment');
 assert.equal(p.syncLedger(s).accounts[0].type,'investment');
 assert.equal(s.accounts[0].opening,10);
 assert.throws(()=>p.setAccountType(s.universalProfile,'a','invalid'));
 assert.throws(()=>p.setAccountType(s.universalProfile,'missing','cash'));
});

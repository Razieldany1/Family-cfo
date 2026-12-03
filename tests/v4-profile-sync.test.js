'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('ledger synchronization preserves owner and role and adds arbitrary accounts',()=>{
 const s=p.migrateLegacy({accounts:[{id:'free',name:'Old',opening:10}],transactions:[]});
 s.universalProfile.people.push({id:'person-x'});s.universalProfile.accounts[0].ownerId='person-x';
 s.accounts[0].name='New';s.accounts.push({id:'custom-1',name:'Custom',opening:0});
 const next=p.syncLedger(s);
 assert.equal(next.accounts[0].name,'New');assert.equal(next.accounts[0].ownerId,'person-x');assert.equal(next.accounts[0].role,'operating');assert.equal(next.accounts[1].id,'custom-1');assert.equal(s.universalProfile.accounts[0].name,'Old');
});

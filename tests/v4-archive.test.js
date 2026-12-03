'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('archive preserves account and rejects nonzero or legacy protected accounts',()=>{
 const s=p.migrateLegacy({accounts:[{id:'a',name:'A',opening:0},{id:'free',name:'B',opening:0}],transactions:[]});
 assert.throws(()=>p.setAccountArchived(s.universalProfile,'a',true,1));
 assert.throws(()=>p.setAccountArchived(s.universalProfile,'free',true,0));
 p.setAccountArchived(s.universalProfile,'a',true,0);
 assert.equal(p.syncLedger(s).accounts[0].status,'archived');
 p.setAccountArchived(s.universalProfile,'a',false,0);
 assert.equal(s.universalProfile.accounts[0].status,'active');
});

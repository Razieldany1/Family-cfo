'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('household supports arbitrary members and optional account owners',()=>{
 const s=p.emptyProfile();for(let i=0;i<5;i++)s.people.push({id:'p'+i,name:'Member '+i});
 s.accounts.push({id:'a',ownerId:'p4'},{id:'b',ownerId:null});assert.ok(p.validateReferences(s));
 s.people.pop();assert.throws(()=>p.validateReferences(s));s.accounts[0].ownerId=null;assert.ok(p.validateReferences(s));
});

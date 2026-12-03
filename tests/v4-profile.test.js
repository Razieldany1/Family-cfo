'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const p=require('../js/profile.js');
test('new profile has no predefined people, accounts or amounts',()=>{
 const s=p.emptyProfile();assert.deepEqual(s.accounts,[]);assert.deepEqual(s.people,[]);assert.deepEqual(s.incomeRules,[]);assert.ok(p.validateReferences(s));
});
test('custom cycles preserve legacy day 27 and support solar months',()=>{
 assert.equal(p.periodOf('2026-11-27',27),'2026-12');
 assert.deepEqual(p.periodRange('2026-12',27),{start:'2026-11-27',end:'2026-12-26'});
 assert.deepEqual(p.periodRange('2028-02',1),{start:'2028-02-01',end:'2028-02-29'});
});
test('month-end cycles clamp without gaps',()=>{
 assert.deepEqual(p.periodRange('2028-03',31),{start:'2028-02-29',end:'2028-03-30'});
 assert.equal(p.periodOf('2028-02-29',31),'2028-03');
 assert.deepEqual(p.periodRange('2027-01',27),{start:'2026-12-27',end:'2027-01-26'});
});
test('arbitrary IDs and renamed labels preserve references',()=>{
 const s=p.emptyProfile();s.people.push({id:'p1'},{id:'p2'},{id:'p3'});
 s.accounts.push({id:'a7',ownerId:'p3',name:'Custom'});
 s.goals.push({id:'g1',accountId:'a7'});s.accounts[0].name='Renamed';
 assert.ok(p.validateReferences(s));s.accounts=[];assert.throws(()=>p.validateReferences(s));
});

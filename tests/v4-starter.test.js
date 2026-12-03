'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('starter profiles have no mandatory children or goals',()=>{
 for(const mode of ['personal','family','custom']){
  const s=p.createStarter(mode,'My account');
  assert.equal(s.accounts.length,mode==='custom'?0:1);
  assert.equal(s.people.length,0);assert.equal(s.goals.length,0);assert.ok(p.validateReferences(s));
 }
 assert.throws(()=>p.createStarter('personal',''));
});

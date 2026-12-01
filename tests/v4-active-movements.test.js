'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('new movements reject archived or missing accounts',()=>{
 const s=p.emptyProfile();s.accounts=[{id:'a',status:'active'},{id:'b',status:'archived'}];
 assert.ok(p.assertActiveMovement(s,{type:'income',to:'a'}));
 assert.throws(()=>p.assertActiveMovement(s,{type:'transfer',from:'a',to:'b'}));
 assert.throws(()=>p.assertActiveMovement(s,{type:'expense',from:'missing'}));
 assert.throws(()=>p.assertActiveMovement(s,{type:'income',to:''}));
});

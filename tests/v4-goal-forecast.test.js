'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),f=require('../js/forecast');
test('goal allocations use arbitrary accounts and net receipts',()=>{
 const accounts=[{id:'a'},{id:'b',name:'Goal',goal:{monthly:100}}];
 const transactions=[{type:'transfer',date:'2027-02-01',from:'a',to:'b',amount:40},{type:'transfer',date:'2027-02-02',from:'b',to:'a',amount:10}];
 const [e]=f.goalAllocationEvents('2027-02',accounts,transactions,31,'a');
 assert.equal(e.amount,70);assert.equal(e.date,'2027-02-28');assert.equal(e.from,'a');assert.equal(e.to,'b');
});

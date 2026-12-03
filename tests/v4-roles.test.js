'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile');
test('roles support arbitrary accounts and any number of dependents',()=>{
 const s=p.emptyProfile();s.accounts=['a','b','c','d'].map(id=>({id}));
 for(const id of ['a','b','c'])p.setAccountRole(s,id,'dependent');
 p.setAccountRole(s,'d','reserve');
 assert.deepEqual(p.roleBalances(s,{a:100,b:200,c:300,d:400}),{operating:0,reserve:400,dependent:600,cash:0,other:0});
 assert.throws(()=>p.setAccountRole(s,'a','invalid'));
});

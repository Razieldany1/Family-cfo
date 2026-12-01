'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),m=require('../js/migration'),p=require('../js/profile');
test('backup migration preserves profile references and balances',()=>{
 const s=p.migrateLegacy({schemaVersion:2,accounts:[{id:'old',name:'A',opening:100}],transactions:[],deadlines:[]});
 p.setEarmark(s.universalProfile,{id:'e',name:'Goal',accountId:'old',cents:1000},10000);
 const x=m.prepare(s,{old:'child_1'},()=>true);
 assert.equal(x.state.universalProfile.earmarks[0].accountId,'child_1');
 assert.equal(x.state.universalProfile.accounts[0].id,'child_1');
 assert.ok(p.validateReferences(x.state.universalProfile));
 assert.equal(x.report.total,10000);
 assert.equal(s.accounts[0].id,'old');
});

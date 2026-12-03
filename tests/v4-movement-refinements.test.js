'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),FamilyProfile=require('../js/profile');
const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
test('remembered account is reused only while active and transfer destination is not guessed',()=>{
 const state={accounts:[{id:'bank'},{id:'cash'},{id:'archived'}],universalProfile:{accounts:[{id:'bank'},{id:'cash'},{id:'archived',status:'archived'}]}};
 const ctx={state,FamilyProfile,operatingAccountIds:()=>['bank']};
 vm.runInNewContext(app.slice(app.indexOf('function preferredAccount('),app.indexOf('function quickCategoriesFor(')),ctx);
 assert.equal(ctx.preferredAccount('expense','from'),'bank');
 assert.equal(ctx.preferredAccount('transfer','to'),'');
 ctx.rememberQuickAccounts({type:'expense',from:'cash',to:''});
 assert.equal(ctx.preferredAccount('expense','from'),'cash');
 assert.equal(ctx.preferredAccount('income','to'),'bank');
 state.universalProfile.accounts[1].status='archived';
 assert.equal(ctx.preferredAccount('expense','from'),'bank');
});
test('undo removes just the last recorded movement and restores on persistence error',async()=>{
 const state={transactions:[{id:'a'},{id:'b'}],analysis:{accruals:{b:{months:2}}}};
 let refreshed=0,fail=true,allowed=true;
 const ctx={state,lastQuickId:'b',undoBusy:false,validateCashChange:()=>allowed,save:async()=>{if(fail)throw Error('test failure')},alert(){}};
 vm.runInNewContext(app.slice(app.indexOf('async function undoQuickMovement('),app.indexOf("let movementFeedback=")),ctx);
 await ctx.undoQuickMovement(()=>refreshed++);assert.equal(state.transactions.length,2);assert.equal(state.analysis.accruals.b.months,2);assert.equal(ctx.lastQuickId,'b');
 fail=false;allowed=false;await ctx.undoQuickMovement(()=>refreshed++);assert.equal(state.transactions.length,2);
 allowed=true;await ctx.undoQuickMovement(()=>refreshed++);assert.equal(state.transactions.length,1);assert.equal(state.transactions[0].id,'a');assert.equal(state.analysis.accruals.b,undefined);assert.equal(ctx.lastQuickId,null);assert.equal(refreshed,1);
});
test('direct edit retains the transaction identity and checks cash ledger before saving',()=>{
 assert.match(app,/id:editing\?\.id\|\|uid\(\)/);
 assert.match(app,/validateCashChange\(t,editing\?\.id\?\?null\)/);
 assert.match(app,/editing\?previousTx\.map\(x=>x\.id===t\.id\?t:x\)/);
 assert.match(app,/data-edit-movement/);
});

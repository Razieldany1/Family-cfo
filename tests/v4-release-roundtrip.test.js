const test=require('node:test'),assert=require('node:assert/strict'),p=require('../js/profile'),l=require('../js/ledger'),m=require('../js/migration'),crypto=require('node:crypto').webcrypto;
test('legacy ledger survives universal migration and encrypted export/import',async()=>{
 const old={version:1,schemaVersion:2,accounts:[{id:'free',name:'Bank',opening:1000},{id:'emergency',name:'Reserve',opening:300},{id:'child_1',name:'Child',opening:200}],transactions:[{id:'t1',type:'transfer',from:'free',to:'emergency',amount:100,date:'2026-11-27'},{id:'t2',type:'expense',from:'free',to:'',amount:25.50,date:'2026-11-28'}],deadlines:[],budget:[],allocations:[],incomeMonthly:0,planning:{cycleDay:27}};
 const next=p.migrateLegacy(old),envelope=await p.encryptBackup(next,'synthetic-test-password',crypto),decoded=await p.decryptBackup(envelope,'synthetic-test-password',crypto),restored=m.prepare(decoded,{},()=>true).state;
 assert.deepEqual(restored.transactions,old.transactions);
 assert.equal(restored.universalProfile.cycleDay,27);
 for(const a of old.accounts)assert.equal(l.balanceAt(restored.accounts,restored.transactions,a.id),l.balanceAt(old.accounts,old.transactions,a.id));
 assert.ok(p.validateReferences(restored.universalProfile));
});

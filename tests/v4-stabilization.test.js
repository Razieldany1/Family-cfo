'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),FamilyProfile=require('../js/profile'),forecast=require('../js/forecast');
const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
test('fund and legacy budget edits synchronize without modifying movements or opening balances',()=>{
 const state={accounts:[{id:'emergency',name:'Reserve',opening:200,goal:{target:6000,monthly:100}},{id:'insurance',goal:{monthly:30}},{id:'tax',goal:{monthly:10}}],allocations:[['Fondo emergenza',100],['Fondo auto complessivo',40]],transactions:[{id:'example'}],universalProfile:{accounts:[{id:'emergency',role:'reserve'}],emergencyPlan:{essential:100000,months:6,contribution:10000,syncGoal:true}}};
 const ctx={state};vm.runInNewContext(app.slice(app.indexOf('function syncFundPlanning('),app.indexOf('function funds(){')),ctx);
 const a=state.accounts[0];a.goal={target:7000,monthly:150};ctx.syncFundPlanning(a,{target:6000,monthly:100});assert.equal(state.allocations[0][1],150);assert.equal(state.universalProfile.emergencyPlan.months,7);
 state.allocations[0][1]=175;state.allocations[1][1]=80;ctx.syncLegacyBudgetGoals();assert.equal(a.goal.monthly,175);assert.equal(state.universalProfile.emergencyPlan.contribution,17500);assert.equal(state.accounts[1].goal.monthly,60);assert.equal(state.accounts[2].goal.monthly,20);assert.equal(a.opening,200);assert.equal(state.transactions.length,1);
});
test('grouped legacy forecasts cannot exceed the configured total at cent precision',()=>{
 const accounts=[{id:'free'},{id:'insurance',goal:{monthly:1}},{id:'tax',goal:{monthly:1}},{id:'maintenance',goal:{monthly:1}},{id:'car',goal:{monthly:1}}];
 const x=forecast.allocationEvents('2027-01',accounts,[],28,[['Fondo auto complessivo',0.02]]);
 assert.equal(x.reduce((n,e)=>n+Math.round(e.amount*100),0),2);
});
test('profile goal metadata follows ledger without changing original input',()=>{
 const state=FamilyProfile.migrateLegacy({accounts:[{id:'emergency',name:'Reserve',opening:0,goal:{target:2000,monthly:50}}],transactions:[]});
 state.accounts[0].goal.monthly=80;const next=FamilyProfile.syncLedger(state);
 assert.equal(next.goals[0].monthly,80);assert.equal(state.universalProfile.goals[0].monthly,50);
});
test('backup validation rejects inconsistent income references and fractional cents',()=>{
 const ctx={FamilyProfile,isISODate:d=>d==='2027-01-03'};vm.runInNewContext(app.slice(app.indexOf('function valid(o){'),app.indexOf('function download(',app.indexOf('function valid(o){'))),ctx);
 const state=FamilyProfile.migrateLegacy({version:1,accounts:[{id:'free',name:'Bank',opening:0}],transactions:[{id:'t',type:'income',date:'2027-01-03',amount:123.45,to:'free',from:'',forecastRuleId:'r'}],budget:[],allocations:[],deadlines:[],incomeMonthly:0});
 state.universalProfile.incomeRules.push({id:'r',label:'Income',accountId:'free',amount:123.45,day:3,month:1,year:2027,enabled:true});
 assert.equal(ctx.valid(state),true);state.transactions[0].amount=123.456;assert.equal(ctx.valid(state),false);state.transactions[0].amount=123.45;state.transactions[0].forecastRuleId='missing';assert.equal(ctx.valid(state),false);
});

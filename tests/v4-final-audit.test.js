'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),a=require('../js/analytics'),f=require('../js/forecast');
test('custom account roles classify net savings without treating transfers as expenses',()=>{
 const state={universalProfile:{cycleDay:27,accounts:[{id:'bank',role:'operating'},{id:'reserve',role:'reserve'},{id:'kid',role:'dependent'}]},transactions:[{id:'1',date:'2027-01-28',type:'transfer',from:'bank',to:'reserve',amount:500},{id:'2',date:'2027-01-29',type:'transfer',from:'bank',to:'kid',amount:100},{id:'3',date:'2027-01-30',type:'transfer',from:'reserve',to:'bank',amount:50}]};
 const x=a.summarize(state,'2027-02');assert.equal(x.saved,550);assert.equal(x.expense,0);
});
test('combined December receipt and annual bonuses respect financial month boundaries',()=>{
 const rules=[{id:'salary',enabled:true,accountId:'a',amount:1600,day:27,skipPeriods:['2026-12']},{id:'combined',enabled:true,accountId:'a',month:12,year:2026,amount:2950,day:15},{id:'bonus',enabled:true,accountId:'a',month:12,amount:1350,day:15,skipPeriods:['2026-12']},{id:'summer',enabled:true,accountId:'a',month:6,amount:1350,day:27}];
 const events=p=>f.annualIncomeEvents(p,[],rules);
 assert.equal(events('2026-12').reduce((s,e)=>s+e.amount,0),2950);
 assert.equal(a.periodOf(events('2027-01')[0].date),'2027-02');
 assert.equal(events('2027-06').reduce((s,e)=>s+e.amount,0),2950);
 assert.equal(events('2027-12').reduce((s,e)=>s+e.amount,0),2950);
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('compact dashboard preserves totals, single budget section and guarded forecast',()=>{
 const app=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
 const state={accounts:[{id:'emergency',goal:{target:8000}}],forecast:{horizon:365,expensesEnabled:true}};
 let html='';const ctx={state,ensureV24(){},freeTotal:()=>1250.25,operatingBreakdown:()=>({bank:1100.25,cash:150}),familyAssets:()=>4000,childrenAssets:()=>({total:4500}),sum:x=>x.reduce((a,b)=>a+b,0),bal:()=>3000,forecastCalculate:()=>({reserve:300,available:42.50,shortfall:0}),month:()=> '2026-12',reportData:()=>({income:2000.75,expense:650.25,expenseCats:{}}),financialRange:()=>({start:'2026-11-27',end:'2026-12-26'}),savingMetrics:()=>({actual:500,planned:700}),fmtDate:x=>x,euro:x=>Number(x).toFixed(2)+' €',layout:x=>{html=x},$:()=>null,window:{},currentFinancial:()=> '2026-12',budgetAnalysis:()=>({monthly:100}),esc:String};
 for(const fn of ['prudentDashboardCard','universalLiquidityCard','netWorthCard','emergencyPlanCard','earmarkDashboardCard','deadlineSlides','temporalChart','expenseDonut','deadlineCoverageCard','forecastCard','financeInsightsCard'])ctx[fn]=()=> '';
 const code=app.slice(app.indexOf('function dashboard(){'),app.indexOf('const EXTRA_INCOME'));
 vm.runInNewContext(code+';dashboard()',ctx);
 for(const value of ['1250.25','1100.25','150.00','950.25','42.50','5000.00','1350.50'])assert.ok(html.includes(value),value);
 assert.equal((html.match(/Bilancio del mese/g)||[]).length,1);
 state.forecast.expensesEnabled=false;vm.runInNewContext(code+';dashboard()',ctx);assert.ok(!html.includes('42.50'));
});

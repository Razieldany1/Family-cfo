'use strict';
(function(root){
 function emptyProfile({locale='it-IT',currency='EUR',country='IT',cycleDay=1}={}){
  if(!Number.isInteger(cycleDay)||cycleDay<1||cycleDay>31)throw Error('Giorno ciclo non valido');
  if(!/^[A-Z]{3}$/.test(currency))throw Error('Valuta non valida');
  return {version:1,locale,currency,country,cycleDay,people:[],accounts:[],goals:[],incomeRules:[],categories:[]};
 }
 function iso(y,m,d){return new Date(Date.UTC(y,m-1,d)).toISOString().slice(0,10)}
 function start(y,m,day){return iso(y,m,Math.min(day,new Date(Date.UTC(y,m,0)).getUTCDate()))}
 function periodOf(date,day=1){
  if(!Number.isInteger(day)||day<1||day>31||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Data o ciclo non valido');
  const parsed=new Date(date+'T12:00:00Z');
  if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)throw Error('Data inesistente');
  const y=parsed.getUTCFullYear(),m=parsed.getUTCMonth()+1;
  if(day===1)return date.slice(0,7);
  return date>=start(y,m,day)?iso(y,m+1,1).slice(0,7):date.slice(0,7);
 }
 function periodRange(key,day=1){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(key)||!Number.isInteger(day)||day<1||day>31)throw Error('Periodo non valido');
  const [y,m]=key.split('-').map(Number);
  const first=day===1?start(y,m,1):start(y,m-1,day);
  const next=day===1?start(y,m+1,1):start(y,m,day);
  const end=new Date(next+'T00:00:00Z');end.setUTCDate(end.getUTCDate()-1);
  return {start:first,end:end.toISOString().slice(0,10)};
 }
 const accountTypes=['unspecified','checking','savings','cash','investment','pension','other'];
 function setAccountType(profile,id,type){
  if(!accountTypes.includes(type))throw Error('Tipologia non valida');
  const account=profile.accounts.find(a=>a.id===id);
  if(!account)throw Error('Conto inesistente');
  account.type=type;
 }
 function setAccountArchived(profile,id,archived,balance){
  const a=profile.accounts.find(x=>x.id===id);
  if(!a)throw Error('Conto inesistente');
  if(archived){
   if(!Number.isFinite(balance)||Math.round(balance*100)!==0)throw Error('Azzerare il saldo prima di archiviare');
   if(['operating','reserve','dependent','cash'].includes(a.role)||['insurance','tax','maintenance','car','clima'].includes(id))throw Error('Conto ancora utilizzato dal motore precedente');
   if((profile.earmarks||[]).some(e=>e.accountId===id)||profile.goals.some(g=>g.accountId===id)||profile.incomeRules.some(r=>r.accountId===id))throw Error('Conto collegato a obiettivi o entrate');
  }
  a.status=archived?'archived':'active';
 }
 function isActiveAccount(profile,id){
  return !!profile.accounts.find(a=>a.id===id&&a.status!=='archived');
 }
 function assertActiveMovement(profile,t){
  for(const id of [t.from,t.to].filter(Boolean))if(!isActiveAccount(profile,id))throw Error('Conto archiviato o inesistente');
  if((t.type==='expense'||t.type==='transfer')&&!t.from)throw Error('Origine mancante');
  if((t.type==='income'||t.type==='transfer')&&!t.to)throw Error('Destinazione mancante');
  return true;
 }
 function earmarkSummary(profile,accountId,balanceCents){
  if(!Number.isSafeInteger(balanceCents))throw Error('Saldo non valido');
  const reserved=(profile.earmarks||[]).filter(e=>e.accountId===accountId).reduce((sum,e)=>sum+e.cents,0);
  return {balanceCents,reservedCents:reserved,freeCents:balanceCents-reserved,shortfallCents:Math.max(0,reserved-Math.max(0,balanceCents))};
 }
 function setEarmark(profile,item,balanceCents){
  if(!isActiveAccount(profile,item.accountId)||typeof item.id!=='string'||!item.id.trim()||typeof item.name!=='string'||!item.name.trim()||!Number.isSafeInteger(item.cents)||item.cents<0)throw Error('Accantonamento non valido');
  const next=[...(profile.earmarks||[]).filter(e=>e.id!==item.id),{...item}];
  const summary=earmarkSummary({...profile,earmarks:next},item.accountId,balanceCents);
  if(summary.reservedCents>Math.max(0,balanceCents))throw Error('Liquidità insufficiente');
  profile.earmarks=next;
 }
 function liquiditySummary(profile,balances){
  const result={totalCents:0,reservedCents:0,freeCents:0,shortfallCents:0,unclassifiedCents:0,illiquidCents:0};
  for(const a of profile.accounts){
   const cents=balances[a.id];
   if(!Number.isSafeInteger(cents))throw Error('Saldo mancante o non valido');
   result.totalCents+=cents;
   if(['checking','savings','cash'].includes(a.type)){
    const x=earmarkSummary(profile,a.id,cents);
    result.reservedCents+=x.reservedCents;result.freeCents+=x.freeCents;result.shortfallCents+=x.shortfallCents;
   }else if(['investment','pension'].includes(a.type))result.illiquidCents+=cents;
   else result.unclassifiedCents+=cents;
  }
  return result;
 }
 function setAccountRole(profile,id,role){
  if(!['operating','reserve','dependent','cash','other'].includes(role))throw Error('Finalità non valida');
  const a=profile.accounts.find(x=>x.id===id);
  if(!a)throw Error('Conto inesistente');
  a.role=role;
 }
 function roleBalances(profile,balances){
  const out={operating:0,reserve:0,dependent:0,cash:0,other:0};
  for(const a of profile.accounts){
   const v=balances[a.id];if(!Number.isSafeInteger(v))throw Error('Saldo non valido');
   const role=Object.prototype.hasOwnProperty.call(out,a.role)?a.role:'other';
   out[role]+=v;
  }
  return out;
 }
 function createStarter(mode,name=''){
  if(!['personal','family','custom'].includes(mode))throw Error('Profilo non valido');
  const profile=emptyProfile();
  if(mode!=='custom'){
   if(typeof name!=='string'||!name.trim())throw Error('Nome conto richiesto');
   profile.accounts.push({id:'starter-operating',name:name.trim(),type:'checking',role:'operating',ownerId:null,status:'active'});
  }
  return profile;
 }
 function validateReferences(profile){
  const sets={};
  for(const key of ['people','accounts','goals','incomeRules','categories']){
   if(!Array.isArray(profile[key]))throw Error('Elenco non valido: '+key);
   sets[key]=new Set();
   for(const item of profile[key]){
    if(typeof item.id!=='string'||!item.id.trim()||sets[key].has(item.id))throw Error('ID non valido o duplicato: '+key);
    sets[key].add(item.id);
   }
  }
  for(const a of profile.accounts)if(a.ownerId!=null&&!sets.people.has(a.ownerId))throw Error('Titolare inesistente');
  for(const g of profile.goals)if(!sets.accounts.has(g.accountId))throw Error('Conto obiettivo inesistente');
  for(const r of profile.incomeRules){if(!sets.accounts.has(r.accountId))throw Error('Conto entrata inesistente');if(typeof r.label!=='string'||!r.label.trim()||!Number.isFinite(r.amount)||r.amount<=0||!Number.isSafeInteger(Math.round(r.amount*100))||!Number.isInteger(r.day)||r.day<1||r.day>31||(r.month!=null&&(!Number.isInteger(r.month)||r.month<1||r.month>12))||(r.year!=null&&(!Number.isInteger(r.year)||r.year<2000||r.year>9999))||(r.skipPeriods!==undefined&&(!Array.isArray(r.skipPeriods)||r.skipPeriods.some(x=>typeof x!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(x)))))throw Error('Regola entrata non valida');}
  const nonnegative=v=>Number.isSafeInteger(v)&&v>=0;
  const named=v=>typeof v==='string'&&v.trim().length>0;
  const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
  if(!Number.isInteger(profile.cycleDay)||profile.cycleDay<1||profile.cycleDay>31)throw Error('Calendario non valido');
  for(const key of ['earmarks','externalPositions','capitalPlans','positionHistory'])if(profile[key]!==undefined&&!Array.isArray(profile[key]))throw Error('Elenco non valido: '+key);
  for(const key of ['externalPositions','capitalPlans']){
   const ids=new Set();for(const x of profile[key]||[]){if(!x||!named(x.id)||ids.has(x.id)||!named(x.name))throw Error('Elemento non valido: '+key);ids.add(x.id);
    if(key==='externalPositions'&&(!nonnegative(x.cents)||!date(x.date)||!['asset','debt'].includes(x.kind)))throw Error('Posizione non valida');
    if(key==='capitalPlans'){if(x.ownerId!=null&&!sets.people.has(x.ownerId)||!['investment','pension','goal'].includes(x.kind))throw Error('Piano non valido');capitalProjection(x)}
   }
  }
  if(profile.emergencyPlan){const x=profile.emergencyPlan;if(!nonnegative(x.essential)||!nonnegative(x.contribution)||!Number.isInteger(x.months)||x.months<1||x.months>60)throw Error('Piano emergenza non valido')}
  const dates=new Set();for(const x of profile.positionHistory||[]){if(!x||!date(x.date)||dates.has(x.date)||!['financialAssets','realAssets','liabilities','dependentAssets','netWorth'].every(k=>Number.isSafeInteger(x[k])))throw Error('Storico non valido');dates.add(x.date)}
  const earmarkIds=new Set();
  for(const e of profile.earmarks||[]){
   if(typeof e.id!=='string'||!e.id.trim()||earmarkIds.has(e.id)||!sets.accounts.has(e.accountId)||!Number.isSafeInteger(e.cents)||e.cents<0)throw Error('Accantonamento non valido');
   earmarkIds.add(e.id);
  }
  return true;
 }
 function migrateLegacy(state){
  if(!state||!Array.isArray(state.accounts)||!Array.isArray(state.transactions))throw Error('Stato precedente non valido');
  const copy=JSON.parse(JSON.stringify(state));
  if(copy.universalProfile){validateReferences(copy.universalProfile);return copy;}
  const p=emptyProfile({cycleDay:copy.planning?.cycleDay??27});
  const roles={free:'operating',emergency:'reserve',child_1:'dependent',child_2:'dependent',cash:'cash'};
  p.accounts=copy.accounts.map(a=>({id:a.id,name:a.name,role:roles[a.id]||'other',ownerId:null,status:'active'}));
  p.goals=copy.accounts.filter(a=>a.goal&&(a.goal.target!=null||Number(a.goal.monthly)>0)).map(a=>({id:'legacy-goal:'+a.id,accountId:a.id,target:a.goal.target??null,monthly:a.goal.monthly??0}));
  validateReferences(p);
  copy.universalProfile=p;
  return copy;
 }
 function syncLedger(state){
  const p=state.universalProfile;
  if(!p)throw Error('Profilo mancante');
  const previous=new Map(p.accounts.map(a=>[a.id,a]));
  const roles={free:'operating',emergency:'reserve',child_1:'dependent',child_2:'dependent',cash:'cash'};
  const accounts=state.accounts.map(a=>({...previous.get(a.id),id:a.id,name:a.name,role:previous.get(a.id)?.role||roles[a.id]||'other',ownerId:previous.get(a.id)?.ownerId??null,status:previous.get(a.id)?.status||'active'}));
  const priorGoals=new Map(p.goals.map(g=>[g.accountId,g]));
  const goals=state.accounts.filter(a=>a.goal&&(a.goal.target!=null||Number(a.goal.monthly)>0)).map(a=>({...priorGoals.get(a.id),id:priorGoals.get(a.id)?.id||'ledger-goal:'+a.id,accountId:a.id,target:a.goal.target??null,monthly:a.goal.monthly??0}));
  const next={...p,accounts,goals};
  validateReferences(next);
  return next;
 }
 function financialPosition(profile,balances){
  const out={financialAssets:0,realAssets:0,liabilities:0,dependentAssets:0,netWorth:0};
  for(const a of profile.accounts){const v=balances[a.id];if(!Number.isSafeInteger(v))throw Error('Saldo non valido');if(a.role==='dependent'){out.dependentAssets+=v;continue}if(v>=0)out.financialAssets+=v;else out.liabilities-=v}
  for(const item of profile.externalPositions||[]){if(!Number.isSafeInteger(item.cents)||item.cents<0||!['asset','debt'].includes(item.kind))throw Error('Posizione non valida');if(item.kind==='asset')out.realAssets+=item.cents;else out.liabilities+=item.cents}
  out.netWorth=out.financialAssets+out.realAssets-out.liabilities;return out;
 }
 function emergencyMetrics(balance,essentialMonthly,targetMonths,monthlyContribution){
  if(![balance,essentialMonthly,targetMonths,monthlyContribution].every(Number.isFinite)||essentialMonthly<0||targetMonths<0||monthlyContribution<0)throw Error('Parametri non validi');
  const target=Math.round(essentialMonthly*targetMonths),gap=Math.max(0,target-balance);
  return {target,gap,coverage:essentialMonthly>0?Math.max(0,balance)/essentialMonthly:null,completion:target>0?Math.max(0,Math.min(1,balance/target)):null,months:gap===0?0:monthlyContribution>0?Math.ceil(gap/monthlyContribution):null};
 }
 function controlMetrics({income,expenses,essential,commitments,liquid,reserve,debtPayments=0}){
  if(![income,expenses,essential,commitments,liquid,reserve,debtPayments].every(Number.isSafeInteger)||[income,expenses,essential,commitments,reserve,debtPayments].some(v=>v<0))throw Error('Parametri non validi');
  return {margin:income-expenses,plannedMargin:income-essential-commitments-debtPayments,savingsRate:income>0?(income-expenses)/income:null,debtRatio:income>0?debtPayments/income:null,runway:essential>0?Math.max(0,liquid)/essential:null,available:Math.max(0,liquid-reserve)};
 }
 function stressScenario({income,essential,commitments,liquid,months,incomeLoss,expenseIncrease,shock}){
  if(![income,essential,commitments,liquid,months,incomeLoss,expenseIncrease,shock].every(Number.isFinite)||income<0||essential<0||commitments<0||!Number.isInteger(months)||months<1||months>60||incomeLoss<0||incomeLoss>100||expenseIncrease<0||shock<0)throw Error('Scenario non valido');
  const monthly=Math.round(income*(1-incomeLoss/100))-Math.round(essential*(1+expenseIncrease/100))-commitments;
  const opening=liquid-shock,closing=opening+monthly*months,minimum=Math.min(opening,closing);
  return {monthly,opening,closing,minimum,shortfall:Math.max(0,-minimum),monthsCovered:opening<0?0:monthly<0?Math.floor(opening/-monthly):null};
 }
 function recordPositionSnapshot(profile,date,position){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date||!['financialAssets','realAssets','liabilities','dependentAssets','netWorth'].every(k=>Number.isSafeInteger(position[k])))throw Error('Rilevazione non valida');
  profile.positionHistory=[...(profile.positionHistory||[]).filter(x=>x.date!==date),{date,...position}].sort((a,b)=>a.date.localeCompare(b.date));
 }
 function investmentCapacity({operating,minimum,plannedMargin,emergencyGap,forecastShortfall}){
  if(![operating,minimum,plannedMargin,emergencyGap,forecastShortfall].every(Number.isSafeInteger)||[minimum,emergencyGap,forecastShortfall].some(x=>x<0))throw Error('Parametri non validi');
  const surplus=Math.max(0,operating-minimum);
  return {surplus,monthly:emergencyGap>0||forecastShortfall>0?0:Math.max(0,Math.min(surplus,plannedMargin))};
 }
 function capitalProjection({capital,monthly,years,annualReturn,inflation=0,annualCost=0,tax=0}){
 if(![capital,monthly,years,annualReturn,inflation,annualCost,tax].every(Number.isFinite)||capital<0||monthly<0||years<0||years>80||annualReturn<=-100||inflation<=-100||annualCost<0||annualCost>=100||tax<0||tax>100)throw Error('Parametri non validi');
 const n=Math.round(years*12),r=Math.pow((1+annualReturn/100)*(1-annualCost/100),1/12)-1;
 let value=capital;for(let i=0;i<n;i++)value=value*(1+r)+monthly;
 const paid=capital+monthly*n,gain=value-paid,net=value-Math.max(0,gain)*tax/100;
 return {paid,value,net,real:net/Math.pow(1+inflation/100,n/12),gain};
 }
 function loanProjection({principal,annualRate,months,fees=0}){
 if(![principal,annualRate,months,fees].every(Number.isFinite)||principal<0||annualRate<0||!Number.isInteger(months)||months<1||months>600||fees<0)throw Error('Parametri non validi');
 const r=annualRate/1200,payment=r===0?principal/months:principal*r/(-Math.expm1(-months*Math.log1p(r))),total=payment*months+fees;
 return {payment,total,interest:payment*months-principal,creditCost:total-principal};
 }
 function pensionProjection({capital,employee,employer,tfr,years,annualReturn,annualCost=0,inflation=0,deductionLimit,marginalTax,annuityRate}){
 if(![employee,employer,tfr,deductionLimit,marginalTax,annuityRate].every(Number.isFinite)||[employee,employer,tfr,deductionLimit,marginalTax,annuityRate].some(v=>v<0)||marginalTax>100||annuityRate>100)throw Error('Parametri previdenziali non validi');
 const x=capitalProjection({capital,monthly:(employee+employer+tfr)/12,years,annualReturn,annualCost,inflation});
 return {...x,annualContribution:employee+employer+tfr,deductible:Math.min(employee+employer,deductionLimit),taxSaving:Math.min(employee,Math.max(0,deductionLimit-employer))*marginalTax/100,monthlyAnnuity:x.value*annuityRate/1200};
 }
 function purchaseComparison({price,downPayment,annualRate,months,fees,liquid,minimum,monthlyMargin}){
 if(![price,downPayment,liquid,minimum,monthlyMargin].every(Number.isFinite)||price<0||downPayment<0||downPayment>price||minimum<0)throw Error('Parametri acquisto non validi');
 const loan=loanProjection({principal:price-downPayment,annualRate,months,fees});
 return {cashRemaining:liquid-price,financeRemaining:liquid-downPayment-fees,cashShortfall:Math.max(0,minimum-liquid+price),financeShortfall:Math.max(0,minimum-liquid+downPayment+fees),monthlyRemaining:monthlyMargin-loan.payment,totalFinance:downPayment+loan.total,extraCost:loan.creditCost,payment:loan.payment};
 }
 const backupIterations=600000;
 async function backupKey(password,salt,cryptoApi){
  if(typeof password!=='string'||password.length<12)throw Error('Password di almeno 12 caratteri richiesta');
  const material=await cryptoApi.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
  return cryptoApi.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:backupIterations},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }
 async function encryptBackup(state,password,cryptoApi=globalThis.crypto){
  const salt=cryptoApi.getRandomValues(new Uint8Array(16)),iv=cryptoApi.getRandomValues(new Uint8Array(12)),key=await backupKey(password,salt,cryptoApi);
  const plain=new TextEncoder().encode(JSON.stringify(state));if(plain.length>19999984)throw Error('Backup troppo grande');
  const bytes=await cryptoApi.subtle.encrypt({name:'AES-GCM',iv},key,plain);
  return {format:'family-cfo-encrypted',version:1,iterations:backupIterations,salt:Array.from(salt),iv:Array.from(iv),data:Array.from(new Uint8Array(bytes))};
 }
 async function decryptBackup(envelope,password,cryptoApi=globalThis.crypto){
  const bytes=(a,n)=>Array.isArray(a)&&(n===undefined||a.length===n)&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=255);
  if(!envelope||envelope.format!=='family-cfo-encrypted'||envelope.version!==1||envelope.iterations!==backupIterations||!bytes(envelope.salt,16)||!bytes(envelope.iv,12)||!bytes(envelope.data)||envelope.data.length<16||envelope.data.length>20000000)throw Error('Backup cifrato non valido');
  const key=await backupKey(password,new Uint8Array(envelope.salt),cryptoApi);
  try{const plain=await cryptoApi.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(envelope.iv)},key,new Uint8Array(envelope.data));return JSON.parse(new TextDecoder().decode(plain))}catch(e){throw Error('Password errata o backup danneggiato')}
 }
 function createInitialState({name,opening=0,cycleDay=1,id}){
 if(typeof name!=='string'||!name.trim()||typeof id!=='string'||!id.trim()||!Number.isSafeInteger(Math.round(opening*100))||!Number.isFinite(opening))throw Error('Conto iniziale non valido');
 const profile=emptyProfile({cycleDay});profile.accounts=[{id,name:name.trim(),type:'checking',role:'operating',ownerId:null,status:'active'}];profile.customIncomeEnabled=true;
 return {version:1,schemaVersion:2,created:new Date().toISOString().slice(0,10),accounts:[{id,name:name.trim(),opening:Math.round(opening*100)/100,goal:{target:null,monthly:0}}],budget:[],allocations:[],incomeMonthly:0,transactions:[],deadlines:[],notes:'',planning:{cycleDay},universalProfile:profile};
 }
 const api={createInitialState,encryptBackup,decryptBackup,pensionProjection,purchaseComparison,capitalProjection,loanProjection,investmentCapacity,controlMetrics,stressScenario,recordPositionSnapshot,financialPosition,emergencyMetrics,emptyProfile,periodOf,periodRange,validateReferences,migrateLegacy,syncLedger,accountTypes,setAccountType,setAccountArchived,isActiveAccount,assertActiveMovement,earmarkSummary,setEarmark,liquiditySummary,setAccountRole,roleBalances,createStarter};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root)root.FamilyProfile=api;
})(typeof window!=='undefined'?window:null);

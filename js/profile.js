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
  for(const r of profile.incomeRules)if(!sets.accounts.has(r.accountId))throw Error('Conto entrata inesistente');
  return true;
 }
 const api={emptyProfile,periodOf,periodRange,validateReferences};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 if(root)root.FamilyProfile=api;
})(typeof window!=='undefined'?window:null);

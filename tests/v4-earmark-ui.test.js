'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
test('earmark manager and dashboard are wired',()=>{
 assert.match(app,/function earmarkManager\(/);assert.match(app,/FamilyProfile\.setEarmark\(/);assert.match(app,/householdManager,earmarkManager/);assert.ok(app.includes('${earmarkDashboardCard()}'));
});

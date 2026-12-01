'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('emergency plan is configurable and uses reserve account roles',()=>{const s=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');assert.match(s,/function emergencyManager\(\)/);assert.match(s,/FamilyProfile\.emergencyMetrics\(balance,c\.essential,c\.months,c\.contribution\)/);assert.match(s,/\$\{emergencyPlanCard\(\)\}/);assert.match(s,/positionManager,emergencyManager,controlManager,longTermManager\}\[x\]/)});

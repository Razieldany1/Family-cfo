'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('control screen wires metrics, snapshots and stress simulator',()=>{const s=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');for(const fn of ['controlMetrics','recordPositionSnapshot','stressScenario'])assert.ok(s.includes('FamilyProfile.'+fn+'('));assert.ok(s.includes('emergencyManager,controlManager}[x]'));assert.ok(s.includes('id="stressForm"'))});

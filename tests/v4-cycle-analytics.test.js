'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),a=require('../js/analytics'),p=require('../js/profile');
test('analytics agrees with profile for calendar and clamped cycles',()=>{for(const day of [1,15,27,31]){for(const date of ['2028-02-29','2027-02-28','2027-03-01','2027-03-31'])assert.equal(a.periodOf(date,'financial',day),p.periodOf(date,day));assert.deepEqual(a.periodRange('2027-03','financial',day),p.periodRange('2027-03',day));}});

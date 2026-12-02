'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('profile module loads before application and is cached offline',()=>{
 const html=read('index.html');assert.ok(html.includes('js/profile.js')&&html.indexOf('js/profile.js')<html.indexOf('app.js'));assert.match(read('sw.js'),/js\/profile\.js\?v=4007/);
});
test('startup initializes additive profile before persisting',()=>{
 assert.match(read('app.js'),/if\(!state\.universalProfile\)state=FamilyProfile\.migrateLegacy\(state\);await save\(\)/);
});

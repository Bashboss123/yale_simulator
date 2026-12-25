// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
context.document.getElementById('chimes').children=Array.from({length:8},()=>({classList:{toggle(){}}}));
context.localStorage.yaleSixV1='127';context.localStorage.eliRun='on';
vm.runInNewContext(s+`
started=true;menu='';danToggle();assert(!danActive());assert(questWin(7));
assert.equal(localStorage.yaleSixV1,'255');danToggle();assert(danActive())
`,{...context,TextEncoder})
vm.runInNewContext(s+`
initGL=()=>{};start();play();assert.equal(questBits,questFull);
assert(!danActive());questBoard();$('playDan').onclick();assert(danActive());assert(!menu);
assert.equal(visibleRoamers().length,2);assert(visibleRoamers().every(v=>v.i!==0));
const here=[player.x,player.z];keys={KeyW:true};
for(let i=0;i<25;i++)tick(1/60);
assert(dist(here,[player.x,player.z])>.2);keys={Space:true};tick(1/60);assert(player.h>0);
batch=[];drawPlayableDan(player);
assert(batch.length>10000&&batch.every(Number.isFinite));
let low=Infinity,high=-Infinity;
for(let i=1;i<batch.length;i+=9){low=Math.min(low,batch[i]);high=Math.max(high,batch[i])}
assert(high-low<.85&&high-low>.54);
assert(Math.abs(low-ground(player.x,player.z)-player.h)<.04);
keys={};for(let i=0;i<80;i++)tick(1/60);assert.equal(player.h,0);
first=true;tick(1/60);assert(Math.abs(cam[1]-ground(player.x,player.z)-.535)<.001);
first=false;danToggle();assert(!danActive());assert.equal(visibleRoamers().length,3);
danToggle();choose(2);assert(!danActive());
questBoard();$('questReset').onclick();$('doReset').onclick();
assert(!danSelected);assert(!questBits);assert.equal(localStorage.yaleSixV1,'0');
console.log('PASS Handsome Dan unlock, reload, controls, jump mesh, camera, map and reset');
`,{...context,TextEncoder})

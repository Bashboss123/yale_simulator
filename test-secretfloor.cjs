// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();first=true;assert(naveFrame&&nightProps.length>5&&parts.length);
visitSpot(naveXY(2,56),naveXY(2,68),'Sterling');
questActive=true;questBits=7;
function walk(key,distance){
 keys={[key]:true};
 for(let i=0;i<Math.round(distance*60/2.45);i++){time+=1/60;tick(1/60)}
 keys={}
}
assert(smlLift());useThreshold();assert.equal(menu,'sml');assert(!$('content').innerHTML.includes('Night Archive'));
$('tier13').onclick();walk('KeyW',12.6);assert(!secretAction());walk('KeyS',12.6);
useThreshold();$('tier14').onclick();walk('KeyW',12.5);
assert.equal(nearbyAction(),'Pull the gilt atlas');useThreshold();tick(.016);
assert.equal(smlTier,nightTier);assert(smlLift());assert(Math.abs(cam[1]-naveFrame.Y-2.78*nightTier-1.67)<.05);
smlMap();assert($('title').textContent.includes('Ø'));closePanel();
walk('KeyW',5);walk('KeyA',13);walk('KeyS',3.55);
function readPage(){
 assert.equal(nearbyAction(),'Read manuscript',smlXY(player.x,player.z).join());
 useThreshold();assert.equal(menu,'sml');closePanel()
}
readPage();walk('KeyW',8);readPage();walk('KeyS',4.45);
walk('KeyD',17.8);walk('KeyW',3.55);readPage();assert.equal(nightRead,7);
walk('KeyS',3.55);walk('KeyA',4.8);walk('KeyW',4.95);
assert.equal(nearbyAction(),'Inspect the orrery');useThreshold();assert($('content').innerHTML.includes('Reader Ø01'));closePanel();
walk('KeyS',9.95);assert(smlLift());useThreshold();$('tier0').onclick();
assert.equal(smlTier,0);walk('KeyW',6);assert.equal(smlHere(),7);
assert(questActive);assert.equal(questBits,7);
console.log('PASS hidden floor, manuscripts, return to lobby and quest isolation');
`,context)

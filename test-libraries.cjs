// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();choose(0);
assert.equal(ctElevations.length,225);
assert.equal(bkRails.length,8);
assert.equal(collegeGates.filter(g=>g.name.startsWith("Berkeley")).length,4);
assert.equal(isPlaza(...campusXY(166,-214)),true);
assert.equal(isPlaza(...campusXY(93,-174)),false);
for(let i=9;i<=11;i++)assert.equal(beineckePixels(i).length,512*512*4);
const profile=smlProfile.map((h,i)=>ground(...campusXY(89.3+i*8.8,-176.1+i*4.75)));
console.log('Profile heights',profile.map(t=>t.toFixed(2)).join(' '));
assert(Math.max(...profile.map((v,i)=>Math.abs(v-smlProfile[i]*.01)))<.28);
for(const [idx,len,pass] of [[2,82,navePass]]){
 jump(idx);
 const home=[player.x,player.z];
 const steps=Math.round(len*60/2.45);
 for(let key of ['KeyW','KeyS']){
  keys={[key]:true};
  for(let i=0;i<steps;i++){if(nearestThreshold()&&!nearestThreshold().open)onkeydown({code:"KeyF"});tick(1/60);assert.equal(heightAt(player.x,player.z),0);assert(cam.every(Number.isFinite))}
  let offset=dist(home,[player.x,player.z]);console.log(sites[idx][0],key,offset);
  assert(Math.abs(offset-(key==='KeyW'?len:0))<.15);
  if(key==='KeyW')assert.equal(pass(player.x,player.z),1)
 }
}
assert.equal(navePass(...naveXY(0,43)),-1);
// The timed revolving entrance and both stair flights are covered in test-mezzanine.cjs.
assert.equal(beineckePass(...bkOrigin),-1);
for(let side of [-2.24,2.24])for(let d=-6;d<40;d+=.1)assert(!heightAt(...naveXY(side,d)));
for(let rail of bkRails)assert(heightAt(...center([rail.a,rail.b]))>0);
for(let p of [[0,14.9],[6,16],[7.55,10.8],[7.55,0],[6.4,-10.5],[0,-11.5],[-6.4,-10.5],[-6.4,0],[-6.4,11]])assert.equal(beineckePass(bkOrigin[0]+p[0]*bkC-p[1]*bkS,bkOrigin[1]+p[0]*bkS+p[1]*bkC),1);
console.log('PASS both libraries, barriers and terrain');
`,{...context,TextEncoder})

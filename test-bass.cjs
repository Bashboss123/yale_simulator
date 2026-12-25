// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();first=true;
assert(bassReady);
const walk=(angle,distance)=>{
 heading=angle;keys={KeyW:true};
 for(let i=0;i<Math.round(distance*60/2.45);i++)tick(1/60);
 keys={};console.log(...bassUV(player.x,player.z),inBass,cam[1])
};
const west=.5-PI/2;
for(const d of bassDoors){
 visitBass(d);
 const e=bassDoors.find(q=>q!==d);
 for(const t of entrances)if(t.id.startsWith("Bass"))t.angle=0,t.open=false;
 walk(west,5);assert(!inBass);assert.equal(nearestThreshold().id,d.name);
 useThreshold();for(let j=0;j<35;j++)tick(1/60);
 walk(west,d.u+6.95);assert(inBass);assert(Math.abs(cam[1]-bassFloor-1.65)<.01);
 const along=d.v<0?west-PI/2:west+PI/2;
 walk(along,Math.abs(d.v-1));walk(west,3.25);walk(west+PI,3.25);
 walk(along,Math.abs(e.v-1));walk(west+PI,6.55+e.u);assert.equal(nearestThreshold().id,e.name);
 useThreshold();for(let j=0;j<35;j++)tick(1/60);
 walk(west+PI,3);assert(!inBass)
}
assert(!heightAt(...bassXZ(-12,1)));assert.equal(beineckePass(bkOrigin[0]-17.6*bkS,bkOrigin[1]+17.6*bkC),-1);
assert.equal(campusPlaces.filter(t=>t.approach).length,7);
console.log("PASS Bass two-way");
`,{...context,TextEncoder})

// Check the complete surveyed enclosure, the gate opening and the map arrival.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
const g=burialGround;
assert(g&&g.sides.length===7);
for(const wall of g.sides){
 for(let d=0;d<=wall.l;d+=.18)assert(heightAt(...wall.at(d))>=2.3,'gap at '+wall.at(d))
}
for(const side of [-1,1])assert(heightAt(...g.at(side*4))>6);
const gate=entrances.find(d=>d.id==='Grove Street Cemetery gate');
assert(gate&&!gate.open&&doorBlocks(g.x,g.z,.24));
fleet.length=riders.length=0;
jump(10);
assert(!heightAt(player.x,player.z));
[player.x,player.z]=g.at(0,-3.6);player.a=heading=Math.atan2(g.sin,g.cos);
assert(nearestThreshold()===gate);useThreshold();
for(let i=0;i<40;i++)tick(1/60);
assert(gate.open&&!doorBlocks(g.x,g.z,.24));
for(let t=-4;t<4;t+=.1)assert(!heightAt(...g.at(0,t))&&!doorBlocks(...g.at(0,t),.24));
for(const key of ['KeyW','KeyS']){
 keys={[key]:true};for(let j=0;j<180;j++)tick(1/60);
 assert(dist([player.x,player.z],g.at(0,key==='KeyW'?3.75:-3.6))<.2)
}
console.log('PASS cemetery boundary, gate and walk in both directions')
`,context)

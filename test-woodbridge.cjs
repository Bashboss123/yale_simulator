// Woodbridge Hall: walls, the steps up to the door and the walls beside them.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('explore');
const w=woodbridgePlan(),o=buildings.find(b=>b.name==='Woodbridge Hall');assert(w&&o);
batch=[];building(o);console.log(batch.length/27|0,'triangles');assert(batch.length>4000&&batch.every(Number.isFinite));batch=[];
const hit=(d,u)=>heightAt(...w.at(d,u)),c=w.L/2;
for(const [d,u] of [[3,3],[c,4],[w.L-3,w.W-3]])assert(hit(d,u),'open wall at '+[d,u]);
for(const s of [-1,1])assert(hit(c+s*2.5,-1.2),'no wall beside the steps');
for(const u of [-1,-2,-3,-5,-8])assert(!hit(c,u),'blocked steps at '+u);
const walk=(from,to,n=520)=>{
 resetMotion();[player.x,player.z]=w.at(...from);const [x,z]=w.at(...to);
 for(let i=0;i<n&&dist([x,z],[player.x,player.z])>.3;i++){player.a=heading=Math.atan2(x-player.x,player.z-z);keys={KeyW:true};tick(1/60)}
 keys={};return dist([x,z],[player.x,player.z])
};
const foot=[c,-8],top=[c,-.9];assert(walk(foot,top)<.35,'door cannot be reached');
const rise=ground(player.x,player.z)-w.low;assert(rise>.5&&rise<2,'top of the steps at '+rise);assert(walk(top,foot)<.35,'no way down');
console.log('PASS Woodbridge Hall walls, steps up to the door and back')
`,context);

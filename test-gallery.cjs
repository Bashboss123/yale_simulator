// The Yale University Art Gallery: outline, steps, walls and the street under its bridge.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('explore');
const wings=buildings.filter(b=>b.yuag);assert.equal(wings.length,3);
for(const o of wings){assert.equal(o.name,'Yale University Art Gallery');assert.equal(o.fabric.detail,'Landmark');batch=[];building(o);console.log(o.yuag,batch.length/27|0,'triangles');assert(batch.length>200&&batch.every(Number.isFinite))}
batch=[];
const at=galPlan.at,hit=(d,u)=>heightAt(...at(d,u));
// The walls stand where the map has them, and the old outline is still solid.
for(const [d,u] of [[3,3],[30,3],[45,12],[70,5],[90,20],[81,33],[55,10],[14,22]])assert(hit(d,u),'open wall at '+[d,u]);
// Flagstones, the sidewalk and the garden behind are clear.
for(const [d,u] of [[10,-5],[30,-1.6],[52,-3],[70,-3],[90,-3],[70,30],[50,24],[106,12]])assert(!hit(d,u),'blocked at '+[d,u]);
// The brick wall holds the court on York Street, and nobody lands in it by accident.
for(const u of [2,10,20])assert(hit(103.2,u));
const walk=(from,to,n=520)=>{
 resetMotion();[player.x,player.z]=at(...from);const [x,z]=at(...to);let peak=-1e9;
 for(let i=0;i<n&&dist([x,z],[player.x,player.z])>.3;i++){player.a=heading=Math.atan2(x-player.x,player.z-z);keys={KeyW:true};tick(1/60);peak=Math.max(peak,ground(player.x,player.z))}
 keys={};return {gap:dist([x,z],[player.x,player.z]),peak}
};
for(const [name,foot,top,q] of [['Kahn entrance',[51,2],[60.5,2],galWay],['old front door',[14.4,-4.6],[14.4,-.75],galDoor]]){
 const up=walk(foot,top);console.log(name,up.gap.toFixed(2),(up.peak-q.low).toFixed(2));assert(up.gap<.35,name+' cannot be reached');assert(Math.abs(up.peak-q.floor)<.06);
 const down=walk(top,foot);assert(down.gap<.35,name+' has no way down')
}
// Along the front on foot, past the benches and both flights.
assert(walk([2,-6],[95,-3.9],3600).gap<.4,'Chapel Street front');
jump(7);assert(!heightAt(player.x,player.z)&&!galPlan.local([player.x,player.z]).every((v,i)=>v>galCourt[i]&&v<galCourt[i+2]),'landed badly');
console.log('PASS gallery walls, both flights of steps, the court and the way along Chapel Street')
`,context);

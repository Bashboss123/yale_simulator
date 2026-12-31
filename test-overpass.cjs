// No street runs into a wall: every lane in town is open, and the buildings that cross a
// street stand above it with room for a bus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('explore');
const shut=[];for(const e of roadEdges)for(let t=0;t<=e.len;t+=.5)for(const side of [-1.1,0,1.1]){const [x,z]=lanePoint(e,t),X=x-e.dz*side,Z=z+e.dx*side;if(heightAt(X,Z)>1)shut.push([Math.round(X),Math.round(Z),side])}
if(shut.length)console.log(JSON.stringify(shut.slice(0,40)));assert.equal(shut.length,0,'walls across a lane');
const over=buildings.filter(b=>b.span||b.garage==='upper');assert.equal(over.length,6);
for(const o of buildings.filter(b=>b.span||b.garage)){assert.equal(o.fabric.detail,'Landmark');batch=[];const was=batch.length;building(o);if(batch.length<=was)console.log(o.garage,was,batch.length);assert(batch.length);assert(batch.every(Number.isFinite));
 if(o.min){let low=1e9;const [x,z]=o.garage?overPlan.at(overPlan.mid,17):center(o.p);for(let i=0;i<batch.length;i+=9)if(Math.hypot(batch[i]-x,batch[i+2]-z)<5)low=Math.min(low,batch[i+1]-ground(x,z));assert(low>4.2,'too low '+low)}}
// The old walls on both sides are still solid, and the shops under the garage too.
const {at,mid,L}=overPlan;for(const d of [40,mid-14,mid+14,L-30])assert(heightAt(...at(d,17))>4);
assert(heightAt(110,740)>4&&heightAt(60,820)>4&&heightAt(-460,1072)>4&&heightAt(-620,940)>4&&heightAt(-583,921)>4);
// On foot along George Street, on the road and on both sidewalks, under both buildings.
for(const off of [-7.2,0,7.2]){
 const A=[44-.5*off,759+.866*off],B=[122-.5*off,804+.866*off];resetMotion();mode=0;[player.x,player.z]=A;fleet.forEach(c=>{c.x+=5000});let n=0;
 for(;n<3000&&Math.hypot(player.x-B[0],player.z-B[1])>1&&player.x<B[0];n++){heading=player.a=Math.atan2(B[0]-player.x,player.z-B[1]);keys={KeyW:true};time+=1/30;frameStep(1/30);if(player.h>1)break}
 keys={};fleet.forEach(c=>{c.x-=5000});assert(player.x>B[0]-2.5&&player.h<1,'stopped at '+[player.x,player.z,off])
}
console.log('PASS open streets under buildings and bridges')
`,context);

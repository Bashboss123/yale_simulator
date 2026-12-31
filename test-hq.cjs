// Humanities Quadrangle: solid numbers, a budget, true heights, and a walk from York Street
// through the right-hand arch into the main court.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();
const quad320=buildings.find(b=>b.name==='Humanities Quadrangle'),tower320=buildings.find(b=>b.name==='Swensen Tower'),keep=batch;let total=0,peak=0;batch=[];
for(const o of [quad320,tower320]){
 const from=batch.length;assert(hqBuilding(o));const v=Array.from(rawBatch()).slice(from,batch.length);assert(v.length%9===0&&v.every(Number.isFinite));total+=v.length/27;
 const y=buildingPad(o.p).pad;let top=-1e9;for(let i=1;i<v.length;i+=9)top=Math.max(top,v[i]-y);peak=top
}
batch=keep;assert(peak>60&&peak<62,'spire '+peak);assert(total<140000,'triangles '+total);
const {A,e}=hqPlan,at=(d,u)=>[A[0]+e[0]*d+e[1]*u,A[1]+e[1]*d-e[0]*u];
// The way in is open and level, and the masonry on both sides of it is solid.
let prior=null;for(let u=-3;u<15;u+=.2){const q=at(12.9,u);assert(!heightAt(...q),'blocked at '+u);const g=ground(...q);if(prior!==null)assert(Math.abs(g-prior)<.1,'step at '+u);prior=g}
for(const [d,u] of [[-3,2],[5.5,5.4],[10.5,5.4],[8,10],[20,5],[45,5],[8,20]])assert(heightAt(...at(d,u))>7,'open at '+d+','+u);
for(const d of [1,8,15])assert(!heightAt(...at(d,2)));
// A person walks it with the keys held down, both ways.
fleet.length=riders.length=0;
for(const [from,to] of [[-3,14],[14,-3]]){
 const [x,z]=at(12.9,from),[a,b]=at(12.9,to);player.x=x;player.z=z;player.y=ground(x,z);heading=player.a=Math.atan2(a-x,z-b);keys={KeyW:true};let best=1e9;
 for(let k=0;k<700&&best>1;k++){time+=1/30;tick(1/30);best=Math.min(best,Math.hypot(player.x-a,player.z-b))}
 keys={};assert(best<=1.6,'walk stopped '+best)
}
console.log('PASS HQ spire '+peak.toFixed(1)+' m, '+Math.round(total)+' triangles, passage walks both ways');
`,context);

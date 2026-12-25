// Old Campus halls: every one is drawn from its own plan, meets the ground, keeps
// to its outline at walking height and leaves the Phelps Hall passage open.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();
const names=Object.keys(oldHalls);assert.equal(names.length,12);let total=0;const kept=batch;group=()=>{};
const away=(q,p)=>{let d=Infinity;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=dist(a,b),k=Math.max(0,Math.min(1,((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/l/l));d=Math.min(d,Math.hypot(q[0]-a[0]-k*(b[0]-a[0]),q[1]-a[1]-k*(b[1]-a[1])))}return d};
for(const name of names){
 const o=buildings.find(b=>b.campus&&b.name===name);assert(o,name);assert.equal(o.fabric.detail,'Old Campus');assert.equal(o.p.length,oldCampusOutline[name]);
 batch=[];oldHalls[name](o);const v=batch,n=v.length/9;total+=n;
 assert(v.every(Number.isFinite),name+' has a corner that is not a number');assert(n>4000&&n<75000,name+' '+n);
 let low=Infinity,high=-Infinity,out=0,inPassage=0;
 for(let i=0;i<v.length;i+=9){
  const [x,y,z]=[v[i],v[i+1],v[i+2]];low=Math.min(low,y);high=Math.max(high,y);
  const h=y-ground(x,z);if(h>.9&&h<2.2&&!inside([x,z],o.p))out=Math.max(out,away([x,z],o.p));
  if(name==='Phelps Hall'&&h>.3&&h<2.8&&phelpsGate.inside(x,z)){const r=phelpsGate.project(x,z)[1];if(Math.abs(r)<phelpsGate.w-.15)inPassage++}
 }
 for(const [x,z] of o.p)assert(low<ground(x,z)-.05,name+' floats above the ground');
 assert(high-low>9&&high-low<48,name+' height '+(high-low));assert(out<(name==='Street Hall'?2.6:1.75),name+' reaches '+out.toFixed(2)+' m past its outline');assert.equal(inPassage,0);
 console.log(name,n/3|0,'triangles, tallest',(high-buildingPad(o.p).pad).toFixed(1)+' m, juts out',out.toFixed(2)+' m')
}
batch=kept;
// The Chapel Street steps of Street Hall cannot be walked through. The path beside them is clear.
assert(hallStepAt(-86.3,348)&&heightAt(-86.3,348)>0&&!hallStepAt(-84.5,352.5));
assert(!trees.some(([x,z])=>buildings.some(b=>oldHalls[b.name]&&inside([x,z],b.p))),'a tree grows through a hall');
console.log('Old Campus halls',total/3|0,'triangles')
`,context)

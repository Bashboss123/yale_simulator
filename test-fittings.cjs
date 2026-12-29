// Every modeled window, pier and molding must sit on a wall of its own building, and doors keep their bay clear.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
let seen=null;const place=rebuildFittings;rebuildFittings=()=>{seen=fitSpots;place()};
start();play();choose(0);assert(campusActive&&fitState&&seen.length>100000);
const onWall=(o,x,z)=>{let best=1e9;for(const q of [o.p,...o.holes||[]])for(let i=0;i<q.length;i++){
 const a=q[i],b=q[(i+1)%q.length],l=dist(a,b);if(l<.01)continue;
 const t=clamp(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(l*l),0,1);best=Math.min(best,Math.hypot(x-a[0]-t*(b[0]-a[0]),z-a[1]-t*(b[1]-a[1])))
}return best};
const kinds={};let steps=0;
for(const f of seen){
 kinds[f.m]=(kinds[f.m]||0)+1;
 assert([...f.p,f.y,f.w,f.h,f.nx,f.nz,f.a,f.b,...f.tint].every(Number.isFinite),f.m);
 assert(fitModelCache.models[f.m],'model '+f.m);assert(Math.abs(Math.hypot(f.nx,f.nz)-1)<1e-6);assert(f.w>.2&&f.h>.5);
 assert(!broadwayRecords.has(f.o.mapRecord));
 if(steps++%7===0){
  assert(onWall(f.o,...f.p)<.03,f.m+' off the wall of '+f.o.mapRecord);
  const out=inside([f.p[0]+f.nx*.05,f.p[1]+f.nz*.05],f.o.p)&&!(f.o.holes||[]).some(q=>inside([f.p[0]+f.nx*.05,f.p[1]+f.nz*.05],q));
  const back=inside([f.p[0]-f.nx*.05,f.p[1]-f.nz*.05],f.o.p)&&!(f.o.holes||[]).some(q=>inside([f.p[0]-f.nx*.05,f.p[1]-f.nz*.05],q));
  assert(!out||!back===!out,f.m+' faces into '+f.o.mapRecord)
 }
}
for(const m of ['25','26','27','28','29','30','31','pier','buttress','dentils','brackets','eave26','eave30','belt','base','foot'])assert(kinds[m]>5,m+' '+kinds[m]);
// Miters stay short, so no molding shoots past its corner.
assert(seen.every(f=>f.k!==2||Math.abs(f.a)<=1.4&&Math.abs(f.b)<=1.4));
for(const [k,levels] of Object.entries(fitModelCache.models)){assert(levels.every(l=>l.count%3===0&&l.count>0&&l.count<=1000),k);assert(levels[0].count<=levels[1].count&&levels[1].count<=levels[2].count)}
const pitched=buildings.filter(b=>b.fabric?.pitched).length;assert(pitched>900,'pitched '+pitched);
graphicsMode=2;render();assert(frameMetrics.fitCalls>0);const full=frameMetrics.triangles;graphicsMode=0;render();assert(frameMetrics.triangles<full);
assert(fitReach()===40);
console.log('Fittings',fitState.count,'pieces on',new Set(seen.map(f=>f.o)).size,'buildings,',pitched,'pitched roofs')
`,{...context,TextEncoder});

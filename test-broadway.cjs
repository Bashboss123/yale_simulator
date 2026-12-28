// Watch both directions at Sweetgreen through several Elm / York light cycles.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
let seed=Number(process.argv[2]||8183);
context.Math=Object.create(Math);
context.Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
player.x=-97.5;player.z=31;
const fork=campusXY(-58.3,-152.3),elm=campusXY(-44.5,-144.9);
const inbound=new Set(),outbound=new Set(),waiting=new Map();
const near=c=>Math.hypot(c.x+100,c.z-40)<32;
let worst=0;
for(let i=0;i<2400;i++){
 trafficStep(.05);for(const b of shuttleBuses)shuttlePhysics(b,.05);time+=.05;
 const local=fleet.filter(near);
 for(const c of local){
  if(c.parked)continue;
  const pause=c.s<.2?(waiting.get(c)||0)+.05:0;
  waiting.set(c,pause);worst=Math.max(worst,pause);
  if(c.s>2&&c.t>c.e.len*.5){
   if(dist(c.e.p,fork)<.5&&dist(c.e.q,elm)<.5)inbound.add(c.id);
   if(dist(c.e.p,elm)<.5&&dist(c.e.q,fork)<.5)outbound.add(c.id)
  }
  assert(streetGap(c.x,c.z)<0,'car off street '+c.id);
  for(const o of local)if(c.id<o.id||o.parked){
   assert(!bodyOverlap(c,c.x,c.z,c.a,o),'cars '+c.id+' and '+o.id+' overlap at '+time+' seconds')
  }
 }
}
assert(worst<40,'stalled queue');
assert(inbound.size>=3&&outbound.size>=3,'both directions must stay in use');
console.log('PASS Sweetgreen · 120 s · inbound',inbound.size,'outbound',outbound.size,'longest stop',worst.toFixed(1),'s');
`,context)

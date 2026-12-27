// Walking, faces, the seasons, wet streets and the shadows that move.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
// The lowest point of a foot, from its ankle and tilt.
const sole=([h,,tip])=>Math.min(...[ballOfFoot,heelBack].map(p=>h-soleDrop*Math.cos(tip)-p*Math.sin(tip)));
for(const run of [0,1])for(const [fore,aft] of [[.36,.37],[.3,.4]]){
 let planted=0,before=null,turns=0;
 for(let i=0;i<=720;i++){
  const c=i*Math.PI/360,q=footAt(c,1,run,fore,aft),low=sole(q);
  assert(q.every(Number.isFinite));assert(low>-.012&&low<.42,'foot at '+low+' run '+run);
  if(low<.012)planted++;
  if(before)assert(Math.hypot(q[0]-before[0],q[1]-before[1])<.03&&Math.abs(q[2]-before[2])<.12,'no jerk in the foot');
  before=q;
  // Whatever the foot does, the shin and thigh keep their length.
  const hip=.92+hipRise(c,run),knee=kneeAt(hip,0,q[0],q[1]);
  assert(Math.hypot(knee[0]-hip,knee[1])<thigh+.09,'thigh '+Math.hypot(knee[0]-hip,knee[1]));
 }
 const share=planted/721;assert(run?share<.5:share>.5,'share on the ground '+share)
}
assert(Math.abs(footAt(0,1,0,.36,.37)[1]-footAt(Math.PI,-1,0,.36,.37)[1])<1e-9,'the feet take turns');
// Faces stay within what the drawing can show.
for(const k in faceKinds)for(const t in faceKinds[k])assert(faceTraits.includes(t),k+' '+t);
const seen=new Set();
for(const pose of [null,{talk:true},{smile:true},{run:true},{sleep:true}])for(let i=0;i<900;i++){
 time=i*.21;const q=faceOf({beat:3.1},pose,false,false);
 for(const k of faceTraits)assert(Number.isFinite(q[k]));
 assert(q.lid>=.05&&q.lid<=1.6&&Math.abs(q.look)<=1&&Math.abs(q.rise)<=1);
 if(pose===null)seen.add(q.smile.toFixed(1)+q.brow.toFixed(1))
}
assert(seen.size>6,'a person at rest changes expression');
// Seasons in New Haven.
const on=(m,d)=>seasonOn(Date.UTC(2026,m-1,d,17));
assert.deepEqual([on(1,15),on(3,19),on(3,20),on(5,1),on(6,5),on(6,6),on(9,21),on(9,22),on(12,5),on(12,6)].join(),'3,3,0,0,0,1,1,2,2,3');
assert.equal(seasonOn(Date.UTC(2026,2,20,2)),3,'the date is the one in New Haven');
seasonPick=-1;for(const want of [0,1,2,3,-1]){changeSeason();assert.equal(seasonPick,want)}
seasonPick=3;seasonTick(0,true);assert.equal(snowCover,1);
seasonPick=1;seasonTick(0,true);assert.equal(snowCover,0);assert.equal(season,1);
// Streets get wet in a shower and take minutes to dry.
weather=2;snowfall=false;damp=0;for(let i=0;i<20;i++)seasonTick(1);assert.equal(damp,1);
weather=0;for(let i=0;i<120;i++)seasonTick(1);assert(damp>.7&&damp<.9);for(let i=0;i<600;i++)seasonTick(1);assert.equal(damp,0);
weather=2;snowfall=true;for(let i=0;i<20;i++)seasonTick(1);assert.equal(damp,0,'snow does not soak the road');snowfall=false;
// Clouds pass in sunshine only, and ease in and out.
const setSky=(strength,night)=>campusSky={...campusSky,strength,night};
setSky(1,0);weather=0;graphicsMode=1;cloudShade=0;shadeTick(1/60,false);assert(cloudShade>0&&cloudShade<.1);
for(let i=0;i<300;i++)shadeTick(1/60,false);assert(cloudShade>.95);
for(let i=0;i<300;i++)shadeTick(1/60,true);assert(cloudShade<.05,'no clouds indoors');
const drifted=cloudDrift[0];time+=10;shadeTick(1/60,false);assert(cloudDrift[0]!==drifted);
// Up to six people near the camera shade the lamplight at night.
setSky(0,1);standing.length=0;for(let i=0;i<9;i++)noteWalker(cam[0]+9-i,0,cam[2],1.7);
gatherWalkers();assert.equal(walkerCount,6);assert(Math.abs(walkerData[0]-cam[0]-1)<.01,'nearest first');
setSky(1,0);gatherWalkers();assert.equal(walkerCount,0);
graphicsMode=0;setSky(0,1);gatherWalkers();assert.equal(walkerCount,0,'Performance leaves them out');
console.log('Realism ok: steps, '+Object.keys(faceKinds).length+' expressions, four seasons, wet streets and moving shadows')`,{...context,TextEncoder});

// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
assert.equal(halls.length,2);
for(const h of halls){
 hallTour(h);
 const go=(f,l=0)=>{
  heading=Math.atan2(f*h.dx+l*h.dz,-f*h.dz+l*h.dx);
  keys={KeyW:true};
  const [i,j]=h.local(player.x,player.z);
  for(let n=0;n<Math.round(Math.hypot(f,l)*60/2.45);n++){
   tick(1/60);assert(cam.every(Number.isFinite));assert(!heightAt(player.x,player.z))
  }
  keys={};
  const [a,b]=h.local(player.x,player.z);
  console.log(h.name,a,b,cam[1]);
  assert(Math.hypot(a-i-f,b-j-l)<.06)
 };
 assert.equal(nearestThreshold().id,h.name);
 useThreshold();for(let n=0;n<37;n++)tick(1/60);
 go(7.8);
 if(h.music){
  // Up either aisle, by the steps to the stage, and round under the balconies.
  assert(heightAt(...h.pos(24.3,0)));assert(heightAt(...h.pos(43.8,0)));assert(heightAt(...h.pos(44.7,2)));assert(heightAt(...h.pos(26.2,9.6)));assert(heightAt(...h.pos(46,8.8)));
  go(2.1);
  for(const k of [-1,1]){
   go(0,k*4.85);go(24.7);assert(Math.abs(ground(player.x,player.z)-h.floor(49)-1.165)<.01);
   if(k>0){go(0,-4);go(0,4)}
   go(-24.7);go(0,-k*4.85)
  }
  go(0,9.6);go(0,-9.6);go(-2.1)
 }else{
  assert(heightAt(...h.pos(24,h.mid-4.1)));
  go(0,h.mid);go(57);go(-57);go(0,-h.mid)
 }
 go(-14.8);
 const [px,pz]=h.pos(8.35,0);assert.equal(heightAt(px,pz),0);assert(ground(px,pz)>ground(...h.pos(6,0))+.2);
 assert(Math.abs(ground(...h.pos(11,0))-h.floor(20))<1e-6);assert(heightAt(...h.pos(8.4,1.6)))
}
console.log('PASS two-way hall routes, stage ascent and furniture');
`,{...context,TextEncoder})

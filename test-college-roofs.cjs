// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
// Area in plan counts overlapping triangles twice. This catches a gap and
// also a second face fighting for the same depth.
function projected(top=-Infinity){
 let sum=0;
 for(const {a} of batches.values()){
  const m=a.view();assert(m.every(Number.isFinite));
  for(let i=0;i<m.length;i+=27){
   if(Math.min(m[i+1],m[i+10],m[i+19])<top)continue;
   sum+=Math.abs((m[i+9]-m[i])*(m[i+20]-m[i+2])-(m[i+18]-m[i])*(m[i+11]-m[i+2]))/2
  }
 }
 return sum
}
const plan=[[0,0],[10,0],[10,10],[0,10]],court=[[4,4],[6,4],[6,6],[4,6]];
const at=(x,z)=>[x,z],kit=planKit(at,0,0);
batches.clear();group(0,0);
rescoFlashing([plan,court],[{hl:1.5,hw:4,e:9,st:(x,z)=>[x-2,z-5]}],{local:q=>q,at},0);
assert(Math.abs(projected()-(100-4-(3-.07)*(8-.07)))<.001,'Deck must skip courtyard and covered wing');
for(const ring of [plan,plan.slice().reverse()]){
 batches.clear();group(0,0);
 ring.forEach((a,i)=>{
  const b=ring[(i+1)%4];
  saarinenCoping(kit.frame(a,b,[a[0]+b[0]-5,a[1]+b[1]-5]),ring,i,10)
 });
 assert(Math.abs(projected(10.1)-(10.2**2-9**2))<.001,'Copings should share edges at each turn')
}
console.log('College flashing and parapet joints passed');
`,{...context,TextEncoder})

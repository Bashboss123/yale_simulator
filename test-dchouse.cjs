// Davenport from the housing plans: walk from each entry, without teleporting, and see that
// every floor, room and stair can be reached and that nothing jumps or lets the player out.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
{
const seen=Array.from({length:7},()=>new Set()),hop=.15,cellKey=(i,j)=>i+','+j,parts=[];
const flood=(x,z,l)=>{
 const X0=-138,Z0=-36,q=[[Math.round((x-X0)/hop),Math.round((z-Z0)/hop),l,(l-1)*3]],got=new Set();
 {const r=houseStep(x,z,l,q[0][3]);q[0][2]=r[1];q[0][3]=r[0]}
 while(q.length){
  const [i,j,f,h]=q.pop(),k=f+':'+cellKey(i,j);if(got.has(k))continue;got.add(k);seen[f].add(cellKey(i,j));
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=X0+(i+a)*hop,z=Z0+(j+b)*hop,d={level:f,high:h};if(!houseClear(d,x,z))continue;
   const r=houseStep(x,z,f,h);assert(Math.abs(r[0]-h)<.42);q.push([i+a,j+b,r[1],r[0]])
  }
 }
 return got
};
for(const [k,f,u,v,du,dv] of dcPlans.doors){const g=flood(u+du,v+dv,f);const levels=[...new Set([...g].map(q=>q[0]))].sort().join('');parts.push(k+':'+levels+':'+g.size);assert(g.size>40,'Entry '+k+' opens onto floor')}
0&&console.log(parts.join('  '));
// Rooms.
let missed=[];for(let f=1;f<7;f++)for(const o of houseZones(f)){
 if(o.kind===9||o.part)continue;let n=0;
 for(let x=o.x-o.w/2+.1;x<o.x+o.w/2;x+=hop)for(let z=o.z-o.d/2+.1;z<o.z+o.d/2;z+=hop)if(seen[f].has(cellKey(Math.round((x+138)/hop),Math.round((z+36)/hop))))n++;
 if(n<3)missed.push(f+' '+o.name+' '+o.x.toFixed(1)+','+o.z.toFixed(1)+' '+o.w.toFixed(1)+'x'+o.d.toFixed(1))
}
assert.deepEqual([...missed],[],'every room can be walked to');
for(const s of houseStairList())for(let f=s.d[7];f<=s.d[8];f++){let n=0;for(const k of seen[f]){const [i,j]=k.split(',').map(Number),x=i*hop-138,z=j*hop-36;if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)n++}assert(n,'stair '+s.k+' on floor '+f)}
// Climb Entry J on foot to the fifth floor and come down again, with the view following smoothly.
assert(enterHouse('J'));const J=houseStairList().find(q=>q.k==='J'),near=(x,z,name)=>{
 let old=dorm.high,eye=null;for(let i=0;i<500;i++){
  if(Math.hypot(dorm.x-x,dorm.z-z)<.2){keys={};return}
  heading=Math.atan2(x-dorm.x,dorm.z-z);keys={KeyW:true};tick(1/30);assert(dorm?.house,name+' stays indoors');
  assert(Math.abs(dorm.high-old)<.4,name+' jumps '+(dorm.high-old));old=dorm.high
 }
 assert.fail(name+' stuck at '+[dorm.x,dorm.z,dorm.level,dorm.high].map(q=>q.toFixed(2)))
};
const R=J.mid+.6,L=J.mid-.6;near(L,-25.1,'J hall');near(R,-25.1,'J foot');near(R,-28.55,'J first flight');assert.equal(dorm.level,2);
for(let f=2;f<5;f++){near(L,-28.55,'J floor '+f);near(L,-25.3,'J up from '+f);near(R,-25.3,'J landing '+f);near(R,-28.55,'J on to '+(f+1));assert.equal(dorm.level,f+1);assert.equal(dorm.high,f*3)}
for(let f=5;f>2;f--){near(R,-25.3,'J down from '+f);near(L,-25.3,'J landing down '+f);near(L,-28.55,'J to '+(f-1));assert.equal(dorm.level,f-1);near(R,-28.55,'J turn '+(f-1))}
near(R,-25.1,'J last flight');assert.equal(dorm.level,1);
// A wall in line with an entry, however far inside, never leads outdoors, and a corner beside a doorway lets people by.
for(const [k,f,u,v,du,dv] of dcPlans.doors){
 for(let t=1.2;t<12;t+=.4){const x=u+du*t,z=v+dv*t;assert(enterHouse('J'));if(!houseClear({level:f,high:(f-1)*3},x,z))continue;
  Object.assign(dorm,{x,z,level:f,high:(f-1)*3});heading=Math.atan2(du,-dv);keys={KeyW:true};for(let i=0;i<12;i++)tick(1/30);keys={};assert(dorm?.house,'a wall behind entry '+k+' leads outside')}
}
assert(enterHouse('B'));Object.assign(dorm,{x:-6.7,z:10.1,level:1,high:0});heading=Math.atan2(-.2,.3);keys={KeyW:true};for(let i=0;i<25;i++)tick(1/30);keys={};assert(dorm.z<10,'walks on past the corner');
// Sitting works, and every seat on offer is beside open floor.
for(let f=1;f<7;f++){const q=houseGeometry(f).spots;assert(q.length>10);for(const p of q)assert(p.y>=(f-1)*3&&p.y<(f-1)*3+1)}
}
`,{...context,TextEncoder});
console.log('Davenport house pass');

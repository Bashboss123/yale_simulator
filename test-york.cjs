// Sterling's back entrance: up to the door from York Street, through the Poorvu Center to the nave's side of the library, and out again.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);fleet.length=riders.length=0;
const door=entrances.find(e=>e.id==='Sterling York Street'),at=()=>smlXY(player.x,player.z).map(v=>+v.toFixed(2));assert(door&&york);
assert(Math.abs(york.Y-naveFrame.Y)<.01,'the landing is level with the library');
function go(u,d,reach=true){
 const t=naveXY(u,d);let last=ground(player.x,player.z)+player.h;
 for(let i=0;i<900;i++){
  if(dist([player.x,player.z],t)<.3){keys={};player.s=0;assert(reach,'walked through to '+[u,d]);return}
  heading=player.a=Math.atan2(t[0]-player.x,player.z-t[1]);keys={KeyW:true};tick(1/60);
  const y=ground(player.x,player.z)+player.h;assert(Math.abs(y-last)<.2,'step '+(y-last)+' at '+at());last=y
 }
 keys={};player.s=0;assert(!reach,'could not reach '+[u,d]+' from '+at())
}
yorkVisit();assert(at()[1]>95,'starts on the sidewalk');
go(yorkU,91);go(yorkU,86,false);assert(at()[1]>88,'the closed door holds');
[player.x,player.z]=naveXY(yorkU,89.6);assert.equal(nearestThreshold(),door);useThreshold();for(let i=0;i<90;i++)tick(1/60);assert(door.open);
go(yorkU,86);go(yorkU,82);assert.equal(smlRooms[smlHere()][0],'Poorvu Center');
go(16.2,79);go(16.2,50);assert.equal(smlRooms[smlHere()][0],'Poorvu passage');
go(16.2,79);go(yorkU,81);go(yorkU,91.5);go(yorkU,97);
// Buttresses, piers and handrails are solid. The rest of the landing is open.
for(const [u,d] of [[2.6,89.6],[-2.2,90],[4,93.5],[-3.4,92],[1.67,93]])assert.equal(yorkSolid(u,d),true,'solid '+[u,d]);
for(const [u,d] of [[2.8,91.7],[.25,89.5],[0,93],[-2.4,93]])assert.equal(yorkSolid(u,d),false,'open '+[u,d]);
const r=[];extrasSearch('york street entrance',n=>r.push(n));assert.equal(r.length,1);
console.log('Sterling York Street entrance passed')
`,{...context,TextEncoder})

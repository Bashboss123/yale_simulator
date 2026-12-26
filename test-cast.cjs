// People at work in the café, libraries, dining halls and shops.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);
const count=cast.length;assert(count>250);
const hands=(m,t)=>JSON.stringify(castAction(m,t).hands);
for(const job of ['type','read','write','eat','sip','talk','phone','serve','brew','shelve','browse','wait','guard']){
 const m=cast.find(m=>m.job===job)||cast.find(m=>m.route?.some(p=>p.job===job));assert(m,job);
 const poses=new Set();
 for(let t=0;t<24;t+=.2){const q=castAction({...m,job},t);assert(q.hands.flat().every(Number.isFinite)&&q.hands.every(([r,h,f])=>Math.abs(r)<.7&&h>.2&&h<2&&Math.abs(f)<1),job);poses.add(JSON.stringify(q.hands))}
 assert(poses.size>12,job+' stands still')
}
// Everybody near the camera moves, and nothing in the drawing is broken.
function visit(x,z,name){
 player.x=x;player.z=z;player.h=0;cam=[x,ground(x,z)+1.7,z];const frames=[];
 for(let k=0;k<3;k++){time+=.37;let n=0;for(yaw of [0,PI/2,PI,-PI/2]){dir=[Math.sin(yaw),0,-Math.cos(yaw)];batch=[];drawCast();assert(batch.every(Number.isFinite));n+=batch.length;frames[k]=(frames[k]||0)+batch.reduce((a,b)=>a+b,0)}assert(n>9*600,name+' '+n)}
 assert(new Set(frames).size===3,name);console.log(name,'ok')
}
visit(...steep.at(0,14),'cafe');
// Nobody sits or stands at the front desk under the mural.
const inNave=cast.filter(m=>{const q=smlXY(m.x,m.z);return q&&m.y>naveFrame.Y-1&&smlIndex(...q)===0});
// The nave holds only the security guard, at the desk by the entrance.
assert.equal(inNave.length,1);assert(inNave[0].job==='guard'&&smlXY(inNave[0].x,inNave[0].z)[1]<8);
assert(navePass(...naveXY(...guardDesk))<0&&navePass(...naveXY(...guardSpot))<0,'the desk is solid');
for(let d=-1;d<9;d+=.1)for(const s of [-1,1])for(const e of [-.45,0,.45])assert(navePass(...naveXY(s*(entryDoor+e),d))>0,'both ways in are free');
assert(navePass(...naveXY(7.6,3))>0&&navePass(...naveXY(0,1.8))>0);
for(const [i,n] of [[1,'Starr'],[3,'Linonia'],[4,'Periodicals'],[13,'Lab']]){const [,a,b,c,d]=smlRooms[i];visit(...naveXY((a+c)/2,(b+d)/2),n);assert(cast.some(m=>m.when?.()),n)}
// Staff with a route really walk it and always face somewhere.
const staff=cast.filter(m=>m.route);assert(staff.length>=5);
for(const m of staff){let far=0;for(let k=0;k<200;k++){time+=.5;const p=castPlace(m);assert([p.x,p.z,p.a].every(Number.isFinite));far=Math.max(far,Math.hypot(p.x-m.route[0].x,p.z-m.route[0].z))}assert(far>.8)}
assert.equal(cast.length,count);
console.log('PASS',count,'people with something to do')
`,{...context,TextEncoder})

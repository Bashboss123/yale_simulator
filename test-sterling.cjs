// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();first=true;assert(naveFrame);console.log(naveFrame);
visitSpot(naveXY(2.24,-3),naveXY(2.24,4),'Sterling');useThreshold();
function go(key,meters){
 keys={[key]:true};
 for(let j=0;j<Math.round(meters*60/2.45);j++){time+=1/60;tick(1/60)}
 keys={};console.log(key,smlXY(player.x,player.z),smlHere())
}
go('KeyW',41.1);go('KeyA',21);assert.equal(smlHere(),1);
go('KeyD',35);assert.equal(smlHere(),10);
go('KeyW',17.2);assert.equal(smlHere(),30);go('KeyD',8);assert.equal(smlHere(),6);
// Gilmore: through the lobby, up the stair, around the mezzanine and back.
function walk(u,d){
 const [x,z]=naveXY(u,d),from=heading;
 heading=Math.atan2(x-player.x,player.z-z);keys={KeyW:true};
 for(let j=0;j<500&&Math.hypot(player.x-x,player.z-z)>.13;j++){heading=Math.atan2(x-player.x,player.z-z);time+=1/30;tick(1/30);const q=smlXY(player.x,player.z);assert(q[0]>16&&q[0]<43.4&&q[1]>49.9&&q[1]<69)}
 keys={};heading=from;const q=smlXY(player.x,player.z);assert(Math.hypot(q[0]-u,q[1]-d)<.15,'stuck at '+q+' on the way to '+[u,d])
}
walk(24.5,57);walk(24.5,67);assert.equal(smlHere(),19);walk(24.5,57);walk(22,55.3);walk(22,51.6);
walk(...gilFrom(-.6,0));assert(!gilUp);walk(...gilFrom(3,0));assert(gilOnFlight&&cam[1]>naveFrame.Y+3.5);walk(...gilFrom(6.7,0));assert(gilUp&&cam[1]>naveFrame.Y+5);
for(const q of [[33,58.9],[41.2,58.6],[41,50.8],[41.2,58.6],[31,58.6],[22.4,59],[20.8,62.4],[22.4,57],[28.4,58.4]])walk(...q);
assert(gilUp);for(const q of [[31.2,54],[39.8,52.9],[22,52.6],[28.9,61]])assert(!gilWalk(...naveXY(...q)));
walk(...gilFrom(6.7,0));walk(...gilFrom(-.6,0));assert(!gilUp&&!gilOnFlight);walk(29,52.4);walk(30.2,54);walk(22,51.6);walk(22,55.3);walk(16.1,55.3);assert.equal(smlHere(),30);
go('KeyS',16.9);
go('KeyA',9.8);go('KeyW',11.6);go('KeyA',4.5);go('KeyW',6);
assert(smlLift());hud();smlMap();assert.equal(menu,'sml');closePanel();
for(let i=14;i>=0;i--){
 useThreshold();assert.equal(menu,'sml');$('tier'+i).onclick();assert.equal(smlTier,i);
 tick(.016);
 if(i===14){smlMap();assert.equal(menu,'sml');closePanel();go('KeyW',5.4);go('KeyD',6);assert(smlXY(player.x,player.z)[0]>7);go('KeyA',6);go('KeyS',5.4);assert(smlLift())}
 assert(Math.abs(cam[1]-naveFrame.Y-2.78*i-1.67)<.04)
}
go('KeyW',6);assert.equal(smlHere(),7);
visitGilmore();tick(.016);assert.equal(smlHere(),6);assert(look>0);
visitSpot(naveXY(6.6,3),naveXY(6.6,6),'Vestibule');go('KeyD',12);assert.equal(smlHere(),3);
visitSpot(naveXY(-6.6,3),naveXY(-6.6,6),'Vestibule');go('KeyA',6);assert.equal(smlHere(),27);
for(const {i,j,l,r,line,vertical} of smlGaps){
 const A=smlRooms[i],B=smlRooms[j],t=vertical?2:1;
 assert(l>=Math.max(A[t],B[t])-.001&&r<=Math.min(A[t+2],B[t+2])+.001,[i,j,l,r].join(','))
}
for(const z of [10.3,12.7,14.4,20.7,36.2,37.8,40.9,42.5])assert(smlPass(-20.2,z)<0);
for(let u=-24;u< -16;u+=.15)assert(smlPass(u,39.25)>0);
const seen=new Set,queue=[[0,8]],rooms=new Set;
for(let k=0;k<queue.length;k++){
 const [x,y]=queue[k],id=x*1000+y;
 if(seen.has(id))continue;
 seen.add(id);const u=x/2,d=y/2,i=smlIndex(u,d);
 if(i<0||heightAt(...naveXY(u,d)))continue;
 rooms.add(i);queue.push([x-1,y],[x+1,y],[x,y-1],[x,y+1])
}
console.log('missing',smlRooms.filter((_,i)=>!rooms.has(i)));assert.equal(rooms.size,smlRooms.length);
console.log('PASS',rooms.size,'rooms',smlTiers.length,'stops');
`,context)

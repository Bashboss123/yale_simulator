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
go('KeyS',2.4);go('KeyD',15);go('KeyW',2.4);go('KeyA',13);assert(gilUp&&cam[1]>naveFrame.Y+5);
go('KeyD',13);assert(!gilUp);go('KeyS',2.4);go('KeyA',15);go('KeyS',16.9);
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
visitSpot(naveXY(2.24,3),naveXY(2.24,6),'Vestibule');go('KeyD',15);assert.equal(smlHere(),3);
go('KeyA',28);assert.equal(smlHere(),27);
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

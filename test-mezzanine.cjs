// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();first=true;assert(campusActive);
function stepFor(t,k='KeyW'){
 keys=k?{[k]:true}:{};
 for(let i=0;i<t;i++){time+=1/60;tick(1/60);assert(cam.every(Number.isFinite))}
 keys={}
}
function go(u,v){
 const [x,z]=hewittXY(u,v);
 heading=Math.atan2(x-player.x,player.z-z);
 stepFor(Math.round(Math.hypot(x-player.x,z-player.z)*60/2.45));
 const gap=dist([player.x,player.z],[x,z]);
 assert(gap<.16,'target '+[u,v]+' reached '+bkLocal()+' up '+bkUp)
}
function rotor(side){
 assert.equal(nearestThreshold().kind,'rotor');
 onkeydown({code:'KeyF'});assert(bkRide);
 stepFor(60,'');assert(Math.abs(bkLocal()[1])>.8);render();
 stepFor(65,'');assert(!bkRide);assert(Math.abs(bkLocal()[0]-(10.7-side*3.15))<.01)
}
for(const s of [-1,1]){
 jump(3);go(13.85,0);rotor(1);
 go(7.55,s*7);assert(bkUp);const mid=cam[1];
 go(7.55,s*14);assert(cam[1]>mid+1.8);render();const floorEye=cam[1];
 if(s>0){go(10.85,14);go(10.85,0);assert(Math.abs(cam[1]-floorEye)<.01);go(10.85,-14)}
 go(0,-14);assert(bkExhibit());hud();assert(!$('useDoor').hidden);
 $('useDoor').onclick();assert.equal(menu,'bible');closePanel();
 go(-10.8,-14);go(-10.8,0);assert(Math.abs(cam[1]-floorEye)<.01);go(-10.8,-s*14);go(7.55,-s*14);go(7.55,0);assert(!bkUp);
 rotor(-1);assert(!doorBlocks(player.x,player.z));
 console.log('PASS entrance, flight',s,'Bible, full balcony, descent, exit')
}
`,{...context,TextEncoder})

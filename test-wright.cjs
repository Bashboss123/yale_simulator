// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
function walkTo(u,v){
 const [x,z]=bassXZ(u,v);heading=Math.atan2(x-player.x,player.z-z);
 const d=Math.hypot(x-player.x,z-player.z);
 keys={KeyW:true,ShiftLeft:true};
 for(let i=0;i<Math.round(d*30/5.35);i++){tick(1/30);assert(cam.every(Number.isFinite))}
 keys={};const got=bassUV(player.x,player.z);
 assert(Math.hypot(player.x-x,player.z-z)<.23,[u,v,...got].join(','))
}
function spiral(){
 assert(wrightNear());useThreshold();assert(wrightRide);
 for(let i=0;i<120;i++){tick(1/30);assert(cam.every(Number.isFinite))}
 assert(!wrightRide)
}
visitSpot(naveXY(-2.24,3),naveXY(-2.24,9),'Nave');
walkTo(-97.4,3.1);walkTo(-97.4,9.1);
console.log('entrance',bassUV(player.x,player.z),smlHere());
walkTo(-99,9.1);
spiral();assert(inBass);console.log(bassPlace());
walkTo(-99,1);walkTo(-80,1);assert(bassPlace().includes('Tunnel'));
walkTo(-60,1);walkTo(-60,7.5);walkTo(-55.3,7.5);walkTo(-55.3,10);assert(bassPlace().includes('Sunken'));
walkTo(-55.3,7.5);walkTo(-60,7.5);walkTo(-60,1);walkTo(-42,1);walkTo(-31.5,1);assert(bassLower);console.log(bassPlace(),cam[1]);
onkeydown({code:'KeyL'});assert.equal(menu,'sml');closePanel();
walkTo(-31.5,3.3);walkTo(-18.9,3.3);walkTo(-18.9,1);assert(bassLower);
walkTo(-18.9,3.3);walkTo(-31.5,3.3);walkTo(-31.5,1);walkTo(-20,1);
assert(!bassLower&&!bassFlight);walkTo(-20,7);walkTo(-8,7);assert(bassPlace().includes('Thain'));
walkTo(-60,7);walkTo(-60,1);walkTo(-99,1);walkTo(-99,9.25);
spiral();assert(!inBass&&smlHere()>=0);console.log('PASS Wright, gallery, courtyard, both flights, café and Sterling return')
`,context)

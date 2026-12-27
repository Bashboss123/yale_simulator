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
// Around once with no jump in the view or in the walk.
function ride(){
 let from=[player.x,player.z],eye=[...cam],turn=yaw;
 for(let i=0;i<220;i++){
  tick(1/30);assert(cam.every(Number.isFinite));
  assert(dist(from,[player.x,player.z])<.32,'Jump in the walk at '+i);
  assert(Math.hypot(...cam.map((v,j)=>v-eye[j]))<.55,'Jump in the view at '+i);
  assert(Math.abs(Math.atan2(Math.sin(yaw-turn),Math.cos(yaw-turn)))<.35,'Spin at '+i);
  if(!first){const x=player.x-cam[0],z=cam[2]-player.z,off=Math.atan2(x,z)-yaw;assert(Math.hypot(x,z)<.9||Math.abs(Math.atan2(Math.sin(off),Math.cos(off)))<.5,'Walker out of frame at '+i)}
  from=[player.x,player.z];eye=[...cam];turn=yaw
 }
 assert(!wrightRide&&!wrightEase)
}
// Walking into the mouth takes the stairs, and the railing stops everyone else.
function walkIn(u,v,run){
 const [x,z]=bassXZ(-99,9);[player.x,player.z]=[x,z];player.h=player.v=0;tick(1/30);
 const [X,Z]=bassXZ(u,v);heading=Math.atan2(X-x,z-Z);keys={KeyW:true,...run?{ShiftLeft:true}:{}};
 for(let i=0;i<60&&!wrightRide;i++)tick(1/30);
 keys={};return !!wrightRide
}
function railing(){
 for(let i=0;i<16;i++)for(const jump of [false,true]){
  const a=i*PI/8;if(Math.sin(a)<-.8)continue;
  [player.x,player.z]=bassXZ(-99+3*Math.cos(a),12.15+3*Math.sin(a));player.h=player.v=0;heading=.5+PI/2+a+PI;
  keys={KeyW:true,ShiftLeft:true};
  for(let j=0;j<40;j++){if(jump&&j%12===2)keys.Space=true;else delete keys.Space;tick(1/30);const [u,v]=bassUV(player.x,player.z);assert(Math.hypot(u+99,v-12.15)>2.2,'Over the opening from '+i)}
  keys={};for(let j=0;j<40;j++)tick(1/30);assert(!wrightRide)
 }
}
function spiral(){
 assert(wrightNear());useThreshold();assert(wrightRide);
 ride()
}
visitSpot(naveXY(-6.6,3),naveXY(-2.24,9),'Nave');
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
spiral();assert(!inBass&&smlHere()>=0);railing();
for(const first1 of [false,true])for(const run of [false,true]){first=first1;for(const down of [true,false]){assert(walkIn(-99,11,run));ride();assert.equal(inBass,down)}}
console.log('PASS Wright, gallery, courtyard, both flights, café and Sterling return')
`,context)

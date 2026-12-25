// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
heightAt=ground=()=>0;doorBlocks=()=>false;collideStreet=()=>{};
menu=null;started=true;
const e={p:[0,10],dx:0,dz:-1,offset:0,len:100,next:[]};
for(const fps of [20,60,120]){
 for(const bus of [false,true]){
  ypd.cars=[];fleet.length=riders.length=shuttleBuses.length=0;
  const obj={x:0,z:0,a:0,s:0,ypd:!bus,next:bus?{}:null,e,t:10};
  (bus?shuttleBuses:ypd.cars).push(obj);
  assert(vehicleAt(0,0));assert(!vehicleAt(0,0,obj));assert(!vehicleAt(3,0));
  const z=(bus?4.34:2.08)+2.16;
  driving={x:0,z,a:0,s:22,slip:0};mode=3;Object.assign(player,{x:0,z,a:0,s:22});keys={KeyW:true};
  for(let i=0;i<fps;i++){driveStep(1/fps);assert(!bodyOverlap(driving,player.x,player.z,player.a,obj))}
  assert(obj.hold>0);keys={KeyS:true};for(let i=0;i<fps;i++)driveStep(1/fps);
  assert(player.z>z+1);
  assert(deeperContact(driving,1.75,0,0,obj));
  assert(!deeperContact(driving,1.75,0,0,obj,{x:1.65,z:0,a:0}));
 }
 shuttleBuses.length=0;ypd.level=0;
 const patrol={x:0,z:4.2,a:0,e,t:5.8,ypd:true,s:7};ypd.cars=[patrol];
 driving={x:0,z:0,a:0,s:0,slip:0};Object.assign(player,{x:0,z:0,a:0,s:0});
 for(let i=0;i<fps&&!patrol.hold;i++)solidPatrol(patrol,1/fps,true);
 assert(patrol.hold>0&&patrol.z>=4.16);
 driving=null;mode=0;player.z=1.8;patrol.hold=0;patrol.s=7;
 for(let i=0;i<fps&&!patrol.hold;i++)solidPatrol(patrol,1/fps,true);
 assert(!insideCruiser(patrol,0,1.8)&&patrol.hold>0);
 console.log('PASS',fps,'FPS, stopped and moving police, bus, pedestrian, reverse, edge contacts')
}
`,context)

// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);
for(const [hall,visit,name,end] of [
 [hillKline,hillKlineVisit,'Kline Tower',16],
 [hillYsb,hillYsbVisit,'Yale Science Building',13],
 [hillKroon,hillKroonVisit,'Kroon Hall',43],
 [hillChem,hillChemVisit,'Sterling Chemistry Laboratory',12]
]){
 assert(hall,name);
 visit();tick(.016);basis();assert(hillEntryPin(player,[]).includes('Entrance'),name);
 const depth=()=>hall===hillKroon?(player.x-hall.X)*hall.c+(player.z-hall.Z)*hall.s:hall.local(player.x,player.z)[1];
 const startAt=depth();
 console.log(name,'outside',startAt,hillRoom(player.x,player.z));
 for(const direction of [1,-1]){
  keys={KeyW:true};
  for(let i=0;i<1500&&direction*(depth()-(direction>0?end:startAt))<0;i++){
    tick(1/60);assert(cam.every(Number.isFinite));
  }
  keys={};
  assert(Math.abs(depth()-(direction>0?end:startAt))<.1,name);assert.equal(hillRoom(player.x,player.z),direction>0?name:'');
  console.log('walk',depth(),hillRoom(player.x,player.z));heading+=PI;player.s=0;
 }
}
`,{...context,TextEncoder})

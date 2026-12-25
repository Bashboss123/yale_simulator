// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();$('gamesOpen').onclick();$('circuitPlay').onclick();$('peerLap').onclick();assert($('publicJoin').hidden);$('cancelRoom').onclick();$('soloLap').onclick();
$('driftCar').setPointerCapture=()=>{};$('driftCar').onpointerdown({pointerId:1});assert(keys.ShiftLeft);$('driftCar').onpointerup();assert(!keys.ShiftLeft);
assert(circuit.len>2450&&circuit.marks.some(p=>p.name==='Science Hill'));
console.log(circuit.len,circuit.marks);
for(const m of circuit.map)assert(circuit.tx(m.x)>=10&&circuit.tx(m.x)<=160&&circuit.tz(m.z)>=10&&circuit.tz(m.z)<=136);
circuitPause();tick(.03);assert.equal(circuit.elapsed,-3);$('lapResume').onclick();
function lap(smart){
 const r=circuit;
 for(let j=0;j<6000&&!r.over;j++){
  const c=r.me;
  if(smart){
   const target=r.pose(c.m+7);
   const diff=Math.atan2(target.x-c.x,c.z-target.z)-c.a;
   const angle=Math.atan2(Math.sin(diff),Math.cos(diff));
   let vmax=22;
   for(let k=0;k<=32;k+=4)if(Math.abs(Math.sin(r.pose(c.m+k+6).a-r.pose(c.m+k-6).a))>.34)vmax=Math.min(vmax,9+k*.4);
   keys.KeyA=angle<-.019;keys.KeyD=angle>.019;keys.KeyW=c.s<vmax;keys.KeyS=c.s>vmax+1
  }
  tick(.04);
  if(j%100===0){batch=[];actors();assert(batch.length&&batch.every(Number.isFinite));hud()}
 }
 console.log(r.kind,r.me.finish,r.me.drift,r.others.map(c=>c.m),$('title').textContent);
 assert(r.over);
}
for(const side of [-1,1]){
 circuitStart('solo');circuit.elapsed=1;const car=circuit.me;car.s=18;
 keys={KeyW:true,ShiftLeft:true,[side>0?'KeyD':'KeyA']:true};
 for(let j=0;j<10;j++)tick(.04);
 assert(car.drifting&&car.slip*side>.2&&car.drift>1&&tireMarks.length);
 keys={};for(let j=0;j<9;j++)tick(.04);
 assert(!car.drifting&&Math.abs(car.slip)<.08)
}
circuitStart('solo');const startAngle=circuit.me.a;
for(let j=0;j<100;j++)tick(.04);
assert.equal(circuit.me.m,0);keys.KeyW=true;
for(let j=0;j<240;j++)tick(.04);
assert.equal(circuit.me.a,startAngle);assert(circuit.me.m<300);
keys={KeyS:true};for(let j=0;j<80;j++)tick(.04);
assert(circuit.me.s<0);recoverCircuit();assert(circuit.me.s===0);
// Barriers hold at every angle, turn the car back and never teleport it.
assert(circuit.walls.rows.every(row=>row.filter(p=>p.open).length>row.length*.9&&row.some(p=>p.arrow)));
for(const side of [-1,1])for(const lean of [.15,.5,1.1,1.57])for(const m of [60,555,900,1300,2400]){
 circuitStart('solo');circuit.elapsed=1;const car=circuit.me,p=circuit.pose(m);
 Object.assign(car,p,{m,s:24,a:p.a+side*lean});keys={KeyW:true};let hit=false;
 for(let j=0;j<120;j++){
  const x=car.x,z=car.z;tick(1/60);hit=hit||car.wall;
  assert(Math.abs(car.offset)<=raceEdge+.01&&Math.hypot(car.x-x,car.z-z)<1.2);
  assert(Math.hypot(cam[0]-car.x,cam[2]-car.z)<12);
 }
 assert(hit);assert(Math.cos(car.a-circuit.pose(car.m).a)>.2&&car.s>3)
}
keys={};
circuitStart('solo');lap(true);assert(circuitBest()>0);
$('lapAgain').onclick();lap(false);assert(!circuit.me.finish);$('lapBack').onclick();assert(!circuit&&!started);
circuitStart('cpu');lap(true);assert(circuit.me.finish&&circuit.others.every(o=>o.m>750));titleScreen();
const out=[],d=duo={cars:true,host:true,channel:{readyState:'open',bufferedAmount:0,send:v=>out.push(JSON.parse(v)),close(){}}};
circuitConnect(d);assert(out[0][0]==='grid');readPeer(d,'["grid","hill"]');assert(out.at(-1)[0]==='ping');readPeer(d,'["pong"]');assert(circuit.start>performance.now());
keys.KeyW=true;circuit.start=performance.now()-500;tick(.03);assert(circuit.me.m>0);
const p=circuit.pose(3,1);readPeer(d,JSON.stringify(['lap',3,1,12,0,p.x,p.z,p.a,-.35]));tick(.02);assert.equal(circuit.others[0].slip,-.35);assert(circuit.others[0].m>=3);
readPeer(d,'["lap",3,1,12,1]');assert(!circuit.others[0].finish);
circuit.start=performance.now()-150000;circuit.elapsed=150;circuit.me.finish=148;
const q=circuit.pose(0,1);readPeer(d,JSON.stringify(['lap',circuit.len,1,0,149,q.x,q.z,q.a]));tick(.01);assert(circuit.over&&$('title').textContent==='You won!');
titleScreen();assert(!duo&&!circuit);beginSession('explore');tick(.02);hud();console.log('PASS circuit')
`,context)

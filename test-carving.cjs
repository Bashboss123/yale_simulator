// The carved tower: solid numbers, sensible heights, a budget, and lamps that do not pile up.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();
const lamps=wallLamps.length;assert(lamps>=24,'lamps '+lamps);
const keep=batch;batch=[];harknessTower();const made=Array.from(rawBatch()).slice(0,batch.length);batch=keep;
assert(made.length%9===0&&made.every(Number.isFinite));
const base=ground(H[1],H[2]);let top=-1e9,wide=0,tris=made.length/27;
for(let i=0;i<made.length;i+=9){top=Math.max(top,made[i+1]-base);if(made[i+1]-base>1&&made[i+1]-base<5)wide=Math.max(wide,Math.hypot(made[i]-H[1],made[i+2]-H[2]))}
assert(top>65&&top<74,'height '+top);assert(wide<11.2,'foot '+wide);assert(tris<90000,'triangles '+tris);
// Each statue stands clear of the wall and is about life size and a quarter.
const f=landmarkFace([0,0],[10,0],0);batch=[];
for(let n=0;n<16;n++){const from=batch.length;carvedFigure(f,5,0,1,2.35,n);let lo=9,hi=-9;const v=rawBatch();for(let i=from;i<batch.length;i+=9){lo=Math.min(lo,v[i+1]);hi=Math.max(hi,v[i+1])}assert(lo>-.01&&hi>2.2&&hi<2.6,'figure '+n+' '+lo+' '+hi)}
batch=keep;
// A lantern on a wall reaches the light of the nearest four lamps after dark.
const lamp=wallLamps[0];cam=[lamp.x+3,lamp.y,lamp.z+3];const night=campusSky.night;campusSky.night=1;const near=gatherLanterns();campusSky.night=night;
assert(near[3]>1,'lamp '+near[3]);assert(glowSources(lamp.x,lamp.z).some(q=>Math.hypot(q[0]-lamp.x,q[2]-lamp.z)<.01));
wallLamps.length=0;harknessTower();assert.equal(wallLamps.length,16);
console.log('PASS Harkness '+top.toFixed(1)+' m, '+Math.round(tris)+' triangles, 16 statues, '+lamps+' wall lanterns');
`,context);

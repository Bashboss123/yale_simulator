// Reuse the renderer harness from test.cjs, replacing its test body.
const fs=require('fs'),vm=require('vm'),assert=require('assert')
const harness=fs.readFileSync('test.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n')
const {context,s}=new Function('require','assert','fs',harness+';return {context,s}')(require,assert,fs)
const footprints=[
 {h:17.7,n:'Beinecke Library',p:[182.7,-217.9,158.7,-230.8,178.3,-266.6,202.3,-253.6]},
 {h:22.4,n:'Woolsey Hall',p:[271.6,-228.9,252.9,-197.4,283.3,-180.3,306.6,-220.1,299.9,-223.7,302.5,-228.4,301.3,-228.9]},
 {h:65.8,n:'Harkness Tower',p:[2.2,8,-2.9,3.6,-6.1,3.2,-6.5,1.2,-3.1,0,1.6,-6.6,6.1,-2.5,8.3,-3.2],y:1},
 {h:11.4,n:'Neon Garage',p:[-97.2,336.4,-87.2,342,-99,362.8,-84.3,371,-89.5,380.2,-86.8,381.7,-93.6,393.7,-121.1,378.2],f:[9.8,14.5]},
 {h:16,n:'Test courtyard',p:[300,300,370,300,370,370,300,370],o:[[310,310,360,310,360,360,310,360]]}
]
const yale={origin:{lat:41.309406,lon:-72.929483},bounds:[-628.6,-1668.5,1043.8,929.2],buildings:footprints,
 roads:[{k:3,o:1,p:[879.3,-270.4,891.3,-268.9,931.9,-252.5,974.4,-239,1043.8,-222.5]},{k:0,p:[-42.8,-18.2,-37.7,-28.3],u:1}],
 areas:[{k:'lawn',p:[-9,-30,81,-149,52,-45]}],trees:[-387.4,688.3,3.4,638.7,-598.2,6.4,-75.3,-67.3,2.2],
 crossings:[{x:314.9,z:361.1,hx:.87,hz:.49,w:13}],places:[{n:'Old Campus',x:73.1,z:59.7,h:0,s:139.5}]}
let h=Buffer.alloc(434*384*2)
for(let i=0;i<434*384;i++)h.writeInt16LE(Math.max(0,2400-10*Math.floor(i/434)),i*2)
const terrain={nx:434,nz:384,step:30,x0:-6500,z0:-7000,h:h.toString('base64')}
const pack={yale,'roof-colours':{n:5,c:['4a515b','a9adad','bbc0c1','949fa7','c1bfb9']},terrain}
if(process.argv[2]){for(let [k,v] of Object.entries(pack))fs.writeFileSync(process.argv[2]+'/'+k+'.json',JSON.stringify(v));process.exit()}
vm.runInNewContext(s+`
start(); assert($('loading').hidden);
assert.equal(sites.length,22);assert(heightAt(B[1],B[2])>0);
let old=buildings.length;assert.throws(()=>applyCampus({yale:{}}));assert.equal(old,buildings.length);
applyCampus(pack);rebuildCampus();
assert(campusActive);assert.equal(streetTrees.length,3);assert(campusGrid);assert.equal(campusPlaces.length,1);
assert.equal(crosswalks.length,1);assert.equal(heightAt(...campusXY(330,330)),0);
assert.equal(heightAt(...campusXY(302,330)),16);assert(heightAt(B[1],B[2])>0);
assert.equal(heightAt(H[1],H[2]),66);assert.equal(buildings.filter(o=>o.campus).length,4);
assert.equal(buildings.find(o=>o.name==='Beinecke Library').color[0],74/255);
let count=buildings.length;applyCampus(pack);rebuildCampus();assert.equal(buildings.length,count);
play();for(let i=0;i<sites.length;i++){jump(i);assert(!heightAt(player.x,player.z));tick(.016);render();assert(cam.every(Number.isFinite))}
for(let i=0;i<3;i++){choose(i);tick(.02);render();assert(batch.every(Number.isFinite))}
applyCampus({yale:pack.yale});rebuildCampus();assert(!campusGrid);assert.equal(dataState.roofs,'Modeled roofs')
console.log('PASS: sample import, optional layers, coordinate conversion, courtyard collisions, repeat imports and travel')
`,{...context,pack,TextEncoder})

const fs=require('fs'),vm=require('vm'),assert=require('assert')
const mock=new Proxy(()=>mock,{get:(t,k)=>k==='getImageData'?((x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})):k==='children'?[mock,mock,mock]:k==='querySelectorAll'?(()=>[]):mock,apply:()=>mock})
let el={};const context={location:{search:""},fetch(){throw Error('Online request during offline test')},assert,console,TextDecoder,document:{getElementById:id=>el[id]??=(new Proxy({id,width:0,height:0,hidden:false},{get:(t,k)=>t[k]??mock[k]})),querySelectorAll:()=>[],createElement:()=>({getContext:()=>mock})},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},performance,innerWidth:1440,innerHeight:900,devicePixelRatio:1,localStorage:{},atob,btoa,URL,Blob}
let s=fs.readFileSync('Yale-Vista.html','utf8').split('<script>')[1].split('</script>')[0]
vm.runInNewContext(s+`
let boot=start;boot();if(!$('loading').hidden || !parts.length)throw Error($('loadtext').textContent);
console.log('static',buildings.length,trees.length,parts.length,parts.reduce((n,m)=>n+m.n,0),'camera',cam,yaw,pitch);
play();tick(.016);render();hud();console.log('spawn',player,cam,'drawn',drawn);console.log(dataState);
assert(campusActive&&flatCampus&&campusGrid&&!rawRelief);
assert.equal(buildings.filter(o=>o.campus).length,2394); // the Watson Center counts as six parts, the buildings over streets add eight, the Art Gallery as three and Becton as two; Harkness rendered separately
assert.equal(buildings.filter(o=>o.color).length,2335);
assert.equal(streetTrees.length,9053);assert.equal(campusPlaces.length,419);
assert.equal(crosswalks.length,551);assert.equal(parks.length,693);
assert.equal(lines.filter(o=>o.campus&&!o.court).length,2389); // without the old walks under Science Hill
// Sterling's courtyard has its own eight paths instead of the seven on the map.
assert.equal(lines.filter(o=>o.court).length,8);
assert.equal(lines.filter(o=>o.under).length,74);
assert(ground(K[1],K[2])>ground(H[1],H[2])+10);

for(let n of [0,1,2]){
 choose(n);keys.KeyW=true;let initial=[player.x,player.z];for(let i=0;i<40;i++)tick(.016);render();hud();
 console.log(n,player,'moved',dist(initial,[player.x,player.z]));assert(dist(initial,[player.x,player.z])>0.3);assert(batch.every(Number.isFinite));keys={};
 if(n===2){keys.KeyE=true;let a=player.h;tick(.1);assert(player.h>a);keys={}}
}
choose(0);for(let i=0;i<sites.length;i++){jump(i);assert(!heightAt(player.x,player.z));tick(.016);render();assert(cam.every(Number.isFinite))}
map();closePanel();help();closePanel();custom();tick(.01);render();closePanel();dataInfo();closePanel()
jump(0);keys.KeyW=true;for(let i=0;i<5000;i++){tick(1/60);assert(!heightAt(player.x,player.z))}console.log('wall test',player.x,player.z)

for(const road of lines.filter(o=>o.under))for(let i=1;i<road.p.length;i++){
 let a=road.p[i-1],b=road.p[i];
 for(let j=0;j<=50;j++)assert.equal(heightAt(a[0]+(b[0]-a[0])*j/50,a[1]+(b[1]-a[1])*j/50),0)
}
console.log('74 covered paths checked');
keys={};map();
let results=[];$('places').replaceChildren=()=>{results=[]};$('places').append=b=>results.push(b);
let furthest=0;
for(const place of campusPlaces){
 $('findPlace').oninput({target:{value:place.name}});
 let selected=results.find(b=>b.textContent===place.name||b.textContent.startsWith(place.name+' · ')||b.textContent.endsWith('  '+place.name)||place.name==='William L. Harkness Hall'&&b.textContent.startsWith('WLH · '));
 assert(selected,place.name);selected.onclick();
 assert.equal(heightAt(player.x,player.z),0,place.name);assert(Number.isFinite(heading));assert(roomAt(player.x,player.z,24),'No way out of '+place.name);
 furthest=Math.max(furthest,dist(place.p,[player.x,player.z]));
}
console.log('419 searches and trips verified. Largest approach offset',furthest);
dataInfo();$('slopes').onclick();assert(rawRelief);assert.equal(stairHeight(K[1],K[2]),0);assert.equal(ground(K[1],K[2]),-.05);assert.equal(ground(H[1],H[2]),0);
$('slopes').onclick();assert(!rawRelief&&ground(K[1],K[2])>20);
const targetParts=buildings.filter(o=>[sites[2][0],sites[8][0],sites[12][0]].includes(o.name));
assert.equal(targetParts.length,5);
assert.deepEqual(targetParts.map(o=>o.h).sort((a,b)=>a-b),[17,23.8,45.7,60.7,77]);
for(const o of targetParts){
 batches.clear();assert(landmarkBuilding(o));
 const a=[...batches.values()][0].a.view();
 assert(a.every(Number.isFinite)&&a.length%27===0);
 const layers=new Set(a.filter((v,i)=>i%9===5));
assert(layers.has(o.name===sites[2][0]?107:o.name===sites[8][0]?15:17));
 console.log(o.name,o.h,a.length/27,'triangles');
}
batches.clear();
assert(sci&&steep&&hillKline);assert.equal(buildings.filter(o=>courtModel(o)).length,5);
// Steep Café is drawn by steep.js and has a test of its own.
const courtParts=buildings.filter(o=>courtModel(o)&&courtModel(o)!=='pavilion');
for(const o of courtParts){
 batches.clear();assert(landmarkBuilding(o));
 const verts=[...batches.values()][0].a.view();
 assert(verts.every(Number.isFinite)&&verts.length%27===0);
 const texIds=new Set(verts.filter((v,i)=>i%9===5));
 assert(texIds.has(['commons','woolsey'].includes(courtModel(o))?15:22));
 console.log(o.name,o.h,verts.length/27,'triangles')
}
const hall=courtParts.find(o=>courtModel(o)==='commons');
const {a,cx,cz,length,c}=axisFrame(hall.p);
for(let i=-2;i<length+2;i+=.12)assert.equal(heightAt(a[0]+i*cx,a[1]+i*cz),0,'Rotunda passage '+i);
for(let n=0;n<32;n++){
 let r=PI*n/16;
 assert.equal(heightAt(a[0]+c*cx+6.4*Math.cos(r),a[1]+c*cz+6.4*Math.sin(r)),0)
}
const arcade=landmarkFace(hall.p[14],hall.p[0],0);
for(let u=.5;u<arcade.len-.5;u+=.25){
 const [x,,z]=arcade.pt(u,0,-2.92);assert.equal(heightAt(x,z),0,'Colonnade '+u);
}
let [cx1,,cz1]=arcade.pt(1.1,0,-.87);assert(heightAt(cx1,cz1)>0);
choose(0);play();player.x=a[0]-cx;player.z=a[1]-cz;
heading=Math.atan2(cx,-cz);keys={};onkeydown({code:'KeyF'});for(let k=0;k<32;k++)tick(1/60);keys={KeyW:true};for(let k=0;k<Math.ceil((length+2)*60/2.45);k++){if(nearestThreshold()&&!nearestThreshold().open)onkeydown({code:"KeyF"});tick(1/60);}
assert(dist([player.x,player.z],[a[0]+(length+1)*cx,a[1]+(length+1)*cz])<.07);keys={};
map();
for(const [alias,idx] of [['HQ',21],['Beinecke Plaza',3],['SML',2],['YSB',19],['YSB Pavilion',20],['YSC',15],['Schwartzman Center',15],['Rotunda',15],['Commons',15]]){
 $('findPlace').oninput({target:{value:alias}});if(alias==='YSB')assert.equal(results[0].textContent,'Yale Science Building · Walk in');else if(alias==='Beinecke Plaza')assert.equal(results[0].textContent,'Beinecke Plaza · Sunken garden');
 else assert(results[0].textContent.endsWith(sites[idx][0]),alias);
}
closePanel();
console.log('Rotunda traversal, colonnade, columns and all new aliases verified');
for(const i of [2,3,8,12,15,19,20,21]){
 for(const n of [0,2]){
  choose(n);jump(i);tick(.016);render();assert(cam.every(Number.isFinite));assert(!n?look>0:look<0);
  assert(cam[1]>ground(cam[0],cam[2])+heightAt(cam[0],cam[2]));
  if(!n)assert(!heightAt(player.x,player.z))
 }
}
console.log('PASS');
`,{...context,TextEncoder})

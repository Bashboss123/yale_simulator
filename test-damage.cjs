// Dents, lamps, cracks, smoke and repairs, on the isolated browser mocks.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
{heightAt=ground=()=>0;doorBlocks=()=>false;collideStreet=()=>{};streetSolid=()=>null;
menu=null;started=true;graphicsMode=2;time=10;
const flat=l=>l.every(Number.isFinite);
function set(speed,z=3.1,kind=0){
 fleet.length=riders.length=ypd.cars.length=0;hurtCars.clear();crashBits.length=0;
 const car={x:0,z,s:speed,a:0,id:0,kind,paint:paintwork[0],slip:0,parked:false,e:{dx:0,dz:-1,p:[0,10],offset:0,len:200,w:11.5,next:[]},t:6.9};
 fleet.push(car);driving=car;mode=3;Object.assign(player,{x:0,z,a:0,s:speed});driveYaw=heading=0;keys={};cam=[0,2,9];dir=[0,0,-1];return car
}
// Into the back of a parked car: my nose, its tail.
const me=set(18),target={x:0,z:-1.3,a:0,s:0,slip:0,parked:true,id:2,kind:1,paint:paintwork[1]};fleet.push(target);
driveStep(1/60);
assert(me.dmg.front>.3&&!me.dmg.rear&&target.dmg.rear>.3&&!target.dmg.front,'both cars marked on the right ends');
assert(crashBits.length>10);
const level=me.dmg.front;time+=.05;player.s=17;driveStep(1/60);assert(me.dmg.front===level,'one crash counts once');
// Each body style bends into something finite, and only the hurt car changes.
for(let kind=0;kind<carStyles.length;kind++){
 const c=set(0,3,kind),q=carStyle(c),plain=carMesh(q,0,false,0,false,true),copy=Float32Array.from(plain);
 for(const [r,f,nr,nf,v] of [[.3,2,0,1,20],[-.5,2,0,1,16],[.9,0,1,0,18],[-.9,.8,-1,0,15],[0,-2,0,-1,17]]){time+=1;markCar(c,r,f,nr,nf,v)}
 const bent=hurtMesh(c,plain,'t',true);
 assert(flat(bent)&&bent.length>plain.length&&bent.length<plain.length*2.2&&bent.wheels===plain.wheels,'mesh '+q.name+' '+bent.length+' '+plain.length);
 assert(copy.every((v,i)=>v===plain[i]),'the shared body stays whole');
 let nose=-9,was=-9,low=9,most=0;for(let i=0;i<plain.length;i+=9){if(plain[i+1]>.5&&plain[i+1]<.8&&Math.abs(plain[i])<.5){was=Math.max(was,plain[i+2]);nose=Math.max(nose,bent[i+2])}low=Math.min(low,bent[i+1]);most=Math.max(most,Math.hypot(bent[i]-plain[i],bent[i+1]-plain[i+1],bent[i+2]-plain[i+2]))}
 assert(nose<was-.08&&low>=-.02&&most<.85,q.name+' nose '+was+' > '+nose+' low '+low+' most '+most);
 // Tires stay round.
 for(const [a,b] of plain.wheels)for(let i=a;i<b;i+=9)if(Math.abs(plain[i])<.9&&Math.abs(plain[i])>.61&&Math.hypot(Math.abs(plain[i+2])-q.axle,plain[i+1]-(q.tire-.008))<q.tire)assert(plain[i]===bent[i]&&plain[i+2]===bent[i+2]);
 assert(c.dmg.lamps[0]&&c.dmg.lamps[1]&&lampsLeft(c)===0&&engineLeft(c)<.95&&engineLeft(c)>=.8);
 batch=[];smokeCount=0;drawVehicles();drawDamage();assert(flat(batch)&&smokeCount>4,'smoke '+smokeCount);
 assert(flat(smokeCards.subarray(0,smokeCount*8)));
}
// A tap leaves no mark. A wall, a pole and a sideswipe do, each on its own side.
const tap=set(2.5);heightAt=(x,z)=>z<.95?8:0;driveStep(1/60);assert(!tap.dmg);
const wall=set(15);driveStep(1/60);assert(wall.dmg?.front>.4&&!wall.dmg.left&&!wall.dmg.right);
const back=set(-8,-3.1);heightAt=(x,z)=>z>-1?8:0;driveStep(1/60);assert(back.dmg?.rear>.1&&!back.dmg.front);heightAt=()=>0;
const pole=set(12);streetSolid=()=>({x:.7,z:.9});driveStep(1/60);assert(pole.dmg.front>.3&&pole.dmg.hits[0].wide<.7&&pole.dmg.lamps[1]&&!pole.dmg.lamps[0]);streetSolid=()=>null;
const side=set(10);markAt(side,.95,3.4,10,false);assert(side.dmg.right>.2&&!side.dmg.front);
// Bits land and are swept up. Cars left far behind get repaired, the one being driven does not.
for(let i=0;i<60*26;i++)stepDamage(1/60);assert(!crashBits.length);
time+=100;player.x=900;stepDamage(2.1);assert(side.dmg);driving=null;stepDamage(2.1);assert(!side.dmg&&!hurtCars.size);
// Many wrecks do not pile up in memory.
for(let i=0;i<60;i++){const c={x:0,z:i*9,a:0,id:i,kind:i%8,paint:[1,1,1]};time+=1;markCar(c,0,2,0,1,12)}
assert(hurtCars.size===60);stepDamage(2.1);assert(hurtCars.size===36);
console.log('PASS dents, lamps, cracks, smoke, walls, poles, one mark per crash, repairs')
}
`,context)

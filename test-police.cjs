// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
const runPolice=(n)=>{for(let i=0;i<n;i++){time+=.05;policeStep(.05)}};
runPolice(4);assert(ypd.cars.length);assert(!ypd.level);
const occupied=fleet.find(car=>!car.parked);
[player.x,player.z]=stepOutSpot(occupied);takeWheel(occupied);
assert(driving===occupied&&ypd.level===1);
assert(!$('yaleAlert').hidden&&$('alertSubject').textContent.includes('Carjacking'));
assert($('alertBody').textContent.includes('Yale Police'));
runPolice(12);assert(!ypd.hold);
sequence=null;
policeReport('hit');assert.equal(ypd.level,3);
policeReport('damage');policeReport('damage');assert.equal(ypd.level,4);
policeHUD();assert(!ypd.badge.hidden);
assert($('alertSubject').textContent.includes('Property damage'));
questActive=true;questBits=3;
heightAt=ground=()=>0;doorBlocks=()=>false;
runPolice(1);const patrol=ypd.cars[0];
Object.assign(patrol,{x:player.x,z:player.z+36,a:0,officer:null,stuck:false});
ypd.scan=0;player.s=0;
runPolice(18);assert(ypd.seen&&ypd.siren>0);assert(patrol.z<player.z+36);
batch=[];cam=[player.x,2,player.z];drawVehicles();assert(batch.length&&batch.every(Number.isFinite));
for(let i=0;i<240&&ypd.level&&!patrol.officer;i++)runPolice(1);
assert(patrol.officer);cam=[patrol.x,2,patrol.z];batch=[];drawPolice();assert(batch.length&&batch.every(Number.isFinite));
runPolice(110);assert.equal(sequence?.kind,'bust');for(let i=0;i<120&&sequence;i++){batch=[];sequenceActors();assert(batch.length&&batch.every(Number.isFinite));sequenceStep(1/30);assert(cam.every(Number.isFinite))}
assert(!sequence&&$('prison').hidden===false);assert(!ypd.level&&!driving&&!mode&&questBits===3&&questActive);
policeHUD();assert(ypd.badge.hidden);
assert($('alertSubject').textContent.includes('All clear')&&$('alertBody').textContent.includes('detained'));
policeReport('theft');runPolice(5);
heightAt=()=>9;runPolice(12);assert(!ypd.seen&&ypd.lost>0);runPolice(240);
assert(!ypd.level&&questBits===3&&questActive);
assert($('alertBody').textContent.includes('search has ended'));
runPolice(125);assert($('yaleAlert').hidden);
heightAt=()=>0;
const parked=fleet.find(c=>c.parked&&!c.taken);
[player.x,player.z]=stepOutSpot(parked);takeWheel(parked);
assert(ypd.level===1&&$('alertSubject').textContent.includes('burglary'));
$('alertDismiss').onclick();assert($('yaleAlert').hidden);
titleScreen();assert(!ypd.level&&$('yaleAlert').hidden);
// No flying during a chase, by key, button or roof visit; free again afterwards.
initSession: {beginSession('explore');sequence=null;dorm=null;
 questActive=false;const [fx,fz]=clearPoint(sites[0][4],sites[0][5]);player.x=fx;player.z=fz;choose(2);assert.equal(mode,2);player.h=40;
 ypd.last={};policeReport('theft');assert(ypd.level);runPolice(1);assert.equal(sequence?.kind,'drop');assert.equal(mode,0);
 for(let i=0;i<200&&sequence;i++)sequenceStep(1/30);assert(!sequence&&player.h<30);
 choose(2);assert.equal(mode,0);const roofAt=player.h;visitRoof(2);assert.equal(mode,0);assert.equal(player.h,roofAt);
 ypd.level=0;runPolice(1);choose(2);assert.equal(mode,2);choose(0)}
console.log('PASS police dispatch, pursuit, geometry, arrest, evasion, challenge preservation')
`,context);

// Beinecke Plaza: a whole terrace, a clear way to solid rotunda doors, and the cenotaph.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
// The terrace has no holes between its steps and the wall of the staircase.
for(let u=63;u<=77;u+=.25)for(let v=-27;v<=-12.2;v+=.25)if(plazaIn(u,v)>plazaDeep+.1)assert(Math.abs(terraceRise(...hewittXY(u,v))-plazaRise)<1e-6,u+' '+v);
const d=entrances.find(e=>e.id==='Rotunda west'),[U,V]=bkLocal(d.x,d.z);assert.equal(d.kind,'solid');
// Nothing stands within 2.5 m of the line from the plaza to the doors.
const at=(t,s)=>[d.x-d.dx*t-d.dz*s,d.z-d.dz*t+d.dx*s];
for(let t=1;t<14;t+=.2)for(let s=-2.5;s<=2.5;s+=.25){const p=at(t,s);assert(!Number.isFinite(supportAt(...p)),'bench at '+t+' '+s);if(t<11&&Math.abs(s)<1.6)assert(!heightAt(...p),'wall at '+t+' '+s)}
// The wall beside the doors is solid, and the doorway is open behind it.
assert(heightAt(...at(-.2,2))&&heightAt(...at(-.2,-2))&&!heightAt(...at(-.2,0))&&!heightAt(...at(-2,2)));
// Every line of the inscription fits on the tablet.
const save=batch;let low=9,high=-9,n=0;batch=new Strip();
const f=landmarkFace([0,0],[4,0],0),plain=quad;quad=(...a)=>{n++;for(const p of a.slice(0,4)){low=Math.min(low,p[0]);high=Math.max(high,p[0])}};
tabletLine(f,'might not perish from the Earth',2,0,.155,0,white);quad=plain;batch=save;
assert(n>60&&low>.1&&high<3.9&&Math.abs(low+high-4)<.1);
console.log('PASS plaza terrace, entrance and cenotaph',low.toFixed(2),high.toFixed(2))
`,context)

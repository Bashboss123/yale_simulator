// Third person indoors, the open Porter gate, swing doors into Starr, the ramps
// at Miller Gate, and no teleporting during a challenge.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();first=false;const flat=()=>Math.hypot(cam[0]-player.x,cam[2]-player.z);
const settle=(n=60)=>{for(let i=0;i<n;i++){time+=1/60;tick(1/60)}};
function lowest(){batch=[];actors();assert(batch.length&&batch.every(Number.isFinite));let low=1e9;for(let i=0;i<batch.length;i+=9)if(Math.hypot(batch[i]-player.x,batch[i+2]-player.z)<.5)low=Math.min(low,batch[i+1]);return low}
function third(name,floor){settle();assert(flat()>1.05,name+' camera '+flat());const low=lowest();assert(Math.abs(low-floor)<.12,name+' feet '+(low-floor));console.log(name,'camera',flat().toFixed(2),'m back')}
// Sterling nave, an upper stack floor, Starr
visitSpot(naveXY(2.24,14),naveXY(2.24,40),'nave');assert.equal(smlHere(),0);third('Sterling',naveFrame.Y);
visitSpot(naveXY(-20,30),naveXY(-20,40),'starr');assert.equal(smlHere(),1);third('Starr',naveFrame.Y);
visitSpot(naveXY(2,58),naveXY(2,64),'stack');smlTier=5;[player.x,player.z]=naveXY(2,60);third('Stacks',naveFrame.Y+2.78*5);smlTier=0;
// In from the street: the carved doors open outward, and the glazed ones open by themselves
for(const side of [-1,1]){
 visitSpot(naveXY(2.24*side,-4),naveXY(2.24*side,9),'Sterling');useThreshold();settle(40);const door=entrances.find(e=>e.id==='Sterling '+side),glass=entrances.find(e=>e.id==='Sterling inner '+side);
 assert(door.open&&door.angle<-1.5&&!glass.angle);keys={KeyW:true};let most=0;for(let i=0;i<330;i++){time+=1/60;tick(1/60);most=Math.min(most,glass.angle)}keys={};
 assert(most<-1.5&&smlXY(player.x,player.z)[1]>7,'stuck at '+smlXY(player.x,player.z));settle(90);assert(glass.angle===0)
}
// The camera never leaves the building, wherever you look
visitSpot(naveXY(2.24,8),naveXY(2.24,40),'nave');for(let a=0;a<6.3;a+=.3){heading=a;settle(8);const q=smlXY(cam[0],cam[2]);assert(q&&smlIndex(...q)>=0,'outside at '+a)}
// Bass
{const d=bassDoors[0];visitBass(d);[player.x,player.z]=bassXZ(-20,1);inBass=true;third('Bass',bassHeight(player.x,player.z));inBass=false}
// Beinecke lobby, stairs and balcony
visitSpot(hewittXY(8,0),bkOrigin,'Beinecke');third('Beinecke',ground(...bkOrigin));
bkUp=true;[player.x,player.z]=hewittXY(11,-13);third('Mezzanine',ground(...bkOrigin)+.05+bkFloor);
keys={KeyV:false};onkeydown({code:'KeyV'});assert(first);settle(2);assert(flat()<.01);onkeydown({code:'KeyV'});assert(!first);bkUp=false;
// Porter gate: open, passable and nothing to press
{const d=entrances.find(e=>e.id==='Noah Porter Gate'),g=perimeter.find(g=>g.porter);assert(d.open&&d.angle>1.5);
 [player.x,player.z]=g.at(0,1);assert(nearestThreshold()!==d);useThreshold();closePanel();settle(90);assert(d.open&&d.angle>1.5);
 for(let t=-3;t<=3;t+=.1)assert(!doorBlocks(...g.at(0,t),.25),'gate blocks at '+t);setEntrances();assert(entrances.find(e=>e.id==='Noah Porter Gate').open)}
// Leather doors swing by themselves, either way
for(const d of entrances.filter(e=>e.kind==='leather'))for(const side of [-1,1]){
 resetMotion();mode=0;player.x=d.x+d.dx*side*1.9;player.z=d.z+d.dz*side*1.9;heading=Math.atan2(-side*d.dx,side*d.dz);keys={KeyW:true};
 for(let i=0;i<110;i++){time+=1/60;tick(1/60)}keys={};
 assert(((player.x-d.x)*d.dx+(player.z-d.z)*d.dz)*side<-.5,d.id+' blocked');for(let i=0;i<200;i++){player.x=d.x+20;swingDoors(1/60)}assert.equal(d.angle,0)
}
assert.equal(entrances.filter(e=>e.kind==='leather').length,2);
// The archway behind the display cases: glazed doors to Selin Courtyard, both ways, and no ledge
{const d=entrances.find(e=>e.id==='Selin Courtyard aisle'),[u,v]=smlXY(d.x,d.z);assert(d.kind==='glazed'&&d.push&&Math.abs(u-11.2)<.1&&Math.abs(v-8.35)<.1&&d.w>1.2)}
for(const id of ['Selin Courtyard','Selin Courtyard aisle']){const d=entrances.find(e=>e.id===id);assert.equal(d.kind,'glazed');assert(!sterlingCases.some(([s,k])=>s===1&&k===36));
 for(const side of [-1,1]){resetMotion();mode=0;player.x=d.x+d.dx*side*2.2;player.z=d.z+d.dz*side*2.2;heading=Math.atan2(-side*d.dx,side*d.dz);keys={KeyW:true};let last=null,wide=0;
  for(let i=0;i<150;i++){time+=1/60;tick(1/60);wide=Math.max(wide,Math.abs(d.angle));const y=ground(player.x,player.z);if(last!==null)assert(Math.abs(y-last)<.05,'ledge in the archway');last=y}keys={};
  assert(wide>1&&((player.x-d.x)*d.dx+(player.z-d.z)*d.dz)*side<-.5,'courtyard door blocked from '+side);for(let i=0;i<200;i++){player.x=d.x+30;swingDoors(1/60)}assert(Math.abs(d.angle)<.01)}}
// Miller Gate: steps in the middle, a smooth ramp on both sides, level landing
{const f=flights.find(f=>f.id===1344490322);assert(f?.ramp);
 for(const s of [-1,1]){let last=null,jump=0;for(let d=0;d<=f.length+f.landing-.02;d+=.05){const y=ground(...f.at(d,s*(f.w/2+.5)));if(last!==null)jump=Math.max(jump,Math.abs(y-last));last=y;assert(!heightAt(...f.at(d,s*(f.w/2+.5))),'wall on ramp '+s+' at '+d)}assert(jump<.03,'step on ramp '+jump);assert(Math.abs(last-f.low-f.rise)<.01)}
 let steps=0,last=null;for(let d=.02;d<f.length;d+=.05){const y=ground(...f.at(d,0));if(last!==null&&y-last>.05)steps++;last=y}assert(steps>=f.n-1)}
// Challenge: nothing moves the player at once, and pausing is no way around it
[player.x,player.z]=clearPoint(H[4],H[5]);resetMotion();toggleChallenge();assert(questActive);const home=[player.x,player.z];
const tries=[()=>jump(2),()=>visitSpot([0,0],[1,1],'x'),()=>jumpGate(collegeGates[0]),()=>hallTour(halls[0]),()=>visitRoof(2),watchElm,visitTomb,visitPhelps,()=>visitBass(bassDoors[0]),()=>goSteps(stepTours[0][1]),visitBells,visitGilmore,hillKlineVisit,()=>questTravel(0)];
for(const f of tries){f();assert.equal(dist(home,[player.x,player.z]),0,String(f))}
map();$('tour').onclick();assert.equal(dist(home,[player.x,player.z]),0);
for(const q of ['steep','payne whitney','wlh','roof','sweet','davenport','phelps']){map();const field=$('findPlace');field.value=q;const made=[];const old=document.createElement;document.createElement=t=>{const b=old.call(document,t);made.push(b);return b};field.oninput({target:field});document.createElement=old;for(const b of made)if(b.onclick){b.onclick();assert.equal(dist(home,[player.x,player.z]),0,q)}}
toggleChallenge();assert(!questActive);jump(3);assert(dist(home,[player.x,player.z])>40);toggleChallenge();assert(questActive&&dist(home,[player.x,player.z])<1);
console.log('PASS third person indoors, open gate, swing doors, ramps, no teleporting')
`,{...context,TextEncoder})

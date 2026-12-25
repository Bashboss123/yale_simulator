// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
assert.equal(gameSpots.length,12);assert(roseSeries.length===292&&roseSeries.at(-1)===4947);
assert.equal(ground(...wellStair.at(0)),wellStair.low);
const rightOf=(eye,target,p)=>((target[0]-eye[0])*(p[1]-eye[1])-(target[1]-eye[1])*(p[0]-eye[0]))/dist(eye,target);
const upper=flights.find(f=>f.id===802073122);
const lateral=rightOf(sites[2].slice(4,6),upper.b,roseCenter);
console.log('Sterling right offset',lateral);
assert(lateral< -8&&!onSteps(...roseCenter)&&!heightAt(...roseCenter));
const front=center(buildings.find(o=>courtModel(o)==='commons').p.slice(0,2));
const eye=sites[15].slice(4,6);
console.log('Rotunda right offsets',rightOf(eye,front,wellStair.a),rightOf(eye,front,wellStair.b));
goSteps('Hewitt');assert(dist([player.x,player.z],wellStair.at(wellStair.length+3.6))<.01);
for(let i=0;i<=wellStair.n;i++){
 const f=wellStair,t=i*f.depth;
 for(const b of [-2,0,2]){
  const q=f.at(t,b);assert(rightOf(eye,front,q)>3);assert(!heightAt(...q));assert(Math.abs(f.local(...q)[0]-t)<1e-6)
 }
}
let hits=[];$('places').replaceChildren=()=>{hits=[]};$('places').append=b=>hits.push(b);
function find(q){map();$('findPlace').oninput({target:{value:q}});assert(hits.length);hits[0].onclick()}
find('women’s table');console.log('Rose',ground(...roseCenter),heightAt(...roseCenter),onSteps(...roseCenter),dist(roseCenter,[player.x,player.z]));
tick(.016);basis();batch=[];waterRose();assert(batch.length&&batch.every(Number.isFinite));
const pole=hewittXY(49,flagV);
assert(Math.abs(dist(pole,hewittXY(49,-24))-12)<.001);
assert(gardenBlock(...pole)&&!gardenBlock(...hewittXY(49,4)));
assert(!heightAt(...hewittXY(49,-18)));
find('flag');assert(dist([player.x,player.z],hewittXY(51,flagV+13))<.01);tick(.016);basis();batch=[];drawLedyard();assert(batch.length&&batch.every(Number.isFinite));
find('harvard');assert(menu==='rivalry');
for(let i=0;i<gameSpots.length;i++){
 const t=gameSpots[i];gameCard();$('stamp'+i).onclick();
 const start=[player.x,player.z],r=dist(start,t);
 console.log(i,gameStops[i][1],r.toFixed(1),heightAt(...t));
 tick(.016);basis();batch=[];drawTokens();assert(batch.length&&batch.every(Number.isFinite));
 keys={KeyW:true};
 for(let k=0;k<r*30/2.45+5&&!(gameMask&(1<<i));k++){tick(1/30);checkTokens()}
 assert(gameMask&(1<<i),'Blocked pickup '+i)
 assert.equal(gameCount(),i+1)
}
assert.equal(gameMask,gameAll);assert.equal(+localStorage.eliGame,gameAll);assert.equal(menu,'rivalry');
$('goldToggle').onclick();assert(!gameGold);
console.log('PASS score, reward, fountain and stairs')
`,{...context,TextEncoder})

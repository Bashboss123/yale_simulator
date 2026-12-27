// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
let pitches=[];
context.AudioContext=class {
 constructor(){this.currentTime=0}
 createOscillator(){return {frequency:{},connect(){},start(){pitches.push(this.frequency.value)},stop(){}}}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
};
context.document.getElementById('chimes').children=Array.from({length:8},()=>({classList:{toggle(){}}}));
vm.runInNewContext(s+`
initGL=()=>{};start();play();
let hits=[];$('places').replaceChildren=()=>{hits=[]};$('places').append=b=>hits.push(b);
map();$('findShops').onclick();assert.equal(hits.length,shopStops.length);
for(const b of hits){b.onclick();assert(!heightAt(player.x,player.z));assert(Number.isFinite(heading))}
map();$('findPlace').oninput({target:{value:'clocks'}});assert.equal(hits.length,2);
for(const b of hits){b.onclick();assert(!heightAt(player.x,player.z))}
jump(0);
assert(!heightAt(player.x,player.z));assert(bellAction());useThreshold();assert(peal.inside);
function climb(key){
 keys={[key]:true,ShiftLeft:true};
 for(let i=0;i<540;i++){tick(1/30);assert(cam.every(Number.isFinite))}
 keys={}
}
climb('KeyW');assert(bellsAtTop());batch=[];buildBellStair();assert(batch.length&&batch.every(Number.isFinite));

hud();assert(!$('scoreBox').hidden);
questActive=true;questBits=31;
for(const i of [0,1,3,4,5,6,7,8,9,2]){
 onkeydown({code:'KeyB'});assert.equal(menu,'songbook');$('tune'+i).onclick();assert(!menu);
 const notes=towerSongs[i].notes;
 onkeydown({code:'Digit'+(notes[0].key%8+1)});assert(bellLesson.miss);assert.equal(bellLesson.pos,0);
 for(const [j,n] of notes.entries()){
  const last=i===2&&j===notes.length-1;
  if(j%3===0)$('chimes').children[n.key-1].onclick();
  else onkeydown({code:(j%3===1?'Digit':'Numpad')+n.key});
  // The last note of First Light starts the echo, which takes over the bells.
  if(last)assert(archive.echo&&!bellLesson);else assert.equal(bellLesson.pos,j+1)
 }
 assert.equal(questBits,31);
 if(menu)closePanel();
 if(i!==2){onkeydown({code:'KeyR'});assert.equal(bellLesson.pos,0)}
 console.log('PASS',towerSongs[i].title)
}
$('songsBtn').onclick();$('freeBells').onclick();assert(!bellLesson);
climb('KeyS');hud();assert($('scoreBox').hidden);
`,{...context,TextEncoder})

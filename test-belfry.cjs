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
onkeydown({code:'Digit8'});assert.equal(peal.note,7);time+=.3;useThreshold();assert.equal(peal.note,0);
hud();assert(!$('chimes').hidden);render();
for(let i=0;i<8;i++){time+=.24;$('chimes').children[i].onclick();assert.equal(peal.note,i)}
climb('KeyS');assert.equal(peal.step,0);useThreshold();assert(!peal.inside);
useThreshold();jump(2);assert(!peal.inside);console.log('PASS Harkness doorway, spiral, carillon and return')
`,{...context,TextEncoder})

assert.equal(pitches.length,80);
const notes=pitches.filter((p,i)=>i%8===1).slice(2);assert(notes.every((p,i)=>!i||notes[i-1]<p));
console.log('PASS every shop, both clock shortcuts and 8 synthesized pitches',notes)

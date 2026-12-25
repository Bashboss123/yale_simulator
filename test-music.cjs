// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
let count=0;
context.AudioContext=class {
 constructor(){this.currentTime=0;this.state='running'}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}},connect(){}}}
 createOscillator(){return {frequency:{},connect(){},start(t){assert(Number.isFinite(t));count++},stop(){}}}
};
vm.runInNewContext(s+`
window={};started=true;musicStart();
for(let i=1;i<330;i++){musicCtx.currentTime=i/10;musicTick()}
assert(musicBeat>64);$('soundtrack').onclick();assert(!musicOn&&localStorage.yaleMusic==='off');
$('soundtrack').onclick();assert(musicOn&&localStorage.yaleMusic==='on');
`,context)
assert(count>60);console.log('Music notes',count)

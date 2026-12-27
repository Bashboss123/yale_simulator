// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();
let gates=0,tests=0,misses=0;
for(let i=0;i<5;i++){
 runNext=i;beginSession('run');
 const r=sprintRun;
 for(const row of r.rows){
  for(const lane of [-1,0,1]){const [x]=runOffset(runPoint(row.at),lane*laneWidth);if(Math.abs(x-lane*laneWidth)>1e-6)misses++;tests++}
  gates++
 }
 for(let t=0;t<r.length;t+=.15){
  const p=runPoint(t);assert(navePass(...naveXY(0,p.y-t+r.progress))>0);
  assert(Math.abs(runPoint(t+.1).y-p.y-.1)<1e-6)
 }
 onkeydown({code:'ArrowRight'});onkeydown({code:'ArrowRight',repeat:true});assert.equal(r.lane,1);
 $('runLeft').onpointerdown({button:0,preventDefault(){}});$('runLeft').onclick({detail:1});assert.equal(r.lane,0);
 onblur();assert.equal(menu,'runCard');runTick(.05);assert.equal(r.pause,2.5);$('runResume').onclick();
 let elapsed=-1;
 for(let j=0;j<5000&&!r.done;j++){
  const n=r.rows.find(o=>!o.passed);
  if(n?.kind==='gap'){if(r.elapsed-elapsed>.12)$('lane'+runSideNames[n.lane+1]).onclick()}else if(n&&(n.at-r.progress)/r.v<.33)$(n.kind==='jump'?'runJump':'runDuck').onclick();
  runTick([.016,.05,.033,.021][j%4]);
  if(n?.passed)elapsed=r.elapsed;
  assert(cam.every(Number.isFinite));
 }
 assert(r.done&&r.score===r.rows.length&&r.hits===0)
}
console.log('Checked',gates,'gates',tests,'lanes',misses,'failures');
assert.equal(misses,0)
`,context)

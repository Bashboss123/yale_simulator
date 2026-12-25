// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
context.document.getElementById('chimes').children=Array.from({length:8},()=>({classList:{toggle(){}}}));
vm.runInNewContext(s+`
let testSeed=42;Math.random=()=>((testSeed=(Math.imul(1664525,testSeed)+1013904223)>>>0)/4294967296);
initGL=()=>{};start();play();
// The game refuses to teleport during a challenge, so the test steps out to place the player.
const place=fn=>{questActive=false;fn();questActive=true};
onkeydown({code:'KeyJ'});assert.equal(menu,'quests');assert(!questBits);
assert(!questStops[6].join(' ').match(/ysb|science building/i));assert.equal(questStops.length,8);assert(!questActive);questWin(3);assert(!questBits);
closePanel();choose(2);assert.equal(mode,2);questBoard();$('toggleQuest').onclick();assert(questActive&&mode===0);
onkeydown({code:"Digit3"});assert(mode===0);questBoard();$('toggleQuest').onclick();choose(2);assert.equal(mode,2);
questBoard();$('toggleQuest').onclick();assert(questActive&&mode===0);questBoard();
assert(!/back wall|seal|carpet|stairs|uphill|balcony|glass|basement|archive/i.test($("content").innerHTML.replace(/<[^>]+>/g," ")));
assert(!$('content').innerHTML.includes('Gutenberg'));assert(!$('content').innerHTML.includes('T. rex'));
const origin=[player.x,player.z];
for(let i=1;i<8;i++){assert(!questReady(i));assert(!questWin(i));questTravel(i);assert.equal(menu,'quests');assert.equal(dist(origin,[player.x,player.z]),0)}
function checkChain(current){
 assert.equal(questNext(),current);
 for(let i=0;i<8;i++)if(i!==current)assert(!questWin(i));
 assert.equal(questCount(),current)
}
function dismissClue(i){
 assert.equal(menu,'trail');assert($('content').innerHTML.includes(trailClues[i][1]));
 $('continueTrail').onclick();checkChain(i+1)
}
checkChain(0);
$('quest0').onclick();assert(!questBits&&!menu);assert.equal(dist(origin,[player.x,player.z]),0);place(visitTomb);useThreshold();keys={KeyW:true};
for(let j=0;j<560;j++){time+=1/60;tick(1/60)}
keys={};assert(cryptRoom());useThreshold();assert(!questDone(0));
function strideTo(key,steps){
 keys={[key]:true};
 for(let j=0;j<steps;j++){time+=1/60;tick(1/60)}keys={}
}
strideTo('KeyD',110);strideTo('KeyW',45);
assert.equal(nearbyAction(),'Inspect');console.log('seal',cryptLocal(player.x,player.z),nearbyAction());
useThreshold();useThreshold();assert(below);assert(!basementSkullNear());
strideTo('KeyW',1140);showThreshold();
console.log('basement',vaultLocal(player.x,player.z),nearbyAction());
assert.equal(nearbyAction(),'Steal the ivory skull');assert(!$('useDoor').hidden);
$('useDoor').onclick();assert(questDone(0));dismissClue(0);assert(below);assert(!nearbyAction());
strideTo('KeyS',1140);useThreshold();assert(!below);
place(()=>visitSpot(hewittXY(13.85,0),bkOrigin,'Beinecke Library',0));useThreshold();assert(bkRide);for(let i=0;i<125;i++)tick(1/60);
bkUp=true;[player.x,player.z]=hewittXY(0,-14);useThreshold();assert.equal(menu,'bible');assert(!questDone(1));$('readClue').onclick();assert(questDone(1));checkChain(2);closePanel();
for(let i=2;i<=4;i++){
 const before=[player.x,player.z],v=roamers[[1,2,0][i-2]];
 questBoard();$('quest'+i).onclick();assert.equal(menu,'map');assert.equal(mapTarget,v.i);
 $('bigmap').onclick({target:{getBoundingClientRect:()=>({left:0,top:0,width:1060,height:1060})},clientX:530+v.x*1060/N,clientY:530+v.z*1060/N});
 assert.equal(menu,'map');
 assert.equal(dist(before,[player.x,player.z]),0);visitRoamer(v);assert.equal(dist(before,[player.x,player.z]),0);
 $('bigmap').onclick({target:{getBoundingClientRect:()=>({left:0,top:0,width:1000,height:1000})},clientX:65,clientY:90});
 assert.equal(dist(before,[player.x,player.z]),0);closePanel();
 // Position the test player on the same path and walk to the visitor.
 v.pause=5;place(()=>visitSpot([v.x+2.75,v.z],[v.x,v.z],v.name));
 if(i===4){keys={KeyW:true};for(let j=0;j<24;j++)tick(1/60);keys={}}
 console.log('stop',i,nearbyAction(),nearestThreshold()?.id);useThreshold();
 if(i<4){assert.equal(menu,'talk');assert(!questDone(i));
 const dialog=()=>$('content').innerHTML;
 assert(dialog().includes(i===2?'The trustees want to have another meeting.':'save money on books.'));
 assert(dialog().includes('Made-up character'));$('askQuest').onclick();assert(dialog().includes('Made-up character'));closePanel()}
 if(i===4)dismissClue(i);else checkChain(i+1);assert(questDone(i))
}
batch=[];actors();assert(batch.length&&batch.every(Number.isFinite));place(visitBells);useThreshold();assert(peal.inside);peal.step=peal.limit;
assert(!questMusic().includes(questScore));questBoard();assert(!$('content').innerHTML.includes(questScore));$('quest1').onclick();assert($('content').innerHTML.includes(questScore));closePanel();
for(let i=0;i<8;i++){time+=.3;useThreshold()}assert(!questDone(5));
for(let i of [1,3,6]){time+=.3;ringBell(i-1)}
assert(!questNotes&&!questDone(5));
for(let i of questTune){time+=.4;$('chimes').children[i-1].onclick()}
dismissClue(5);assert.equal(questBits,63);assert.equal(localStorage.yaleSixV1,'63');
console.log('PASS first six');assert(questActive&&gallery);
 place(()=>visitSpot(gallery.at(0,-3),gallery.at(0,5),'Entrance'));
 console.log('door',galleryLocal(player.x,player.z),nearestThreshold()?.id);assert.equal(nearestThreshold()?.id,'Gallery');
 useThreshold();strideTo('KeyW',287);console.log('inside',galleryLocal(player.x,player.z),nearbyAction());
 assert(galleryAction());useThreshold();assert(duel);assert(!questDone(6));
// Standing still loses. Every attack type connects at least once along the way.
for(let i=0;i<9000&&duel.phase!=='lost';i++){tick(1/60);assert(cam.every(Number.isFinite))}
assert.equal(duel.phase,'lost');assert(!questDone(6));batch=[];drawRex();assert(batch.every(Number.isFinite));$('strike').onclick();
assert.equal(duel.hp,100);assert.equal(duel.rex,rexHealth);
// Rolling through a bite costs nothing and sets up a stronger counter.
Object.assign(duel,{u:0,d:7,act:'Roll',actT:.2});duelHurt(20,0,11);assert.equal(duel.hp,100);assert(duel.counter>0);
duel.act=null;duel.counter=0;duelHurt(20,0,11);assert.equal(duel.hp,80);duelHurt(20,0,11);assert.equal(duel.hp,80);
duelExit();useThreshold();
// A careful player reads each warning, answers it and strikes in the gaps.
function fight(){
 const r=duel.R,b=duel,q=rexNearest(b.u,b.d,-4.1,1.5),threat=r.state==='wind'||r.state==='act',gap=Math.hypot(b.u-r.u,b.d-r.d);
 const go=a=>{const v=b.view??0;joystick=[Math.cos(a-v+PI/2)*1,-Math.cos(a-v)]};
 joystick=[0,0];
 if(threat){
  const m=attacks[r.move],left=m.wind/(r.rage?1.2:1)-r.t;
  if(r.move==='tail'&&r.state==='wind'&&left<.12)duelInput('Jump');
  else if(r.move==='stomp'&&r.state==='act'&&Math.abs(duelWave(r.t+.16)-gap)<.7)duelInput('Jump');
  else if(r.move==='bite'&&r.state==='wind'&&left<.02||r.move==='charge'&&r.state==='wind'&&left<.05){go(r.a+PI/2);duelInput('Dodge')}
  else if(r.move==='charge')go(r.a+PI/2)
 }else if(q.gap>1.7)go(Math.atan2(q.d-b.d,q.u-b.u));
 else if(b.stamina>40)duelInput('Strike')
}
let wins=0,seconds=0,hurt=0;
for(let n=0;n<4&&!wins;n++){
 if(duel.phase==='lost')duelInput('Strike');
 for(let i=0;i<60*150&&duel.phase==='fight';i++){fight();tick(1/60);if(i%40===0){batch=[];drawRex();assert(batch.every(Number.isFinite))}
  assert(Math.abs(duel.u)<=9.11&&duel.d>1&&duel.d<18.2&&cam.every(Number.isFinite));seconds=i/60}
 hurt=100-duel.hp;wins+=duel.phase==='finish'
}
joystick=[0,0];console.log('battle seconds',seconds,'health lost',hurt);assert(wins);
assert.equal(duel.phase,'finish');for(let i=0;i<80;i++)tick(1/60);batch=[];drawRex();assert(batch.length>3000&&batch.every(Number.isFinite));
for(let i=0;i<120&&duel;i++)tick(1/60);assert(!duel);dismissClue(6);assert.equal(questBits,127);assert(questActive);
 assert.equal(localStorage.yaleSixV1,'127');assert(galleryAction());assert.equal(nearbyAction(),'Replay T. rex battle');strideTo('KeyS',287);
 assert(galleryLocal(player.x,player.z)[1]<0);choose(2);assert.equal(mode,0);console.log('PASS first seven');
assert(!questDone(7));place(()=>visitSpot(naveXY(-2.24,-3),naveXY(-2.24,5),'Sterling'));
assert(nearestThreshold()?.id.startsWith('Sterling'));useThreshold();
strideTo('KeyW',756);strideTo('KeyA',69);
console.log('shelf',caseAtPlayer(),nearbyAction());assert.equal(caseAtPlayer(),2);useThreshold();assert.equal(menu,'shelves');
$('volume0').onclick();assert(!questDone(7));$('volume16').onclick();assert(questDone(7));assert(!questActive);
assert.equal(localStorage.yaleSixV1,'255');$('leaveCase').onclick();choose(2);assert.equal(mode,2);console.log('PASS book and flight restored');
`,{...context,TextEncoder})
vm.runInNewContext(s+`
assert.equal(questCount(),8);questBoard();$('questReset').onclick();$('doReset').onclick();assert.equal(questBits,0);console.log('PASS reload and reset')
`,{...context,TextEncoder})

context.localStorage.yaleSixV1='127';
vm.runInNewContext(s+`
assert.equal(questCount(),7);assert(!questDone(7));assert(!questActive);console.log('PASS previous save')
`,{...context,TextEncoder})

context.localStorage.yaleSixV1='5';context.localStorage.eliRun='on';
vm.runInNewContext(s+`
assert(questReady(1));assert(!questReady(3));assert(!questWin(3));assert(questDone(2));
questWin(1);assert(questReady(3));assert.equal(questBits,7);console.log('PASS mixed legacy progress')
`,{...context,TextEncoder})

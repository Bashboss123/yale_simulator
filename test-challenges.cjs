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
assert(!/back wall|seal|carpet|uphill|balcony|glass|basement|archive/i.test($("content").innerHTML.replace(/<[^>]+>/g," ")));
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
// The maze: walk to each opening and through it. The Keeper must not catch a player who keeps moving.
function walkTo(u,d,limit=900){
 for(let j=0;j<limit;j++){
  const [a,b]=vaultLocal(player.x,player.z);if(Math.hypot(u-a,d-b)<.2)break;
  heading=Math.atan2(tomb.uz,tomb.ux)+Math.atan2(u-a,d-b);keys={KeyW:true,ShiftLeft:true};time+=1/60;tick(1/60)
 }
 keys={}
}
walkTo(0,40.5);assert(!maze);walkTo(0,42.5);assert(maze&&maze.bars.length===5);
batch=[];drawMaze();assert(batch.length&&batch.every(Number.isFinite));
{const wall=maze.bars[0];walkTo(wall.x>0?wall.x-4:wall.x+4,wall.d+1,200);assert(vaultLocal(player.x,player.z)[1]<wall.d,'the slab holds')}
for(const b of maze.bars){for(let j=0;j<4;j++)walkTo(b.x,b.d-1.3);walkTo(b.x,b.d+1.1);assert(maze&&vaultLocal(player.x,player.z)[1]>b.d,'through '+b.d)}
// Standing still with your back turned lets the Keeper reach you. Watching it holds it still.
{const m=maze;m.age=7;heading=Math.atan2(tomb.uz,tomb.ux);Object.assign(m,{u:vaultLocal(player.x,player.z)[0],d:vaultLocal(player.x,player.z)[1]-3});m.path=m.path.slice(-1);
 heading+=PI;const held=[m.u,m.d];for(let j=0;j<60;j++){time+=1/60;tick(1/60)}assert.equal(held.join(),[m.u,m.d].join(),'watched');heading-=PI;
 for(let j=0;j<900&&maze===m;j++){time+=1/60;tick(1/60)}assert(maze!==m&&vaultLocal(player.x,player.z)[1]<42.5,'caught')}
for(const b of maze.bars){for(let j=0;j<4;j++)walkTo(b.x,b.d-1.3);walkTo(b.x,b.d+1.1)}
walkTo(0,67.9);
heading=Math.atan2(tomb.uz,tomb.ux);showThreshold();
console.log('basement',vaultLocal(player.x,player.z),nearbyAction());
// The rings only open at the number of lamps on each arch.
assert.equal(nearbyAction(),'Turn the brass rings');assert(!$('useDoor').hidden);$('useDoor').onclick();assert.equal(menu,'trail');
assert(archive.lamps.length===5&&archive.lamps.every(n=>n>0&&n<5));
{const n=archive.lamps.filter(k=>k===1).length;$('ringTry').onclick();assert(!archive.rings);assert(n===5||$('ringNote').textContent.startsWith(n?n+' ring':'Every ring'))}
archive.lamps.forEach((n,i)=>{for(let j=1;j<n;j++)$('ring'+i).onclick()});$('ringTry').onclick();assert(archive.rings&&!menu&&!questDone(0));
showThreshold();assert.equal(nearbyAction(),'Steal the ivory skull');
$('useDoor').onclick();assert(questDone(0));dismissClue(0);assert(below);assert(!nearbyAction());
strideTo('KeyS',1140);useThreshold();assert(!below);
place(()=>visitSpot(hewittXY(13.85,0),bkOrigin,'Beinecke Library',0));useThreshold();assert(bkRide);for(let i=0;i<125;i++)tick(1/60);
bkUp=true;[player.x,player.z]=hewittXY(0,-14);useThreshold();assert.equal(menu,'bible');assert(!questDone(1));$('readClue').onclick();
// Only low light that runs along the scratches shows the writing.
const lamp=(h,t)=>{$('lampHigh').oninput({target:{value:h}});$('lampTurn').oninput({target:{value:t}})};
lamp(85,90);$('takeRubbing').onclick();assert(!archive.margin);
{let shown=0;for(let t=0;t<=180;t+=5){lamp(10,t);if(!$('takeRubbing').disabled)shown++}assert(shown>3&&shown<14,'directions that work: '+shown);
 for(let t=0;t<=180&&!archive.margin;t+=5){lamp(10,t);$('takeRubbing').onclick()}}
assert(archive.margin&&!questDone(1));
// Set the wrong way round it prints nonsense. Set in reverse it prints the word.
for(const i of [0,1,2,3,4])$('sort'+i).onclick();$('pullProof').onclick();assert(!questDone(1));assert($('content').innerHTML.includes('DNUOB'));
for(const i of [4,3,2,1,0])$('sort'+i).onclick();$('pullProof').onclick();assert(!questDone(1));$('pullProof').onclick();assert(questDone(1));checkChain(2);closePanel();
// A visitor's action, pressed from right beside them.
const beside=v=>{place(()=>{player.x=v.x+1.9;player.z=v.z;if(heightAt(player.x,player.z)){player.x=v.x-1.9}})};
const wait=(n,f=()=>0)=>{for(let j=0;j<n;j++){time+=1/60;tick(1/60);if(f())return j}return n};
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
 // Handsome Dan's walk depends on the hour, so a tree or a bench may stand on one side of him.
 if(i===4)for(const [x,z] of [[2.75,0],[-2.75,0],[0,2.75],[0,-2.75]]){v.pause=5;place(()=>visitSpot([v.x+x,v.z+z],[v.x,v.z],v.name));keys={KeyW:true};for(let j=0;j<24;j++)tick(1/60);keys={};if(nearbyAction()==='Pet Handsome Dan')break}
 console.log('stop',i,nearbyAction(),nearestThreshold()?.id);useThreshold();
 if(i<4){assert.equal(menu,'talk');assert(!questDone(i));
 const dialog=()=>$('content').innerHTML;
 if(i===2){
  $('show_proof').onclick();assert(dialog().includes('doesn’t answer'));for(const k of ['skull','copy','proof']){assert(!archive.trust);$('show_'+k).onclick()}
  assert(archive.trust);const from=[v.x,v.z];$('walkNow').onclick();assert(!menu);
  if(stroll){
   // Standing still makes her wait. Keeping up gets the whole story.
   wait(1500,()=>stroll?.late);assert(stroll?.late,'she waits');assert(nearVisitor(v)<11);
   wait(9000,()=>{if(nearVisitor(v)>5){player.x+=(v.x-player.x)*.03;player.z+=(v.z-player.z)*.03}return archive.strolled});
   assert(dist(from,[v.x,v.z])>8)
  }
  assert(archive.strolled);console.log('strolled',dist(from,[v.x,v.z]));beside(v);useThreshold()
 }else{
  $('formSend').onclick();assert(!archive.form);[1,1,2,0].forEach((j,k)=>$('form'+k+j).onclick());
  $('formNo').onclick();$('formSend').onclick();assert(!archive.form);$('formNo').onclick();$('formSend').onclick();assert(archive.form);
  for(const k of [0,2,3,4])$('loan'+k).onclick();assert(!archive.ledger);$('loan1').onclick();assert(archive.ledger)
 }
 assert.equal(menu,'talk');assert(!questDone(i));
 assert(dialog().includes('Fictional campus mystery')&&dialog().includes(i===2?'vanishes from the yearbook':'a witness or a record'));
 $('path0').onclick();assert(dialog().includes(trailClues[i][1]));assert.equal(archive[i===2?'president':'dean'],'open');$('talkBack').onclick();assert(!menu)}
 if(i===4){
  assert.equal(archive.digs,0);const spots=danTrail();assert(spots.length===3&&spots.every(p=>!heightAt(...p)));console.log('digs',spots.map(p=>p.map(Math.round)).join(' '),dist(spots[0],spots[1]),dist(spots[1],spots[2]));
  assert(dist([v.x,v.z],roseCenter)<8);let throws=0;
  for(let k=0;k<4;k++){assert(wait(1500,danThere)<1500,'Dan reaches spot '+k);batch=[];drawCase();assert(batch.length&&batch.every(Number.isFinite));beside(v);wait(90);
   const label=nearbyAction();assert.equal(label,k===1?'Throw the ball for Dan':'Dig where Dan is sniffing');useThreshold();throws+=!!danBall}
  assert.equal(throws,1);assert(questDone(4))
 }
 // The president and the dean each stand at one of their own places, and the clue names it.
 if(i<4){const q=leaderHaunt(v);assert(i===2||dist([v.x,v.z],q.slice(2))<9,v.name+' away from '+q[0]);assert(trailClues[i-1][1].includes(q[1]),trailClues[i-1][1])}
 if(i===4)dismissClue(i);else checkChain(i+1);assert(questDone(i))
}
batch=[];actors();assert(batch.length&&batch.every(Number.isFinite));place(visitBells);useThreshold();assert(peal.inside);peal.step=peal.limit;
assert(!questMusic().includes(questScore));questBoard();$('quest1').onclick();assert($('content').innerHTML.includes(questScore));closePanel();
for(let i=0;i<8;i++){time+=.3;useThreshold()}assert(!questDone(5));
for(let i of [1,3,6]){time+=.3;ringBell(i-1)}
assert(!questNotes&&!questDone(5));
for(let i of questTune){time+=.4;$('chimes').children[i-1].onclick()}
// The tower answers: the first four notes, backwards. Then the panel opens.
assert(archive.echo&&!archive.tower&&!questDone(5));
for(const i of [questTune[3],questTune[2],questTune[2]===1?2:1])  {time+=.4;ringBell(i-1)}
assert(!archive.tower);for(let j=3;j>=0;j--){time+=.4;ringBell(questTune[j]-1)}
assert(archive.tower&&!questDone(5));
function readLectern(){
 assert(chamber);batch=[];drawChamber();assert(batch.length&&batch.every(Number.isFinite));hud();
 keys={KeyW:true};for(let j=0;j<400;j++){time+=1/60;tick(1/60)}keys={};assert(chamber.d>11&&chamber.d<=12.65);chamberUse()
}
useThreshold();readLectern();assert.equal(menu,'trail');assert(!questDone(5));
for(const n of [1,2,3,4])$('change'+n).onclick();$('changeSign').onclick();assert(!questDone(5));
for(const row of ['4321','3142'])for(const n of row)$('change'+n).onclick();$('changeSign').onclick();assert(!chamber);
dismissClue(5);assert.equal(questBits,63);assert.equal(localStorage.yaleSixV1,'63');
console.log('PASS first six');assert(questActive&&gallery);
 place(()=>visitSpot(gallery.at(0,-3),gallery.at(0,5),'Entrance'));
 console.log('door',galleryLocal(player.x,player.z),nearestThreshold()?.id);assert.equal(nearestThreshold()?.id,'Gallery');
 useThreshold();strideTo('KeyW',287);console.log('inside',galleryLocal(player.x,player.z),nearbyAction());
  // Three loose bones, then the skeleton, then the fight.
 startDuel();assert(!duel);batch=[];drawCase();drawRex();assert(batch.length&&batch.every(Number.isFinite));
 const at=(u,d)=>place(()=>{[player.x,player.z]=gallery.at(u,d)});
 at(0,8);assert.equal(nearbyAction(),'Look at the skeleton');useThreshold();assert(!menu);
 fossilStands.forEach(([u,d],i)=>{at(u-Math.sign(u)*1.2,d);assert(galleryPass(player.x,player.z)>0);assert.equal(nearbyAction(),'Pick up the bone');useThreshold();assert.equal(archive.bones.length,i+1);$('boneOk').onclick()});
 at(0,8);assert.equal(nearbyAction(),'Repair the skeleton');useThreshold();$('place3').onclick();for(const k of [0,1,2]){assert(!archive.skeleton);$('place'+k).onclick()}
 assert(archive.skeleton);$('rexWait').onclick();assert.equal(nearbyAction(),'Challenge the T. rex');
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
$('volume0').onclick();assert(!questDone(7));$('volume16').onclick();assert(!questDone(7));
for(const i of [6,5,4,3,2,1,0])$('mark'+i).onclick();assert(!archive.card);$('cardFile').onclick();for(let i=0;i<7;i++)$('item'+i).onclick();$('caseBack').onclick();
for(const i of [0,1,2,3,5,4,6])$('mark'+i).onclick();assert(archive.card&&!questDone(7));
$('pull1').onclick();$('throughShelf').onclick();assert(!chamber);
for(const i of [0,2,1])$('pull'+i).onclick();$('throughShelf').onclick();readLectern();assert.equal(menu,'trail');
for(const i of [0,3,3,5,6]){assert(!archive.proved);$('prove'+i).onclick()}assert(archive.proved);
$('expose').onclick();assert(questDone(7)&&!chamber);assert.equal(archive.ending,'public');assert.equal(JSON.parse(localStorage.eliArchive2).ending,'public');assert(!questActive);
assert.equal(localStorage.yaleSixV1,'255');$('endExit').onclick();choose(2);assert.equal(mode,2);console.log('PASS book and flight restored');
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

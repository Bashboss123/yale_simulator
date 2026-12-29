// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('survive');
assert(homeGate().name&&suiteProfiles[termSave.mate]);
$('major4').onclick();
// Click visible controls through a complete run, reloading every project mid-turn.
function playProject(n,seed){
 const keys=[];
 if(n===0)[[0,8,7,2],[6,1,0,15],[8,4,7,1],[10,5,0,2]][seed%4].forEach((i,j)=>{
  if(j===2)keys.push('samRotate');keys.push('samCell'+i)
 });
 if(n===1)for(const i of [[1,0,2,3],[2,1,0,3],[3,1,0,2],[1,2,3,0]][seed%4])keys.push('julesPlay'+i);
 if(n===2)for(const [r,cues] of [[0,2,1],[3,1,0,1],[2,0,3,2,1,3]].entries()){
  keys.push('ariWatch','ariGo');
  for(const x of cues)keys.push('ariPad'+((x*(seed%2?3:1)+seed+Math.floor(seed/4)*r)%4))
 }
 if(n===3)for(const i of seed%2?[7,8,9,14,19,18,23,22]:[5,10,11,12,17,22,23,24]){
  const r=Math.floor(i/5),c=i%5;
  keys.push('walk'+(5*(seed&2?4-r:r)+(seed&4?4-c:c)))
 }
 if(n===4){
  const [a,b]=[[0,2],[1,3],[0,3],[1,2],[2,3],[0,1]][seed%6];
  keys.push('flag'+a,'flag'+b,'editLog','less'+a,'less'+a,'more'+b,'fileLog')
 }
 if(n===5){
  for(let i=0;i<8;i++){
   const k=i===seed%2||i===6+((seed>>1)%2)?1:i===2+seed%2||i===4+seed%2?0:2;
   for(let x=0;x<k;x++)keys.push('line'+i)
  }
  keys.push('readDraft','submitDraft')
 }
 if(n===6){
  for(let i=0;i<4;i++)keys.push('joCut'+i+[0,2,1,1][(i+seed)%4]);
  keys.push('joStart','joReply'+((seed+1)%3),'joReply'+((seed+2)%3))
 }
 if(n===7){
  for(const i of [0,7,2,5,1,6,4,8])keys.push('leeTile'+i,'leeTile3');
  keys.push('leePrint','leeTile4','leeShare')
 }
 for(let i=0;i<keys.length;i++){
  if(i===Math.floor(keys.length/2)){
   const state=JSON.stringify(termSave.week.project);
   titleScreen();termSave=null;loadTerm();beginSession('survive');
   assert.equal(JSON.stringify(termSave.week.project),state);$('social').onclick()
  }
  assert($('content').innerHTML.includes('id="'+keys[i]+'"'),keys[i]);$(keys[i]).onclick()
 }
}
let life=termSave;
for(let j=0;j<8;j++){
 life.food=life.energy=100;
 termPanel();$('social').onclick();playProject(j,life.seed+j*17);
 life=termSave;const w=life.week;
 assert(w.social&&life.friends.length===j+1);assert.equal(w.tries,1);
 if(j===7)assert.equal(w.cover,8);
 $('backWeek').onclick();$('pset').onclick();
 for(let i=0;i<studentPuzzle().items.length;i++)$('pick'+i).onclick();
 assert(w.pset);$('backWeek').onclick();
 const shuffle=shuffledSlots;shuffledSlots=n=>Array.from({length:n},(_,i)=>i);
 $('office').onclick();const size=3+Math.floor(j/3);
 for(let i=0;i<size;i++){$('pair'+i).onclick();$('pair'+(i+size)).onclick()}
 assert(w.office&&$('content').innerHTML.includes(termBank(syllabus[j])[1][0]));shuffledSlots=shuffle;$('backWeek').onclick();
 $('dash').onclick();assert(w.timer>0);const course=syllabus[j],site=sites[seminars[course][2]];
 for(let step=0;step<1600&&!w.arrival;step++){
  const d=Math.hypot(site[4]-player.x,site[5]-player.z);
  if(d>1){player.x+=2*(site[4]-player.x)/d;player.z+=2*(site[5]-player.z)/d}
  dashTick(.25)
 }
 console.log(j,life.home,classDistance(course),w.arrival);assert.equal(w.arrival,'On time');termPanel();$('exam').onclick();
 for(let i=0;i<4;i++){
  if(i===1)assert(!$('content').innerHTML.includes('answer3'));
  $(i===0?'answer2':'answer1').onclick();$('nextQuestion').onclick()
 }
 assert.equal(life.results.length,j);assert($('content').innerHTML.includes('Make-up'));
 $('answer1').onclick();$('nextQuestion').onclick();
 assert(life.history[j].recovered);assert.equal(life.results[j],4);assert.equal(life.history[j].pairs,size)
}
assert.equal(life.end,'Graduated');assert.equal(life.friends.length,8);
termSave=null;loadTerm();assert.equal(termSave.mate,life.mate);assert.equal(termSave.home,life.home);assert.equal(termSave.major,4);
for(let m=0;m<5;m++)for(let n=0;n<8;n++){
 termSave.major=m;termSave.results=Array(n).fill(4);assert(majorQuestion().length===5&&majorQuestion().every(Boolean))
}
newTermRun();studentRecord();termSave.major=0;dashStart();jump(21);dashTick(.05);assert.equal(termSave.week.arrival,'Fast travel');
termSave.week={};dashStart();dashTick(500);assert.equal(termSave.week.arrival,'Late');
// No free exam restart. Saving or leaving after a miss locks in that answer.
for(let n=0;n<8;n++){
 newTermRun();studentRecord();
 Object.assign(termSave,{major:0,results:Array(n).fill(2),history:Array.from({length:n},()=>({}))});
 jump(seminars[syllabus[n]][2]);termPanel();$('exam').onclick();
 for(let q=1;q<=3;q++){
  $('answer2').onclick();titleScreen();termSave=null;loadTerm();beginSession('survive');
  assert(!$('content').innerHTML.includes('id="pset"'));$('exam').onclick();
  assert($('content').innerHTML.includes('Question '+(q+1)+' of 4'))
 }
 $('answer1').onclick();assert.equal(termSave.results[n],1);
 assert.equal(termSave.cash,85);assert.equal(termSave.energy,82);assert.equal(termSave.food,86)
}
newTermRun();studentRecord();Object.assign(termSave,{major:1,worked:true,cash:19,food:20,energy:30});
jump(1);termPanel();$('snack').onclick();assert.equal(termSave.cash,19);
termSave.cash=4;termPanel();$('job').onclick();assert.equal(termSave.cash,19);
dorm={academic:{id:'WLH'}};termPanel();$('nap').onclick();assert.equal(termSave.energy,20);
termPanel();$('dash').onclick();termSave.energy=.01;termStep(1);
assert.equal(termSave.end,'Medical leave');assert.equal(courseTarget,-1);assert(!termSave.week.timer);
for(const broken of [{major:99},{mate:99},{results:Array(8).fill(3)},{week:{last:7,timer:35}},{history:[null],friends:5}]){
 titleScreen();localStorage.yaleTerms=JSON.stringify({food:80,energy:45,cash:10,results:[2],major:2,...broken});
 termSave=null;loadTerm();beginSession('survive');assert(suiteProfiles[termSave.mate]&&Array.isArray(termSave.friends));
 if(termSave.results.length===8)assert.equal(termSave.end,'Graduated')
}
// Losing twice closes the opportunity and cannot be reset by a reload.
newTermRun();studentRecord();
Object.assign(termSave,{major:0,seed:2,results:[2,2],history:[{},{}]});
termPanel();$('social').onclick();
for(let attempt=1;attempt<=2;attempt++){
 for(const id of ['ariWatch','ariGo','ariPad1','ariPad2'])$(id).onclick();
 assert.equal(termSave.week.tries,attempt);
 assert(!termSave.week.social&&!termSave.friends.length);
 titleScreen();termSave=null;loadTerm();beginSession('survive');
 $('social').onclick()
}
assert(!termSave.week.project);assert.equal(termSave.cash,100);
// Simulate every possible grade entering semester eight, including make-ups.
let finalCases=0;
for(let sum=0;sum<=28;sum++)for(let raw=0;raw<=4;raw++)for(const credit of [0,1]){
 newTermRun();studentRecord();
 Object.assign(termSave,{major:0,history:Array.from({length:7},()=>({})),
  results:Array.from({length:7},(_,i)=>clamp(sum-4*i,0,4))});
 termSave.week.pset=true;
 jump(seminars[syllabus[7]][2]);termPanel();$('exam').onclick();
 for(let q=0;q<4;q++){$(q<raw?'answer1':'answer2').onclick();$('nextQuestion').onclick()}
 if(raw<4)$(credit?'answer1':'answer2').onclick();
 assert.equal(termSave.end,sum+Math.min(4,raw+credit)>=16?'Graduated':'Academic dismissal');finalCases++
}
assert.equal(finalCases,290);
titleScreen();questBits=255;beginSession('challenge');$('cipher').onclick();
for(const k of [4,3,0,6,5,2,1])$('tile'+k).onclick();assert(goldScarf);
console.log('PASS all eight projects, mid-project reload, exams, budgets, office hours, dashes, housing, 290 graduation outcomes and cipher');
`,context)

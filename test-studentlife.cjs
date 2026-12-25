// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('survive');
assert(homeGate().name&&suiteProfiles[termSave.mate]);
$('major4').onclick();
const life=termSave;
for(let j=0;j<8;j++){
 life.food=life.energy=100;
 const w=life.week;
 termPanel();$('social').onclick();$('pick1').onclick();assert(!w.social);$('pick0').onclick();assert(w.social&&life.friends.length===j+1);
 $('backWeek').onclick();$('pset').onclick();
 for(let i=0;i<studentPuzzle().items.length;i++)$('pick'+i).onclick();
 assert(w.pset);$('backWeek').onclick();
 const shuffle=shuffledSlots;shuffledSlots=n=>Array.from({length:n},(_,i)=>i);
 $('office').onclick();const size=3+Math.floor(j/3);
 for(let i=0;i<size;i++){$('pair'+i).onclick();$('pair'+(i+size)).onclick()}
 assert(w.office);shuffledSlots=shuffle;$('backWeek').onclick();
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
 assert.equal(life.results[j],4);assert.equal(life.history[j].pairs,size)
}
assert.equal(life.end,'Graduated');assert.equal(life.friends.length,8);
termSave=null;loadTerm();assert.equal(termSave.mate,life.mate);assert.equal(termSave.home,life.home);assert.equal(termSave.major,4);
for(let m=0;m<5;m++)for(let n=0;n<8;n++){
 termSave.major=m;termSave.results=Array(n).fill(4);assert(majorQuestion().length===5&&majorQuestion().every(Boolean))
}
newTermRun();studentRecord();termSave.major=0;dashStart();jump(21);dashTick(.05);assert.equal(termSave.week.arrival,'Fast travel');
termSave.week={};dashStart();dashTick(500);assert.equal(termSave.week.arrival,'Late');
titleScreen();questBits=255;beginSession('challenge');$('cipher').onclick();
for(const k of [4,3,0,6,5,2,1])$('tile'+k).onclick();assert(goldScarf);
console.log('PASS all terms, office pairs, friends, exams, timed dash, late/skip, majors, housing save and cipher');
`,context)

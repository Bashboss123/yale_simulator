// Each major supplies one studio puzzle and one exam question per semester.
const majorTracks=[
 ['Biology','DNA|RNA|Protein','Cell|Tissue|Organ','Producer|Herbivore|Carnivore','Prophase|Metaphase|Anaphase|Telophase','Gene|Chromosome|Nucleus|Cell','Species|Genus|Family|Order','Mouth|Esophagus|Stomach|Small intestine','Zygote|Morula|Blastocyst'],
 ['Art','Red|Orange|Yellow','Yellow|Green|Blue','Blue|Violet|Red','White|Light gray|Charcoal|Black','Sketch|Underpainting|Glaze|Varnish','Renaissance|Baroque|Impressionism|Cubism','Clay|Bisque firing|Glazing|Glaze firing','Carve block|Roll ink|Lay paper|Press'],
 ['Music','C|D|E','Do|Re|Mi|Fa','Piano|Mezzo forte|Forte','Eighth|Quarter|Half|Whole','Largo|Andante|Allegro|Presto','Baroque|Classical|Romantic','Root|Third|Fifth|Seventh','Exposition|Development|Recapitulation|Coda'],
 ['Literature','Beginning|Middle|End','Letter|Word|Sentence','Iliad|Hamlet|1984','Exposition|Rising action|Climax|Resolution','Draft|Revise|Proofread|Publish','Chaucer|Shakespeare|Austen|Woolf','Couplet|Tercet|Quatrain|Sestet','Odyssey|Inferno|Paradise Lost|Ulysses'],
 ['Statistics & Data Science','0.12|25%|⅓','−3|−1|0|2','1/8|0.2|30%','0.01|1/5|25%|0.8','−2²|−1|0|2³','1/9|1/6|1/4|1/2','0.04|1/8|20%|0.27','1/7|0.16|1/6|17%']
];
const prompts=[
 ['Trace gene expression','Smallest to largest','Trace food energy','Order mitosis','Smallest to largest','Narrowest taxon first','Follow a bite of pizza','Order early development'],
 ['Walk from red to yellow','Walk from yellow to blue','Walk from blue to red','Lightest first','Finish an oil painting','Earliest movement first','Make a glazed bowl','Print a woodcut'],
 ['Ascend from C','Sing up from Do','Softest first','Shortest note first','Slowest first','Earliest era first','Build a seventh chord','Order a sonata movement'],
 ['Order the narrative','Smallest unit first','Oldest work first','Build a plot','Prepare a manuscript','Earliest born first','Fewest lines first','Earliest work first'],
 Array(8).fill('Sort from smallest to largest')
];
const termSocial=[
 ['Move-in day','Sam','I brought a lamp. My roommate brought four. I still need somewhere to sit.'],
 ['The Game','Jules','I want to go to the game, but I’ve never watched football and I’m embarrassed to ask.'],
 ['Club auditions','Ari','I know the song. I freeze with an audience.'],
 ['Midterm week','Casey','I’ve read this proof six times. I need ten minutes away from it.'],
 ['Lab partners','Nico','My results look strange. Can you help me check them without changing the data?'],
 ['Summer plans','Alex','I’ve written the cover letter. I just need a second pair of eyes.'],
 ['Senior project','Jo','I have twelve minutes of slides and a five-minute talk.'],
 ['Last night on campus','Lee','Everyone’s leaving at different times. I want something we can all keep.']
];
function studentRecord(){
 const t=termSave;
 if(!collegeGates.some(g=>g.index===t.home)){
  const colleges=[...new Set(collegeGates.map(g=>g.index))].filter(i=>i!==2);
  t.home=colleges[Math.floor(Math.random()*colleges.length)]??4;
 }
 if(!Number.isInteger(t.mate)||!suiteProfiles[t.mate])t.mate=Math.floor(Math.random()*suiteProfiles.length);
 if(!Number.isInteger(t.seed)||t.seed<0||t.seed>9999)t.seed=Math.floor(Math.random()*10000);
 t.friends??=[];t.history??=[];t.week??={};return t
}
function homeGate(){return collegeGates.find(g=>g.index===termSave.home)||collegeGates[0]}
function studentIntro(){
 const t=studentRecord();saveTerm();
 panel('grades','Welcome to Yale','<small>'+homeGate().name+' · Roommate in the '+suiteProfiles[t.mate].gear.toLowerCase()+'</small><p>Finish eight semesters with a 2.00 GPA. Each term brings a different campus challenge. Make friends, race to class and pass four-question exams. Keep food and rest above zero.</p><h3>Choose your major</h3><p>Your major sets the problem sets and one question per exam.</p>'+majorTracks.map(([name],k)=>'<button class="stamp" id="major'+k+'"><b>'+name+'</b><small>'+prompts[k][t.results.length]+'</small></button>').join('')+'<footer><button id="leaveIntro">Game modes</button></footer>');
 majorTracks.forEach((_,k)=>$('major'+k).onclick=()=>{t.major=k;saveTerm();termPanel()});
 $('leaveIntro').onclick=titleScreen
}
function studentPuzzle(){
 const t=termSave,n=t.results.length,m=t.major;
 return {line:prompts[m][n],items:majorTracks[m][n+1].split('|')}
}
function shuffledSlots(n){
 const a=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 if(a.every((v,i)=>v===i))a.reverse();return a
}
const campusProjects=[...firstProjects,...middleProjects,...seniorProjects];
const projectGoals=['Fit the furniture','Make a first down','Remember the stage cues','Beat the lunch rush',
 'Check the readings','Edit the application','Defend the project','Rebuild the photo album'];
function termActivity(kind){
 const t=termSave,w=t.week,n=t.results.length;
 if(t.end||w.answers||w[kind])return;
 if(kind==='office')return officePairs();
 if(kind==='pset')return problemSet();
 if(kind!=='social'||w.tries>=2)return;
 const [title,name,quote]=termSocial[n];
 w.tries??=0;
 const resuming=!!w.project,state=w.project??={};
 // Avoid snapping back to the title after every move on short screens.
 let rendered=false;
 function show(html){
  const body=$('content').parentElement,top=rendered&&body?.scrollTop;
  const focus=rendered&&document.activeElement?.id;
  saveTerm();
  panel('grades',title,`<div class="projectIntro"><b>${name} · Attempt ${w.tries+1}/2</b> “${quote}”</div>
   ${html}<button class="weekBack" id="backWeek">← Save &amp; return to semester</button>`);
  if(top)body.scrollTop=top;
  if(focus)$(focus)?.focus?.({preventScroll:true});
  rendered=true;
  $('backWeek').onclick=termPanel
 }
 function finish(won,feedback){
  if(t.week!==w||w.project!==state||w.answers)return;
  w.tries++;delete w.project;
  if(won){
   if(n===7)w.cover=state.tiles[state.cover];
   w.social=true;t.friends.push(n);t.energy=Math.min(100,t.energy+12);t.cash+=5
  }
  saveTerm();
  const retry=!won&&w.tries<2;
  const note=won?'You gained a friend, $5 and up to 12 rest. Every new class dash gets two more seconds.':
   retry?'One more try this semester. Your other progress is safe.':'Out of attempts. You can still take the exam and finish this semester.';
  panel('grades',won?name+' joined your circle':retry?'One more shot':'Time’s up',
   `<div class="chapter"><small>${title} · ${name}</small><p>${feedback}</p></div><p>${note}</p>
   ${retry?'<button id="retryProject" class="wide primary">Try again</button>':''}
   <button id="backWeek" class="wide">Back to semester</button>`);
  $('backWeek').onclick=termPanel;
  if(retry)$('retryProject').onclick=()=>termActivity('social')
 }
 try{campusProjects[n]({state,seed:t.seed+n*17,friends:t.friends,show,save:saveTerm,finish})}
 catch(error){
  if(!resuming)throw error;
  delete w.project;termActivity('social')
 }
}
function problemSet(){
 const t=termSave,w=t.week,{line,items}=studentPuzzle();
 const valid=a=>Array.isArray(a)&&a.every(k=>Number.isInteger(k)&&k>=0&&k<items.length)&&new Set(a).size===a.length;
 if(!valid(w.picked)||w.picked.length>=items.length)w.picked=[];
 if(!valid(w.order)||w.order.length!==items.length)w.order=shuffledSlots(items.length);
 const {picked,order}=w;
 function draw(note=''){
  saveTerm();
  panel('grades','Problem set',`<small>${majorTracks[t.major][0]} · ${picked.length}/${items.length}</small>
   <h3>${line}</h3><p>Tap the tiles in order. Finish to unlock a make-up question if you miss an exam answer.</p>
   <div class="chapter">${picked.map(j=>items[j]).join(' → ')||'Choose the first item'}</div>
   <div class="termGrid">${order.map(j=>'<button id="pick'+j+'" '+(picked.includes(j)?'disabled':'')+'>'+items[j]+'</button>').join('')}</div>
   <p role="status">${note}</p><div class="termGrid"><button id="undoTile" ${picked.length?'':'disabled'}>Undo</button>
   <button id="mateTip">Roommate hint</button></div><button class="weekBack" id="backWeek">← Semester</button>`);
  $('backWeek').onclick=termPanel;
  $('undoTile').onclick=()=>{picked.pop();draw()};
  $('mateTip').onclick=()=>draw('Roommate · “Start with '+items[0]+'. The rest is on you.”');
  for(const j of order)$('pick'+j).onclick=()=>{
   if(w.pset||picked.includes(j))return;
   picked.push(j);
   if(picked.length<items.length)return draw();
   const miss=picked.findIndex((v,k)=>v!==k);
   if(miss>=0){picked.length=miss;return draw('Recheck spot '+(miss+1)+'. Keep the items that were in place.')}
   w.pset=true;delete w.picked;delete w.order;saveTerm();
   panel('grades','Problem set submitted','<div class="chapter">'+items.join(' → ')+'</div><p>Miss an answer? You’ll get a make-up question after the exam, worth one point.</p><button id="backWeek" class="wide primary">Back to semester</button>');
   $('backWeek').onclick=termPanel
  }
 }
 draw()
}
function faceLecture(i){
 const s=sites[seminars[i][2]];
 heading=player.a=Math.atan2(s[4]-player.x,player.z-s[5])
}
function dashStart(){
 const t=termSave,w=t.week,i=syllabus[t.results.length];
 if(w.arrival||w.answers||t.end)return;
 if(!w.timer){
  resetMotion();mode=0;jumpGate(homeGate());
  w.last=[player.x,player.z];w.timer=Math.ceil(27+classDistance(i)/4.1)+2*t.friends.length;
  faceLecture(i);
  saveTerm()
 }
 courseTarget=i;closePanel();toast('Follow the gold diamond · Bike with 2 · Finish on foot with 1',4500)
}
function dashTick(dt){
 const t=termSave,w=t.week;if(!w?.timer)return;
 const i=syllabus[t.results.length];
 if(w.last&&Math.hypot(w.last[0]-player.x,w.last[1]-player.z)>Math.max(6,dt*50))w.skipped=true;
 w.last=[player.x,player.z];w.timer-=dt;
 if(w.skipped||atClass(i)||w.timer<=0){
  w.arrival=w.skipped?'Fast travel':w.timer<=0?'Late':'On time';
  if(w.arrival==='On time')t.cash+=12;
  w.timer=0;delete w.last;saveTerm();toast(w.arrival==='On time'?'On time! +$12 · G to prepare for the exam':w.arrival+' · No bonus. You can still take the exam.',3600)
 }
}
function classStatus(){
 const t=termSave,n=t.results.length,w=t.week;
 if(t.end||t.major==null)return t.end||'Choose your major · G';
 if(w.answers)return 'G · Resume exam';
 const i=syllabus[n],s=sites[seminars[i][2]];
 if(atClass(i))return 'G · '+(t.energy<=18?'Sleep before class':t.food<=14?'Eat before class':t.cash<15?'Work before class':'Exam ready');
 if(!w.timer&&courseTarget!==i)return 'G · '+(w.arrival?'Find class':'Start class dash');
 const timer=w.timer?Math.ceil(w.timer)+'s · ':'';
 if(mode===1&&classDistance(i)<=34&&!driving)return timer+'Walk (1) to finish';
 return timer+bearingLabel(s[4],s[5])+' '+Math.ceil(classDistance(i))+' m · '+seminars[i][0]+' · G'
}
function memoryTile(k){
 const [name,tint,path]=semesterPhotos[k];
 return `<span class="memoryTile" style="--tint:${tint}"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="${path}"/></svg>${name}</span>`
}
function projectCard(n,w){
 const [title]=termSocial[n];
 const closed=w.social||w.tries>=2;
 const action=w.social?'✓ Friend · +2s on dashes':closed?'Out of attempts':w.project?'Continue →':w.tries?'Last try →':'Play →';
 return `<button id="social" class="projectCard" ${closed?'disabled':''}>${memoryTile(n)}
  <span><small>${title}</small><strong>${projectGoals[n]}</strong>
  <small>${closed?'':'+$5 · +12 rest · '}<b>${action}</b></small></span></button>`
}
function termSummary(t){
 const count=k=>t.history.filter(v=>v[k]).length;
 const hits=t.history.filter(v=>v.arrival==='On time').length;
 const summary=t.end==='Graduated'?(+termGPA()>=3.5?'Graduated with honors.':'You made it through eight semesters!'):
  t.end==='Medical leave'?'Food or rest ran out. Eat for free in Commons and sleep in a residential suite.':'You needed a 2.00 GPA to graduate.';
 const cover=t.history[7]?.cover;
 const group=t.friends.slice().sort((a,b)=>Number(b===cover)-Number(a===cover));
 return `<div class="chapter"><h3>${summary}</h3><p>${hits} on-time arrivals · ${count('pset')} problem sets · ${count('recovered')} exam points recovered</p></div>
 ${group.length?'<h3>Your circle · '+group.length+' / 8</h3><div class="memories">'+group.map(memoryTile).join('')+'</div>':''}
 ${cover!=null?'<p>Album cover · '+semesterPhotos[cover][0]+'<br>'+semesterPhotos[cover][3]+'</p>':''}`
}
function termPanel(){
 const t=studentRecord(),n=t.results.length,w=t.week;
 if(!t.end&&t.major==null)return studentIntro();
 const i=syllabus[n],c=seminars[i],ready=!t.end&&atClass(i);
 const suite=dorm&&!dorm.academic;
 const work=atClassLocation(1,60),emergency=t.worked&&t.cash<15;
 const label=['First year','Sophomore','Junior','Senior'][Math.floor(n/2)]+' · '+(n%2?'Spring':'Fall');
 const transcript=t.results.map((x,j)=>{
  const record=t.history[j];
  return `<div class="row"><span>${j+1} · ${seminars[syllabus[j]][0]} · ${record.arrival||'Exam'}${record.social?' · '+termSocial[j][1]:''}</span><strong>${'FDCBA'[x]}</strong></div>`
 }).join('');
 const stats=[['Food',t.food],['Rest',t.energy]].map(([name,v])=>`<div>${name} ${Math.ceil(v)}<div class="qtrack"><b style="width:${v}%;background:${v<=25?'#ff8f74':'#74ceb2'}"></b></div></div>`).join('');
 const needs=t.energy<=18?'Sleep in a suite':t.food<=14?'Eat in Commons or buy a snack':t.cash<15?'Work at Old Campus':'';
 const lowCash=t.worked&&t.cash<23;
 const footer=`${n?'<details><summary>Transcript · '+n+'/8 complete</summary>'+transcript+'</details>':''}
  <small>${termStored?'Saved on this browser':'Session only'} · Graduate with 2.00+</small>
  <footer><button id="redoTerm">New run</button><button id="termLeave">Game modes</button></footer>`;
 const summary=`<small>${majorTracks[t.major]?.[0]||'Yale'} · ${homeGate().name}</small>
  <div class="lifeScore"><b>GPA ${n?termGPA():'—'}</b><span>$${t.cash}</span><span>${t.friends.length} ${t.friends.length===1?'friend':'friends'}</span><span>${t.end?n:1+n}/8</span></div>`;
 let body;
 if(t.end)body=termSummary(t);
 else if(w.answers)body=`<div class="chapter"><small>${c[0]} · Exam in progress</small><h3>${c[1]}</h3>
  <p>${w.answers.length} of 4 answers saved. Preparation is locked until next semester.</p>
  <button id="exam" class="wide primary">Resume · ${w.answers.length===4?'Make-up':'Question '+(w.answers.length+1)}</button></div>`;
 else body=`<div class="termStats">${stats}</div>${projectCard(n,w)}
  <div class="chapter coursePlan">
   <small>${c[0]} · ${sites[c[2]][0]} · ${Math.ceil(classDistance(i))} m</small>
   <h3>${c[1]}</h3>
   <p>${needs?needs+' before the exam.':ready?'You’re here! Starting the exam locks in your preparation.':w.arrival?'Finish on foot within 34 m. Press G to take the exam.':'Race from your college to the gold diamond. Finish on foot within 34 m. Fast travel skips the bonus.'}</p>
   <div class="termGrid">${!w.arrival?'<button id="dash" class="'+(ready?'':'primary')+'">'+(w.timer?'Resume · '+Math.ceil(w.timer)+'s':'Class dash · +$12')+'</button>':'<b class="arrival">'+w.arrival+'</b>'}
   <button id="exam" class="${ready?'primary':''}">${ready?'Take exam · $15':'Track class'}</button></div>
   <p>Exam · $15 · 14 food · 18 rest</p>
  </div>
  <div class="termGrid prep">
   <button id="pset" ${w.pset?'disabled':''}><b>${w.pset?'✓ ':w.picked?'Resume ':''}Problem set</b><small>Earn a make-up</small></button>
   <button id="office"><b>${w.office?'✓ ':w.memory?'Resume ':''}Office hours</b><small>${w.office?'Review':'Match pairs for'} Q2</small></button>
  </div>
  <h3>Campus life</h3><div class="termGrid">
   <button id="nap">${suite?'Sleep · Full rest':'Go to my suite'}</button>
   <button id="snack" ${lowCash||t.cash<8||t.food>=100?'disabled':''}>Snack · $8</button>
   <button id="job" ${t.worked&&!emergency?'disabled':''}>${emergency?(work?'Extra shift · +$15':'Go to extra shift'):t.worked?'Shift done':work?'Work · +$40':'Go to work'}</button>
   <button id="eatAt">Commons · Free</button>
  </div>
  <p>${lowCash?'The last $15 is reserved for your exam. ':''}Meals at Commons refill food. Old Campus shifts cost 10 rest.</p>`;
 panel('grades',t.end||label,summary+body+footer);
 $('termLeave').onclick=titleScreen;
 $('redoTerm').onclick=()=>{
  panel('grades','Start over?','<p>Replace your Survive Yale run? Your other modes stay untouched.</p><footer><button id="keepRun">Cancel</button><button id="newRun">New run</button></footer>');
  $('keepRun').onclick=termPanel;$('newRun').onclick=()=>{newTermRun();beginSession('survive')}
 };
 if(t.end)return;
 if(w.answers){$('exam').onclick=resumeExam;return}
 if(!w.arrival)$('dash').onclick=dashStart;
 $('social').onclick=()=>termActivity('social');
 $('pset').onclick=()=>termActivity('pset');
 $('office').onclick=officePairs;
 function travel(id){resetMotion();mode=0;jump(id)}
 function warn(msg){closePanel();toast(msg,4000)}
 $('exam').onclick=()=>{
  if(!ready){courseTarget=i;closePanel();return toast('Gold diamond · '+sites[c[2]][0]+' · G on arrival')}
  if(t.cash<15)return warn('Work a shift at Old Campus');
  if(t.energy<=18||t.food<=14)return warn('Eat and rest before the exam');
  if(w.timer){w.timer=0;w.arrival='Fast travel'}
  courseTarget=-1;resumeExam()
 };
 $('snack').onclick=()=>{
  if(t.food>=100||t.cash<8||lowCash)return;
  t.cash-=8;t.food=Math.min(100,t.food+35);saveTerm();termPanel()
 };
 $('nap').onclick=()=>{
  if(!suite){resetMotion();mode=0;jumpGate(homeGate());return toast('U to enter your suite · G to sleep')}
  t.energy=100;saveTerm();termPanel()
 };
 $('eatAt').onclick=()=>{travel(15);toast('Choose a free meal at the counter, then sit down to eat.',4000)};
 $('job').onclick=()=>{
  if(t.worked&&!emergency)return;
  if(!work){travel(1);return toast('G · Start your shift at Old Campus')}
  if(t.energy<=10)return warn('Sleep in a suite first');
  t.energy-=10;t.cash+=emergency?15:40;t.worked=true;saveTerm();termPanel()
 }
}
// A short matching game. Pair the symbols to decode a TA's practice sheet.
function officePairs(){
 const t=termSave,w=t.week,n=t.results.length,i=syllabus[n],q=termBank(i)[1];
 if(t.end||w.answers)return;
 const icons=['♜','♫','π','☾','✎','⚑','Ω','◆'],size=3+Math.floor(n/3);
 const valid=a=>Array.isArray(a)&&a.every(k=>Number.isInteger(k)&&k>=0&&k<size*2)&&new Set(a).size===a.length;
 let m=w.memory;
 if(!valid(m?.order)||m.order.length!==size*2||!valid(m.found)||!Number.isInteger(m.turns))
  m={order:shuffledSlots(size*2),found:[],turns:0,first:-1,second:-1};
 const deck=m.order.map(k=>icons[(k%size+n)%icons.length]);
 const found=new Set(m.found);let {first,second,turns}=m;
 function draw(){
  if(w.office||found.size===deck.length){
   if(!w.office){w.office=true;w.pairs=turns;delete w.memory;saveTerm()}
   panel('grades','Office hours complete','<small>'+size+' pairs · '+w.pairs+' attempts</small><div class="chapter"><p>'+q[0]+'</p><h3>'+q[1]+'</h3><p>'+q[4]+'</p></div><p>The TA crossed out one wrong option on question two. Remember this answer for the exam.</p><button class="primary wide" id="backWeek">Back to semester</button>');
   $('backWeek').onclick=termPanel;return
  }
  w.memory={order:m.order,found:[...found],turns,first,second};saveTerm();
  panel('grades','Office hours','<p>Find the matching pairs in the TA’s notes. Finish to reveal question two and remove one wrong answer.</p><small>'+found.size/2+' of '+size+' pairs · '+turns+' attempts</small><div class="pairs" style="grid-template-columns:repeat('+size+',1fr)">'+deck.map((v,k)=>'<button id="pair'+k+'" '+(found.has(k)?'disabled':'')+' aria-label="Card '+(k+1)+(found.has(k)||first===k||second===k?' · '+v:'')+'">'+(found.has(k)||first===k||second===k?v:'?')+'</button>').join('')+'</div><p>'+(second>=0?'No match. Pick any card to try again.':first>=0?'Find its match.':'Turn over a card.')+'</p><button class="wide" id="backWeek">Semester</button>');
  $('backWeek').onclick=termPanel;
  deck.forEach((v,k)=>$('pair'+k).onclick=()=>{
   if(w.office||found.has(k))return;
   if(second>=0)first=second=-1;
   if(first===k)return;
   if(first<0)first=k;
   else{turns++;if(deck[first]===v){found.add(k);found.add(first);first=-1}else second=k}
   draw()
  })
 }
 draw()
}

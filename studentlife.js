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
 ['Move-in day','Sam','I brought a lamp. My roommate brought four. I still need somewhere to sit.','Find a spare chair','Offer another lamp','Book a study room'],
 ['The Game','Jules','I want to go to the game, but I’ve never watched football and I’m embarrassed to ask.','Explain downs on the walk','Quiz them on the roster','Send last year’s score'],
 ['Club auditions','Ari','I know the song. I freeze with an audience.','Offer a private practice run','Invite the whole floor','Find a different song'],
 ['Midterm week','Casey','I’ve read this proof six times. I need ten minutes away from it.','Walk to the food carts','Read it aloud again','Send another proof'],
 ['Lab partners','Nico','My results look strange. Can you help me check them without changing the data?','Compare the raw notes','Delete the outliers','Round everything up'],
 ['Summer plans','Alex','I’ve written the cover letter. I just need a second pair of eyes.','Trade edits','Write a new letter','Send a job listing'],
 ['Senior project','Jo','I have twelve minutes of slides and a five-minute talk.','Time a short rehearsal','Add a title animation','Find more sources'],
 ['Last night on campus','Lee','Everyone’s leaving at different times. I want something we can all keep.','Make a shared photo album','Book a table for tomorrow','Borrow a suitcase']
];
function studentRecord(){
 const t=termSave;
 if(t.home==null){
  const colleges=[...new Set(collegeGates.map(g=>g.index))].filter(i=>i!==2);
  t.home=colleges[Math.floor(Math.random()*colleges.length)]??4;
  t.mate=Math.floor(Math.random()*suiteProfiles.length)
 }
 t.friends??=[];t.history??=[];t.week??={};return t
}
function homeGate(){return collegeGates.find(g=>g.index===termSave.home)||collegeGates[0]}
function studentIntro(){
 const t=studentRecord();saveTerm();
 panel('grades','Welcome to Yale','<small>'+homeGate().name+' · Roommate in the '+suiteProfiles[t.mate].gear.toLowerCase()+'</small><p>Finish eight semesters with a 2.00 GPA. Each term, race to class, meet a friend and prepare for a four-question exam. Keep food and rest above zero.</p><h3>Choose your major</h3><p>Your major sets your problem sets and part of each exam. You’ll also take electives.</p>'+majorTracks.map(([name],k)=>'<button class="stamp" id="major'+k+'"><b>'+name+'</b><small>'+prompts[k][t.results.length]+'</small></button>').join('')+'<footer><button id="leaveIntro">Game modes</button></footer>');
 majorTracks.forEach((_,k)=>$('major'+k).onclick=()=>{t.major=k;saveTerm();termPanel()});
 $('leaveIntro').onclick=titleScreen
}
function studentPuzzle(){
 const t=termSave,n=t.results.length,m=t.major;
 return {line:prompts[m][n],items:majorTracks[m][n+1].split('|')}
}
function majorQuestion(){
 const {items,line}=studentPuzzle(),n=termSave.results.length,k=n%(items.length-1);
 return [line+'. What follows “'+items[k]+'”?',items[k+1],...items.filter((a,j)=>j!==k+1).slice(0,2),items.join(' → ')]
}
function shuffledSlots(n){
 const a=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 if(a.every((v,i)=>v===i))a.reverse();return a
}
function termActivity(kind){
 const t=termSave,w=t.week,n=t.results.length;
 if(w[kind]||t.end)return;
 if(kind==='office')return officePairs();
 const social=termSocial[n],p=studentPuzzle();
 const correct=kind==='social'?0:p.items.length;
 const options=kind==='social'?social.slice(3):p.items;
 let picked=[],order=shuffledSlots(options.length);
 function show(note=''){
  const study=kind==='pset';
  const title=study?'Problem set':social[0];
  const intro=study?p.line+'. Tap the tiles in order.':suiteProfiles[t.mate].name+' introduced you to '+social[1]+'. Choose a reply to make a friend.';
  panel('grades',title,'<p>'+intro+'</p><div class="chapter"><p>'+(study?picked.map(i=>options[i]).join(' → ')||'Start with the first item':social[1]+' · “'+social[2]+'”')+'</p></div>'+order.map(j=>'<button class="stamp" id="pick'+j+'" '+(picked.includes(j)?'disabled':'')+'>'+options[j]+'</button>').join('')+'<p role="status">'+note+'</p><footer><button id="backWeek">Semester</button></footer>');
  $('backWeek').onclick=termPanel;
  for(const j of order)$('pick'+j).onclick=()=>{
   if(w[kind]||picked.includes(j))return;
   if(study){
    picked.push(j);
    if(picked.length<correct)return show();
    if(!picked.every((v,k)=>v===k)){picked=[];return show('Out of order. Try again or ask your roommate for help.')}
   }else if(j!==correct)return show('Try again. What did '+social[1]+' actually ask for?');
   w[kind]=true;
   if(kind==='social'){t.friends.push(n);t.energy=Math.min(100,t.energy+12);t.cash+=5}
   saveTerm();
   panel('grades',study?'Problem set submitted':social[1]+' joined your circle','<p>'+(study?p.items.join(' → ')+'<br>One missed exam question is now forgiven.':'Your new friend splits the coffee bill. +$5 and up to 12 rest. Your circle now has '+t.friends.length+' people. Each friend adds two seconds to future class dashes.')+'</p><footer><button id="backWeek" class="primary">Back to semester</button></footer>');
   $('backWeek').onclick=termPanel
  };
  if(study){
   $('content').insertAdjacentHTML('beforeend','<button class="wide" id="mateTip">Ask your roommate</button>');
   $('mateTip').onclick=()=>show('Roommate · “Start with '+options[0]+'. Finish with '+options.at(-1)+'. You’ve got this.”')
  }
 }
 show()
}
function dashStart(){
 const t=termSave,w=t.week,i=syllabus[t.results.length];
 if(w.arrival)return;
 if(!w.timer){
  resetMotion();mode=0;jumpGate(homeGate());
  w.last=[player.x,player.z];w.timer=Math.ceil(27+classDistance(i)/4.1)+2*t.friends.length;
  heading=player.a=Math.atan2(sites[seminars[i][2]][4]-player.x,player.z-sites[seminars[i][2]][5]);
  saveTerm()
 }
 courseTarget=i;closePanel();toast('Follow the gold diamond · Bike with 2 · Finish on foot with 1',4500)
}
function dashTick(dt){
 const t=termSave,w=t.week;if(!w?.timer)return;
 const i=syllabus[t.results.length];
 if(w.last&&Math.hypot(w.last[0]-player.x,w.last[1]-player.z)>Math.max(6,dt*50))w.skipped=true;
 w.last=[player.x,player.z];w.timer-=dt;
 if(atClass(i)||w.timer<=0){
  w.arrival=w.skipped?'Fast travel':w.timer<=0?'Late':'On time';
  if(w.arrival==='On time')t.cash+=12;
  w.timer=0;saveTerm();toast(w.arrival==='On time'?'On time! +$12 · G to prepare for the exam':w.arrival+' · No bonus. You can still take the exam.',3600)
 }
}
function classStatus(){
 const t=termSave,n=t.results.length,w=t.week;
 if(t.end||t.major==null)return t.end||'Choose your major · G';
 const i=syllabus[n],s=sites[seminars[i][2]];
 if(atClass(i))return 'G · '+(t.energy<=18?'Sleep before class':t.food<=14?'Eat before class':t.cash<15?'Work before class':'Exam ready');
 if(!w.timer&&courseTarget!==i)return 'G · '+(w.arrival?'Find class':'Start class dash');
 return (w.timer?Math.ceil(w.timer)+'s · ':'')+bearingLabel(s[4],s[5])+' '+Math.ceil(classDistance(i))+' m · '+seminars[i][0]+' · G'
}
function termPanel(){
 const t=studentRecord(),n=t.results.length;
 if(!t.end&&t.major==null)return studentIntro();
 const w=t.week,i=syllabus[n],c=seminars[i],ready=!t.end&&atClass(i);
 const work=!mode&&!dorm&&!below&&!inBass&&!sciAway&&!peal.inside&&Math.hypot(player.x-sites[1][4],player.z-sites[1][5])<60;
 const label=['First year','Sophomore','Junior','Senior'][Math.floor(n/2)]+' · '+(n%2?'Spring':'Fall');
 const line=t.results.map((x,j)=>'<div class="row">'+(j+1)+' · '+seminars[syllabus[j]][0]+' · '+(t.history[j]?.arrival||'Exam')+'<strong>'+'FDCBA'[x]+'</strong></div>').join('');
 const life=t.end?'':[['social',termSocial[n][0],'Meet '+termSocial[n][1]+' · +$5 and rest'],['pset','Problem set',studentPuzzle().line+' · Protect one answer'],['office','Office hours','Match pairs · Preview an exam question']];
 const stats='<div class="termStats">'+[['Food',t.food],['Rest',t.energy]].map(([name,v])=>'<div>'+name+' '+Math.ceil(v)+'<div class="qtrack"><b style="width:'+v+'%;background:'+(v<=25?'#ff8f74':'#74ceb2')+'"></b></div></div>').join('')+'</div>';
 const needs=t.energy<=18?'Sleep in a suite':t.food<=14?'Eat in Commons or buy a snack':t.cash<15?'Work at Old Campus':'';
 const summary=t.end==='Graduated'?'You made it through eight semesters!':t.end==='Medical leave'?'Food or rest ran out. Try eating at Commons and sleeping in your suite.':'You needed a 2.00 GPA to graduate.';
 panel('grades',t.end||label,`
 <small>${majorTracks[t.major]?.[0]||'Yale'} · ${homeGate().name} · ${t.friends.length} friends</small>
 <div class="scoreBoard"><b>GPA ${n?termGPA():'—'} / 4</b><span>$${t.cash} · ${n}/8 done</span></div>${stats}
 ${t.end?'<p>'+summary+'</p><p>'+t.friends.length+' friends · '+t.history.filter(v=>v?.arrival==='On time').length+' punctual arrivals · '+t.history.filter(v=>v?.pset).length+' problem sets</p>':`
 <div class="chapter"><small>SEMESTER ${n+1} · GRADUATE WITH 2.00+</small>
 <h3>${c[0]} · ${c[1]}</h3><p>${sites[c[2]][0]} · ${Math.ceil(classDistance(i))} m</p>
 <p>${needs?needs+' before the exam.':ready?'You’re here! Prepare below or start the exam.':w.arrival?'Finish on foot. Open G within 34 m of class.':'Race from your college to the gold diamond for $12. Finish on foot. Fast travel skips the bonus.'}</p>
 ${!w.arrival?'<button class="wide primary" id="dash">'+(w.timer?'Resume · '+Math.ceil(w.timer)+'s':'Start class dash · +$12')+'</button>':'<small>Arrival · '+w.arrival+'</small>'}
 <button id="exam" class="wide ${ready?'primary':''}">${ready?'Take exam · $15':'Track class · G on arrival'}</button>
 <small>4 questions · Costs 14 food and 18 rest</small></div>
 <h3>Before the exam · Optional</h3>
 ${life.map(([id,name,desc])=>'<button class="stamp" id="'+id+'" '+(w[id]?'disabled':'')+'><b>'+(w[id]?'✓ ':'')+name+'</b><small>'+desc+'</small></button>').join('')}
 <h3>Campus life · Roommate in the ${suiteProfiles[t.mate].gear.toLowerCase()}</h3>
 <div class="termGrid"><button id="nap">${dorm?'Sleep · Full rest':'Go to my suite'}</button><button id="snack">Snack · $8</button><button id="job">${t.worked?'Shift done':work?'Work · +$40':'Go to work'}</button><button id="eatAt">Go to Commons</button></div>
 <p>Finish one exam each semester. Keep food and rest above zero. Eat free at Commons, sleep in a suite or work one shift per term at Old Campus.</p>`}
 ${n?'<details><summary>Transcript</summary>'+line+'</details>':''}
 <p>${termStored?'Saved on this browser':'Session only'}</p><footer><button id="redoTerm">New run</button><button id="termLeave">Game modes</button></footer>`);
 if(!t.end){
  if(!w.arrival)$('dash').onclick=dashStart;
  for(const [kind] of life)$(kind).onclick=()=>termActivity(kind)
 }
 $('termLeave').onclick=titleScreen;
 $('redoTerm').onclick=()=>{
  panel('grades','Start over?','<p>Replace your Survive Yale run? Your other modes stay untouched.</p><footer><button id="keepRun">Cancel</button><button id="newRun">New run</button></footer>');
  $('keepRun').onclick=termPanel;$('newRun').onclick=()=>{newTermRun();beginSession('survive')}
 };
 if(t.end)return;
 function travel(id){resetMotion();mode=0;jump(id)}
 function warn(msg){closePanel();toast(msg,4000)}
 $('exam').onclick=()=>{
  if(!ready){courseTarget=i;closePanel();return toast('Gold diamond · '+sites[c[2]][0]+' · G on arrival')}
  if(t.cash<15)return warn('Work a shift at Old Campus for $40');
  if(t.energy<=18||t.food<=14)return warn('Eat and rest before the exam');
  if(w.timer){w.timer=0;w.arrival="Fast travel"}courseTarget=-1;courseRound(i,0,0)
 };
 $('snack').onclick=()=>{if(t.cash<8||t.food>=100)return warn(t.cash<8?'Dining hall meals are free':'Already full');t.cash-=8;t.food=Math.min(100,t.food+35);saveTerm();termPanel()};
 $('nap').onclick=()=>{if(!dorm){resetMotion();mode=0;jumpGate(homeGate());return toast('U to enter · Open Survive Yale to sleep')};t.energy=100;saveTerm();termPanel()};
 $('eatAt').onclick=()=>travel(15);
 $('job').disabled=t.worked;
 $('job').onclick=()=>{if(t.worked)return;if(!work)return travel(1);if(t.energy<=10)return warn('Sleep in a suite first');t.energy-=10;t.cash+=40;t.worked=true;saveTerm();termPanel()}
}
// A short matching game. Pair the symbols to decode a TA's practice sheet.
function officePairs(){
 const t=termSave,w=t.week,n=t.results.length,i=syllabus[n],q=(n<4?seminars[i][3]:upperDivision[i])[1+n%3];
 const icons=['♜','♫','π','☾','✎','⚑','Ω','◆'],size=3+Math.floor(n/3);
 const deck=shuffledSlots(size*2).map(k=>icons[(k%size+n)%icons.length]);
 const found=new Set();let first=-1,second=-1,turns=0;
 function draw(){
  if(found.size===deck.length){
   w.office=true;w.pairs=turns;saveTerm();
   panel('grades','Office hours complete','<small>'+size+' pairs · '+turns+' attempts</small><div class="chapter"><p>'+q[0]+'</p><h3>'+q[1]+'</h3><p>'+q[4]+'</p></div><p>The TA crossed out one wrong option on question two. Remember this answer for the exam.</p><button class="primary wide" id="backWeek">Back to semester</button>');
   $('backWeek').onclick=termPanel;return
  }
  panel('grades','Office hours','<p>Find the matching pairs in the TA’s notes. Finish to reveal an exam question and remove one wrong answer.</p><small>'+found.size/2+' of '+size+' pairs · '+turns+' attempts</small><div class="pairs">'+deck.map((v,k)=>'<button id="pair'+k+'" '+(found.has(k)?'disabled':'')+' aria-label="Card '+(k+1)+'">'+(found.has(k)||first===k||second===k?v:'?')+'</button>').join('')+'</div><p>'+(second>=0?'No match. Pick any card to try again.':first>=0?'Find its match.':'Turn over a card.')+'</p><button class="wide" id="backWeek">Semester</button>');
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

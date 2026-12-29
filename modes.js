let sessionKind='explore',termSave=null,termStored=true,termClock=0;
const syllabus=[3,1,2,0,1,0,3,2];
// Recover valid transcripts even if a transient activity was interrupted or corrupted.
function loadTerm(){
 let s;
 try{s=JSON.parse(localStorage.yaleTerms||'null')}catch{termStored=false;return}
 if(!s||!Array.isArray(s.results)||s.results.length>8||
    !s.results.every(n=>Number.isInteger(n)&&n>=0&&n<=4)||![s.energy,s.food,s.cash].every(Number.isFinite))return;
 const n=s.results.length,record=v=>v&&typeof v==='object'&&!Array.isArray(v);
 function cleanWeek(v){
  const a=record(v)?v:{};
  if(!['On time','Late','Fast travel'].includes(a.arrival))delete a.arrival;
  if(!Number.isFinite(a.timer)||a.timer<=0||!Array.isArray(a.last)||a.last.length!==2||
     !a.last.every(x=>Number.isFinite(x)&&Math.abs(x)<5000)||a.arrival){delete a.timer;delete a.last}
  if(!record(a.project)||JSON.stringify(a.project).length>2048||
     /[<>&]/.test(JSON.stringify(a.project)))delete a.project;
  if(!Number.isInteger(a.tries)||a.tries<0||a.tries>2)a.tries=0;
  if(!Number.isInteger(a.cover)||a.cover<0||a.cover>8)delete a.cover;
  if(!Number.isInteger(a.pairs))a.pairs=0;
  if(!Array.isArray(a.answers)||a.answers.length>4||!a.answers.every(j=>[1,2,3].includes(j))||
      (a.answers.length===4&&(!a.pset||a.answers.every(j=>j===1))))delete a.answers;
  return a
 }
 s.energy=clamp(s.energy,0,100);s.food=clamp(s.food,0,100);s.cash=Math.max(0,Math.floor(s.cash));
 s.history=Array.from({length:n},(_,i)=>cleanWeek(s.history?.[i]));
 s.week=cleanWeek(s.week);
 s.friends=[...new Set((Array.isArray(s.friends)?s.friends:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<n+Number(!!s.week.social)))];
 if(!Number.isInteger(s.major)||s.major<0||s.major>=5)delete s.major;
 if(s.major==null){delete s.week.answers;delete s.week.timer}
 s.end=n===8?(s.results.reduce((a,b)=>a+b,0)>=16?'Graduated':'Academic dismissal'):
  s.end==='Medical leave'||!s.food||!s.energy?'Medical leave':'';
 if(s.end){delete s.week.timer;delete s.week.answers}
 termSave=s
}
loadTerm();
function saveTerm(){
 try{localStorage.yaleTerms=JSON.stringify(termSave);termStored=true}catch{termStored=false}
 termClock=0
}
function surviving(){return sessionKind==='survive'}
function termGPA(){
 const a=termSave.results;
 return a.length?(a.reduce((s,n)=>s+n,0)/a.length).toFixed(2):'4.00'
}
function titleCards(){
 $('challengeNote').textContent=questBits===questFull?'All eight complete':questCount()?'Resume · '+questCount()+' of 8':'Follow eight clues';
 $('survivalNote').textContent=termSave?(termSave.end?'View final results':'Resume semester '+(termSave.results.length+1)):'Eight semesters · $100'
}
function cleanSwitch(){
 reaction=null;dismissAlert();ypd.area='';ypd.incident='';
 circuit=null;$('raceUI').hidden=true;$('hud').classList.remove('circuit');
 sprintRun=null;goalHush();$('hud').classList.remove('nakedRun');trackedStop=null;$('hud').classList.remove('matching','riding','inTower','atBells');
 $('chimes').hidden=$('leaveTower').hidden=$('useDoor').hidden=$('toast').hidden=true;
 if(surviving()&&termSave)saveTerm();
 leaveDuo();bb=null;resetMotion();mode=0;route=courseTarget=-1;first=danSelected=false;
 mealUntil=0;heldMeal=null;questNotes=0;
 Object.assign(ypd,{cars:[],level:0,seen:false,siren:0,hold:0,last:{},dispatch:0});
 if(ypd.badge)ypd.badge.hidden=true;
 [player.x,player.z]=clearPoint(H[4],H[5]);player.h=0;player.a=heading=-.89;look=-.043;
 $('modeStatus').hidden=true;$('questBtn').hidden=true
}
function titleScreen(){
 venueBack=null;
 cleanSwitch();sessionKind='explore';started=false;questActive=false;titleCards();closePanel()
}
function beginSession(kind){
 cleanSwitch();sessionKind=kind;questActive=kind==='challenge'&&questBits!==questFull;
 if(kind==='survive'){
  if(!termSave)newTermRun();
  const t=studentRecord();
  if(t.week.timer&&!t.end){
   courseTarget=syllabus[t.results.length];
   if(t.week.last)[player.x,player.z]=t.week.last;
   faceLecture(courseTarget)
  }
 }
 if(runningNave())newRun();
 if(inMatch()){ballStart();$('hud').classList.add('matching')}
 play();sessionHUD();
 if(kind==='challenge')questBoard();
 if(kind==='survive')termPanel()
}
function newTermRun(){
 termSave={food:100,energy:100,cash:100,results:[],worked:false,end:''};saveTerm();courseTarget=-1
}
function sessionHUD(){
 const s=$('modeStatus');
 s.hidden=!started;
 if(runningNave())return runHUD();
 if(inMatch()){s.textContent=ballStatus();$('questBtn').hidden=true;return}
 if(surviving()){
  const t=termSave;s.textContent=t.end||('Term '+Math.min(8,1+t.results.length)+'/8 · $'+t.cash+' · Food '+Math.ceil(t.food)+' · Rest '+Math.ceil(t.energy));
  $('gradesBtn').textContent=classStatus();
  if(!t.end&&t.major!=null)s.textContent='Term '+(t.results.length+1)+' · $'+t.cash+' · Food '+Math.ceil(t.food)+' · Rest '+Math.ceil(t.energy)
 }else if(sessionKind==='multi')s.textContent=duoStatus();
 else s.textContent=questActive?'Challenge · '+questCount()+'/8':'Explore · Modes';
 if(questActive)trailHUD();
 $('questBtn').hidden=!campusActive||surviving()||sessionKind==='multi'
}
function modeMenu(){
 panel('modes','Game modes','<p>Return to the title screen to choose a different mode. Your grades and trail progress stay saved. Leaving multiplayer disconnects the room.</p><footer><button id="resumeWorld">Resume</button><button class="primary" id="toTitle">Choose mode</button></footer>');
 $('resumeWorld').onclick=closePanel;$('toTitle').onclick=()=>{titleScreen()}
}
function termStep(dt){
 const t=termSave;if(!surviving()||menu||!started||duel||!t||t.end||t.week?.answers)return;
 dashTick(dt);
 t.food=Math.max(0,t.food-dt*.095);t.energy=Math.max(0,t.energy-dt*.075);
 if(t.food<=0||t.energy<=0){t.end='Medical leave';courseTarget=-1;t.week.timer=0;delete t.week.last;saveTerm();termPanel();return}
 if((termClock+=dt)>5)saveTerm()
}
function termFinish(score){
 const t=termSave;
 const w=t.week;
 t.history[t.results.length]={arrival:w.arrival,social:!!w.social,tries:w.tries,pset:!!w.pset,
  office:!!w.office,pairs:w.pairs,recovered:!!w.recovered,worked:!!t.worked,cover:w.cover};
 t.week={};courseTarget=-1;
 t.results.push(score);t.energy=Math.max(0,t.energy-18);t.food=Math.max(0,t.food-14);t.cash-=15;t.worked=false;
 if(t.results.length===8)t.end=+termGPA()>=2?'Graduated':'Academic dismissal';
 else if(!t.energy||!t.food)t.end='Medical leave';
 saveTerm()
}
$('modeStatus').onclick=()=>runningNave()?runPanel():inMatch()?matchPanel():shuttleRiding()?modeMenu():surviving()?termPanel():sessionKind==='multi'?duoPanel():modeMenu();
$('challengePlay').onclick=()=>beginSession('challenge');
$('survivePlay').onclick=()=>beginSession('survive');
$('multiPlay').onclick=()=>duoLobby();
titleCards();
// New material for junior and senior years.
const upperDivision=[
 [
 ['What changes when two alleles drift randomly in a small population?','Allele frequencies','The genetic code','Chromosome count','Random sampling can shift the proportion of each allele.'],
 ['Which interaction benefits one species and harms the other?','Parasitism','Mutualism','Commensalism','A parasite benefits at the expense of its host.'],
 ['A heterozygote is crossed with a recessive homozygote. What fraction inherit two recessive alleles?','One half','One quarter','All','Only one parent always passes the recessive allele. The other does so half the time.'],
 ['Which process copies a DNA sequence into RNA?','Transcription','Translation','Diffusion','Transcription makes RNA using a DNA template.']
 ],[
 ['What creates an impression of distance in atmospheric perspective?','Lower contrast on distant forms','Sharper distant edges','Identical values throughout','Haze softens contrast as distance increases.'],
 ['Which print process uses a raised surface?','Woodcut','Etching','Lithography','In a woodcut the raised areas receive the ink.'],
 ['Which term describes thick paint standing out from the surface?','Impasto','Glazing','Foreshortening','Impasto creates actual relief on the canvas.'],
 ['What does a complementary color usually reduce when mixed into paint?','Saturation','Canvas size','Drying time','Mixing complements moves the hue toward neutral.']
 ],[
 ['Which key is the relative minor of C major?','A minor','C minor','D minor','A minor and C major share a key signature.'],
 ['Two beats against three over the same span form a…','Polyrhythm','Unison','Cadence','The two rhythmic groupings divide the same span differently.'],
 ['In 6/8 with two main beats, each beat lasts a…','Dotted quarter','Half note','Quarter note','Three eighth notes make one dotted quarter.'],
 ['What happens when a motif is inverted?','Its intervals reverse direction','It is played backward','Every duration doubles','An ascending interval becomes a descending one.']
 ],[
 ['A story begins in the middle of an argument. Which term fits?','In medias res','Epigraph','Denouement','In medias res means starting in the midst of events.'],
 ['A sentence runs past the end of a line of verse. What is this?','Enjambment','Caesura','Refrain','The syntax carries you into the following line.'],
 ['Which technique repeats a phrase at the beginning of successive clauses?','Anaphora','Epistrophe','Metonymy','Anaphora anchors the start of each clause.'],
 ['A narrator contradicts facts established in the story. What might this signal?','Unreliable narration','A rhyme scheme','A stage direction','The reader has reason to question the account.']
 ]
];

// Fictional, equally weighted campus courses. Each answer bank lists the key
// first, shuffled when presented. No grades or answers leave this browser.
const seminars=[
 ['BIOL','Life on Earth',19,[
 ['Which structure assembles proteins?','Ribosome','Lysosome','Cell membrane','Ribosomes translate RNA into chains of amino acids.'],
 ['Two populations stop exchanging genes. What has stopped?','Gene flow','Mutation','Natural selection','Gene flow moves genetic variants between populations.'],
 ['Which molecule carries the genetic code to a ribosome?','mRNA','ATP','Glucose','Messenger RNA carries a template for translation.'],
 ['In logistic growth, when is total growth fastest?','At half capacity','At capacity','At zero population','The product of population and remaining capacity peaks halfway.']]],
 ['ART','Color and composition',7,[
 ['Parallel tracks appear to meet at a…','Vanishing point','Contour','Highlight','Linear perspective uses vanishing points to suggest depth.'],
 ['Which term describes how light or dark a color is?','Value','Hue','Saturation','A grayscale study isolates value.'],
 ['Which pair is complementary on a traditional paint wheel?','Blue and orange','Blue and green','Red and orange','Complementary colors sit opposite each other.'],
 ['What is the empty area around a figure called?','Negative space','Impasto','Foreshortening','The shape of the background helps define the figure.']]],
 ['MUS','Listening lab',5,[
 ['How many semitones span a perfect fifth?','7','5','8','C up to G spans seven half steps.'],
 ['Which instruction gradually increases volume?','Crescendo','Adagio','Staccato','A crescendo increases loudness over time.'],
 ['At 120 beats per minute, how long are eight beats?','4 seconds','8 seconds','2 seconds','Two beats per second means eight beats take four seconds.'],
 ['Which notes form a C major triad?','C E G','C E♭ G','C F A','A major triad stacks a major third and a minor third.']]],
 ['LIT','Reading fiction',21,[
 ['“The wind whispered.” Which device is at work?','Personification','Hyperbole','Paradox','The wind is given a human action.'],
 ['You know the monster is downstairs. The hero has no idea. What creates tension?','Dramatic irony','Rhyme','Alliteration','The audience knows more than the character.'],
 ['A repeated image that builds meaning is a…','Motif','Stanza','Setting','A motif gains significance through repetition.'],
 ['Which narrator can reveal every character’s thoughts?','Third-person omniscient','First-person observer','Third-person limited','An omniscient narrator can move between minds.']]]
];
let marks=seminars.map(()=>null),gradeStorage=true,courseTarget=-1;
function readMarks(){
 try{
  const saved=JSON.parse(localStorage.yaleGrades1||'[]');
  marks=seminars.map((_,i)=>Number.isInteger(saved?.[i])&&saved[i]>=0&&saved[i]<=4?saved[i]:null)
 }catch{gradeStorage=false}
}
readMarks();
function averageGrade(){
 const done=marks.filter(x=>x!==null);
 return done.length?(done.reduce((a,b)=>a+b,0)/done.length).toFixed(2):'—'
}
function classDistance(i){
 const s=sites[seminars[i][2]];
 return Math.hypot(player.x-s[4],player.z-s[5])
}
function atClass(i){return atClassLocation(seminars[i][2],34)}
function atClassLocation(id,radius){
 return mode===0&&!player.rooftop&&!driving&&!sequence&&!below&&!inBass&&!sciAway&&!dorm&&!peal.inside&&!bkUp&&!bkRide&&!smlTier&&Math.hypot(player.x-sites[id][4],player.z-sites[id][5])<=radius
}
function studentHUD(){
 const i=courseTarget,meal=diningStatus();
 $('gradesBtn').hidden=!campusActive||peal.inside||!!dorm;
 $('gradesBtn').textContent=i<0?'GPA '+averageGrade()+' · G':seminars[i][0]+' · '+(atClass(i)?'Start':Math.ceil(classDistance(i))+' m')+' · G';
 $('mealInfo').hidden=!meal||!!dorm||peal.inside;$('mealInfo').textContent=meal;
 $('suiteBtn').hidden=!(dorm||dormGate());
 $('suiteBtn').textContent=dorm?.academic?'Exit '+dorm.academic.id+' · X':dorm?'Exit suite · U':'Visit suite · U'
}
function transcript(){
 if(surviving())return termPanel();
 if(!started||duel)return;
 panel('grades','Course register','<div class="scoreBoard">GPA '+averageGrade()+'<span>'+marks.filter(x=>x!==null).length+' / 4 graded</span></div>'+
 '<p>Choose a class to track it. Walk within 34 m of the meeting point and open G to begin. Each correct answer earns one grade point. Your best attempt counts.</p>'+
 seminars.map(([code,title,id],i)=>'<button class="stamp" id="course'+i+'"><b>'+code+' · '+title+'<span>'+(marks[i]===null?'—':'FDCBA'[marks[i]])+'</span></b><small>'+sites[id][0]+' · '+(atClass(i)?(marks[i]===null?'Start class':'Retake'):courseTarget===i?'Stop tracking':'Track · '+Math.round(classDistance(i))+' m')+'</small></button>').join('')+
 '<p>'+(gradeStorage?'Game grades save on this browser.':'Storage unavailable. Grades last for this session.')+'</p>');
 seminars.forEach((_,i)=>$('course'+i).onclick=()=>{
  if(atClass(i)){courseTarget=-1;return courseRound(i,0,0)}
  courseTarget=courseTarget===i?-1:i;closePanel();studentHUD();toast(courseTarget<0?'Tracking stopped':'Follow the gold marker · '+sites[seminars[i][2]][0])
 })
}
function coursePin(c,X,Z,big){
 if(courseTarget<0)return;
 const s=sites[seminars[courseTarget][2]],x=X(s[4]),z=Z(s[5]),r=Math.hypot(x-150,z-150),k=big?1:Math.min(1,129/(r||1));
 c.save();c.translate(150+(x-150)*k,150+(z-150)*k);c.rotate(Math.PI/4);
 const size=big?18:10;c.fillStyle='#06203f';c.fillRect(-size-3,-size-3,2*size+6,2*size+6);c.fillStyle='#ffcf72';c.fillRect(-size,-size,size*2,size*2);c.restore()
}
// Save each choice immediately. An earned make-up uses the unused elective opener.
function termBank(i){return termSave.results.length>=4?upperDivision[i]:seminars[i][3]}
function resumeExam(){
 const {week:w,results}=termSave,i=syllabus[results.length];
 if(!w.answers){w.answers=[];saveTerm()}
 courseRound(i,w.answers.length,w.answers.filter(a=>a===1).length)
}
function courseRound(i,n,total){
 const [code,title,,bank]=seminars[i],life=surviving(),w=life&&termSave.week;
 const makeup=life&&n===4;
 const q=life?(n===0?majorQuestion():termBank(i)[makeup?0:n]):bank[n];
 const order=life&&w.office&&n===1?[1,2]:[1,2,3];
 for(let j=order.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
 const heading=makeup?'Make-up · Earn back one point':(life&&n===0?majorTracks[termSave.major][0]:code)+' &nbsp; / &nbsp; Question '+(n+1)+' of 4';
 const reminder=life&&n===1&&w.office?'<small>Office hours · One option eliminated</small>':'';
 panel('grades',title,'<h3>'+heading+'</h3>'+reminder+'<p>'+q[0]+'</p>'+order.map(a=>'<button class="stamp" id="answer'+a+'">'+q[a]+'</button>').join(''));
 let answered=false;
 for(const a of order)$('answer'+a).onclick=()=>{
  if(answered||life&&(termSave.week!==w||w.answers.length!==n))return;
  answered=true;
  const score=total+Number(a===1),redo=life&&n===3&&w.pset&&score<4,last=n>=3&&!redo;
  if(life){
   w.answers.push(a);
   if(makeup)w.recovered=a===1;
   if(last)termFinish(score);else saveTerm()
  }else if(last){
   marks[i]=Math.max(score,marks[i]??0);
   try{localStorage.yaleGrades1=JSON.stringify(marks);gradeStorage=true}catch{gradeStorage=false}
  }
  const result=last?'Grade '+ 'FDCBA'[score]+' · GPA '+(life?termGPA():averageGrade()):score+' / '+(n+1)+' correct';
  const note=redo?'Your problem set unlocked a make-up question. Get it right to recover one point.':makeup&&a===1?'Point recovered!':'';
  panel('grades',a===1?'Correct':'Answer · '+q[1],'<p>'+q[4]+'</p>'+(note?'<p>'+note+'</p>':'')+'<div class="scoreBoard">'+result+'</div><footer><button id="nextQuestion" class="primary">'+(last?(life?'Semester results':'View transcript'):redo?'Try the make-up':'Next question')+'</button></footer>');
  $('nextQuestion').onclick=()=>last?transcript():life?resumeExam():courseRound(i,n+1,score)
 }
}
$('gradesBtn').onclick=transcript;
$('suiteBtn').onclick=()=>dormKey('KeyU');

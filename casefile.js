// The Midnight Catalogue, chapter by chapter. Every chapter is a short run of tasks, and every
// finished chapter leaves a piece of evidence with one part of the lost book's library number.
// Progress inside a chapter lives in `archive` (vault.js), so older saves carry on where they were.
const caseItems=[
 ['Ivory skull','Colder than the room it came from. Three letters’ worth of space was left on the jaw, but only two were cut.','ZZ','Class'],
 ['Proof sheet','One word in fresh black ink: BOUND. A four-digit number is pressed into the corner of the paper.','1019','Number'],
 ['Trustees’ list','Eight students who asked to be forgotten. The name of the first one is shortened in the margin, the way a cataloguer would do it.','.M53','Author'],
 ['Ledger leaf','A page of loans from the dean’s ledger. The book was always lent out and brought back, except once. That year is struck through.','1929','Year'],
 ['Blue bandana','Cotton, with dog hair and a chewed library slip in the knot. The slip says there were two of them.','c.2','Copy'],
 ['Register of changes','Four bells changing places row after row, with a keeper’s initials beside each row. Nobody ever keeps the same place twice.','v.8','Volume'],
 ['Torn page','Found between the teeth of the T. rex. The line for the next keeper is blank, and the date beside it is tomorrow.','☾','Seal']
];
const caseIcons=[
 '<path d="M8 21a16 15 0 1 1 32 0c0 6-3 8-4 11v6H12v-6c-1-3-4-5-4-11z" fill="#efe3c4"/><circle cx="17" cy="21" r="4.4"/><circle cx="31" cy="21" r="4.4"/><path d="M24 26l-2.4 5h4.8z"/><path d="M18 34v4M24 34v4M30 34v4" stroke="#0a2543" stroke-width="1.6"/>',
 '<path d="M9 5h30v38H9z" fill="#fbf4dd"/><path d="M14 20h20v6H14z"/><path d="M14 31h20M14 35h14" stroke="#b9a67c" stroke-width="1.6"/>',
 '<path d="M10 4h28v40H10z" fill="#f4e6bd"/><path d="M19 11h14M19 17h14M19 23h11M19 29h14M19 35h9" stroke="#6b572f" stroke-width="2"/><path d="M12 11l2 2 3-4M12 17l2 2 3-4M12 23l2 2 3-4M12 29l2 2 3-4M12 35l2 2 3-4" stroke="#a8322a" stroke-width="1.5" fill="none"/>',
 '<path d="M7 7h34v34H7z" fill="#dfe9d2"/><path d="M7 15h34M7 22h34M7 29h34M7 36h34M18 7v34M30 7v34" stroke="#7f9a72" stroke-width="1.2"/><path d="M9 25.5h30" stroke="#a8322a" stroke-width="3"/>',
 '<path d="M5 13h38L24 41z" fill="#2f69b4"/><path d="M5 13h38l-3 4.500H8z" fill="#1d4a86"/><circle cx="18" cy="23" r="2" fill="#fff"/><circle cx="30" cy="23" r="2" fill="#fff"/><circle cx="24" cy="31" r="2" fill="#fff"/>',
 '<path d="M24 6c-9 0-10 9-11 17-.6 5-2 8-5 11h32c-3-3-4.4-6-5-11-1-8-2-17-11-17z" fill="#d6a44b"/><circle cx="24" cy="38" r="4" fill="#9a6d22"/><path d="M13 28h22" stroke="#9a6d22" stroke-width="1.8"/>',
 '<path d="M9 5h30v30l-5 4-5-3-6 5-6-4-8 3z" fill="#f7edcf"/><path d="M28 12a8 8 0 1 0 5 13 9 9 0 0 1-5-13z" fill="#c99a3d"/><path d="M14 32h11" stroke="#6b572f" stroke-width="1.6"/>'
];
const caseIcon=(i,size=48)=>`<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${caseIcons[i]}</svg>`;
// Each task: what to do, whether it is done, and two hints.
const caseTasks=[
 [['Find the copper mark in the Tomb',()=>vaultState.unlocked||below||archive.rings,'Skull and Bones is on High Street. Slow down near the carvings.','Look for a copper mark and an Inspect prompt. Press F twice.'],
  ['Count the lamps over the five arches',()=>archive.rings,'Each arch has its own number of lamps. You will need all five, in order.','Watching the Keeper stops it, so look back when you hear steps. At the altar, set the five rings to the numbers you counted.'],
  ['Take the ivory skull',()=>false,'The rings are open.','Stand at the altar and press F.']],
 [['Bring out the writing in the margin',()=>archive.margin,'Find the Bible above the lobby at Beinecke. Any staircase leads to it.','Examine the blank margin. Bring the lamp down low, then swing it around until the scratches fade.'],
  ['Set the type and print a proof',()=>false,'A press prints everything back to front.','Set the last letter first. The paper should read BOUND.']],
 [['Show the president your evidence',()=>archive.trust,'She spends her days on Cross Campus. Open her map pin.',''],
  ['Walk with the president',()=>archive.strolled,'She only talks while you keep up.','Stay within thirty feet of her until she stops.'],
  ['Give the president your answer',()=>false,'Talk to her again where she stopped.','There is no wrong answer, but it changes the ending.']],
 [['Fill in the dean’s form',()=>archive.form,'He likes to be seen around campus. Open his map pin.',''],
  ['Find the false loan in his ledger',()=>archive.ledger,'Compare each date with the buildings.','Nobody can return a book to a library that isn’t open yet.'],
  ['Decide what the dean should do',()=>false,'Talk to him again.','There is no wrong answer, but it changes the ending.']],
 [['Let Handsome Dan smell the evidence',()=>archive.digs!=null,'The little bulldog is waiting outside a big library.','He paces by the Women’s Table, in front of Sterling. Walk up to him and press F.'],
  ['Dig where Dan is sniffing',()=>archive.digs>=1,'Follow him and wait until he stops.','Stand right beside Dan and press F.'],
  ['Throw the ball for Dan',()=>archive.digs>=2,'He won’t move until you do.','Stand beside him and press F.'],
  ['Dig at the next spot',()=>archive.digs>=3,'He ran after the ball.','Stand right beside Dan and press F.'],
  ['Dig up Dan’s gift',()=>false,'One more. He is proud of this one.','Stand right beside Dan and press F.']],
 [['Play First Light on the bells',()=>archive.echo||archive.tower,'Climb Harkness Tower. The tune is in your evidence from chapter 2.','At the top play '+questScore+'.'],
  ['Answer the echo',()=>archive.tower,'Send back the first four notes, last one first.','Play 8, 5, 3, 1.'],
  ['Finish the register of changes',()=>false,'Press F to enter the hidden chamber and read the book on the stand.','From one row to the next, a bell can move one place at most.']],
 [['Find the three missing bones',()=>archive.skeleton||(archive.bones||[]).length>2,'Look for a collection of fossils on Science Hill.','It is on Whitney Avenue. The bones lie on three small stands along the walls of the big hall.'],
  ['Put the skeleton back together',()=>archive.skeleton,'Read what each bone looks like before you place it.','The big root belongs in the jaw, the hook on the hand and the small spool at the tip of the tail.'],
  ['Defeat the T. rex',()=>false,'Roll away from bites and charges. Jump over the tail and the stomp.','A dodge at the last moment makes your next hit stronger.']],
 [['Fill in the library card',()=>archive.card,'Look in Sterling’s nave for a book bound with a moon.','It is in the second bookcase on the left. The seven marks are in your evidence.'],
  ['Pull the right three books',()=>archive.opened,'First the day falls. Then the first star. Last, the crescent.','Pull Sun, then Star, then Moon.'],
  ['Prove whose book it is',()=>archive.proved,'Follow the lamps to the stand.','Read your evidence again. One piece shows it was lent, one that the keepers change, and one who comes next.'],
  ['Decide what happens to the book',()=>false,'Choose at the stand.','What you told the president and the dean decides your choices.']]
];
function caseStep(i=questNext()){const n=caseTasks[i]?.findIndex(t=>!t[1]());return n}
function caseTask(){return caseTasks[questNext()]?.[caseStep()]||null}
// Finished tasks, the current one, and a count of what is still to come.
function caseList(i){
 const T=caseTasks[i],n=caseStep(i),left=T.length-n-1;
 return '<div class="caseList">'+T.slice(0,n).map(t=>'<div class="did">✓ '+t[0]+'</div>').join('')+'<div class="now">▸ '+T[n][0]+'</div>'+(left?'<div class="later">'+left+' more after this</div>':'')+'</div>'
}
function caseHints(i){
 const t=caseTasks[i][caseStep(i)];
 return [t[2],caseStep(i)===0&&(i===2||i===3)?fieldNotes[i][3]:t[3]]
}
function caseGot(i){
 const [name,,mark,kind]=caseItems[i];
 return '<div class="caseGot">'+caseIcon(i)+'<div><b>'+name+'</b><small>Library mark · '+kind+' · '+mark+'</small></div></div>'
}
function caseFile(back=questBoard){
 const got=caseItems.map((_,i)=>i).filter(questDone);
 panel('quests','Evidence','<p>'+(got.length?'Tap a piece to look closer. Each one carries part of the lost book’s library number.':'Nothing yet. Every chapter leaves you one piece of evidence.')+'</p><div class="caseGrid">'+got.map(i=>'<button id="item'+i+'">'+caseIcon(i)+'<small>'+caseItems[i][0]+'</small></button>').join('')+'</div><div id="itemText" aria-live="polite"></div><footer><button id="caseBack">Back</button></footer>');
 for(const i of got)$('item'+i).onclick=()=>{
  const [name,text,mark,kind]=caseItems[i];
  $('itemText').innerHTML='<div class="trailCard"><b>'+name+'</b><p>'+text+'</p><strong>'+kind+' · '+mark+'</strong></div>'
 };
 $('caseBack').onclick=back
}
function caseChime(n,delay=0){
 try{
  const ctx=haunt.ctx??=new AudioContext(),t=ctx.currentTime+delay;
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  for(const [r,v,d] of [[.5,.03,2.2],[1,.07,1.8],[1.19,.025,1.3],[2,.03,.9]]){
   const o=ctx.createOscillator(),g=ctx.createGain();
   o.frequency.value=523.25*2**([0,2,4,7][n]/12)*r;g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.02)
  }
 }catch{}
}

// Chapter 1. Every arch in the maze has one to four lamps over it. The skull is held by five
// brass rings, which open at those numbers.
function archLamps(){
 if(archive.lamps?.length!==5){archive.lamps=Array.from({length:5},()=>1+Math.floor(Math.random()*4));saveStory()}
 return archive.lamps
}
function ringLock(){
 const rings=[1,1,1,1,1],lamps=archLamps();
 panel('trail','Five brass rings','<p>The skull is held by five rings, one for each arch you came through. Set each ring to the number of lamps you saw.</p><div class="tiles rings">'+rings.map((_,i)=>'<button id="ring'+i+'" aria-label="Ring '+(i+1)+'">1</button>').join('')+'</div><p id="ringNote">Tap a ring to turn it. The first arch is on the left.</p><footer><button id="ringLeave">Go back and count</button><button class="primary" id="ringTry">Lift the clasp</button></footer>');
 rings.forEach((_,i)=>$('ring'+i).onclick=()=>{rings[i]=rings[i]%4+1;$('ring'+i).textContent=rings[i];caseChime(rings[i]-1)});
 $('ringLeave').onclick=closePanel;
 $('ringTry').onclick=()=>{
  if(!questReady(0)||archive.rings)return;
  const right=rings.filter((n,i)=>n===lamps[i]).length;
  if(right<5){
   cryptSound(1);if(maze)maze.age=Math.max(6.1,maze.age);
   $('ringNote').textContent=(right?right+(right===1?' ring holds.':' rings hold.'):'Every ring slips back.')+' Somewhere behind you, something heard that.';return
  }
  archive.rings=true;saveStory();cryptSound(0);closePanel();toast('The rings fall open. Take the skull.',2600)
 }
}

// Chapter 2. The writing is pressed into the paper. The relief is lit for real: low light brings it
// out, and the scratches across the page only fade when the light runs along them.
function lampPuzzle(){
 if(archive.margin)return typePuzzle();
 const W=460,H=150,grain=(.35+Math.random()*.5)*(Math.random()<.5?-1:1);
 panel('bible','The blank margin','<p>Someone has pencilled a warning on the stand. “Light must cross the paper, not fall on it.”</p><canvas id="ghostInk" width="'+W+'" height="'+H+'" style="display:block;width:100%;border-radius:5px"></canvas><label class="lampRow">Lamp height<input type="range" id="lampHigh" min="5" max="90" value="78"></label><label class="lampRow">Lamp direction<input type="range" id="lampTurn" min="0" max="180" value="90"></label><p id="lampNote" aria-live="polite">The page looks empty.</p><footer><button class="primary" id="takeRubbing" disabled>Copy the writing</button></footer>');
 const paper=$('ghostInk').getContext('2d'),pad=canvas(W);pad.height=H;const c=pad.getContext('2d',{willReadFrequently:true});
 // Height maps, white for flat paper: the pressed letters, then the scratches.
 const relief=paint=>{
  c.fillStyle='#fff';c.fillRect(0,0,W,H);c.save();paint();c.restore();
  const p=c.getImageData(0,0,W,H).data,h=new Float32Array(W*H);
  for(let i=0;i<h.length;i++)h[i]=(p[4*i]??255)/255;return h
 };
 const words=relief(()=>{c.fillStyle='#000';c.textAlign='center';c.filter='blur(.7px)';c.font='italic 25px Georgia';c.fillText('The president knows. At the tower,',W/2,40);c.fillText('send the first four back in reverse.',W/2,76);c.font='bold 27px Georgia';c.fillText(questScore,W/2,121)});
 const scars=relief(()=>{
  c.strokeStyle='#0008';c.translate(W/2,H/2);c.rotate(grain);
  for(let i=0;i<150;i++){const y=(Math.random()-.5)*460,x=(Math.random()-.5)*300,l=80+Math.random()*190;c.lineWidth=.8+Math.random()*2;c.beginPath();c.moveTo(x-l,y);c.lineTo(x+l,y);c.stroke()}
 });
 const aim={high:78,turn:90};let lit=false;
 function light(){
  const high=aim.high*PI/180,turn=aim.turn*PI/180;
  const lx=Math.cos(turn),ly=-Math.sin(turn),low=Math.cos(high)**2;
  // Zero when the light runs along the scratches, one when it crosses them.
  const cross=Math.abs(Math.sin(turn+grain));
  lit=high<.5&&cross<.3;
  const out=paper.createImageData?.(W,H);
  if(out?.data?.length===4*W*H){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x,l=x?i-1:i,r=x<W-1?i+1:i,u=y?i-W:i,d=y<H-1?i+W:i;
    const g=k=>(k[r]-k[l])*lx+(k[d]-k[u])*ly;
    const shade=1-.12*low+low*(1.05*g(words)*(1-.75*cross)+1.5*g(scars)),f=Math.max(.2,Math.min(1.16,shade));
    out.data[4*i]=236*f;out.data[4*i+1]=216*f;out.data[4*i+2]=174*f;out.data[4*i+3]=255
   }
   paper.putImageData(out,0,0)
  }
  $('takeRubbing').disabled=!lit;
  $('lampNote').textContent=lit?'“The president knows. At the tower, send the first four back in reverse.” · '+questScore:high>1.1?'The glare fills every groove.':high>=.5?'Something is there, but the light is still too high.':'Deep scratches hide the letters. Try the lamp from another side.'
 }
 $('lampHigh').oninput=e=>{aim.high=Number(e.target.value);light()};$('lampTurn').oninput=e=>{aim.turn=Number(e.target.value);light()};light();
 $('takeRubbing').onclick=()=>{if(menu==='bible'&&lit&&bkExhibit()&&questReady(1)){archive.margin=true;saveStory();typePuzzle()}}
}
const pressWord='BOUND';
function typePuzzle(){
 const tray=[3,0,4,1,2];let stick=[];
 function draw(note){
  const sort=i=>'<span class="sort">'+pressWord[i]+'</span>',paper=stick.map(i=>pressWord[i]).reverse().join('');
  panel('bible','The hand press','<p>The writing ends with a riddle. “A stolen book is loose. How is mine? Print the word on the little press, and carry the proof to the president.”</p><div class="stick" aria-label="Type in the press">'+(stick.length?stick.map(sort).join(''):'Tap the metal letters to set them from left to right.')+'</div><div class="tiles type">'+tray.map(i=>'<button id="sort'+i+'" aria-label="Letter '+pressWord[i]+'"'+(stick.includes(i)?' disabled':'')+'>'+sort(i)+'</button>').join('')+'</div>'+(note||'<p>Metal type is a mirror image of what it prints.</p>')+'<footer><button id="clearType">Clear</button><button class="primary" id="pullProof"'+(stick.length<5?' disabled':'')+'>Pull a proof</button></footer>');
  for(const i of tray)$('sort'+i).onclick=()=>{if(!stick.includes(i))stick.push(i);draw()};
  $('clearType').onclick=()=>{stick=[];draw()};
  $('pullProof').onclick=()=>{
   if(stick.length<5||!questReady(1)||!bkExhibit())return;
   if(paper!==pressWord){stick=[];cryptSound(1);return draw('<div class="proof">'+paper+'</div><p>That isn’t a word. The press turns everything around.</p>')}
   draw('<div class="proof">'+paper+'</div><p>Clean and black. A number is pressed into the corner.</p>');
   $('pullProof').textContent='Take the proof';$('pullProof').onclick=()=>{if(menu==='bible'&&questReady(1)&&bkExhibit()){closePanel();questWin(1)}}
  }
 }
 draw()
}

// Chapter 3. The president wants proof, then a walk, then an answer.
const storyLabel='<small>Fictional campus mystery · Not real quotes</small>';
const trustTalk=[
 ['“People bring me a lot of stories. Nobody gets below the Tomb. How do I know that you did?”','skull','“Put that away, please. All right. You were there.”'],
 ['“We had that Bible checked page by page. There is no ink in the margins.”','copy','“Pressed, not written. Nobody thought to move the lamp.”'],
 ['“Plenty of people claim they know the riddle. What did it print?”','proof','“Bound. Then the book is still in one piece. Good.”']
];
const trustItems=[['skull','The ivory skull'],['copy','Your copy of the margin'],['proof','The proof sheet']];
function presidentTrust(v){
 let k=0;
 function ask(note=''){
  panel('talk',v.name,storyLabel+note+'<div class="chapter"><p>'+trustTalk[k][0]+'</p></div>'+trustItems.map(([id,name])=>'<button class="stamp" id="show_'+id+'">'+name+'</button>').join(''));
  for(const [id,name] of trustItems)$('show_'+id).onclick=()=>{
   if(menu!=='talk'||!questReady(2)||archive.trust)return;
   if(id!==trustTalk[k][1])return ask('<div class="youSaid">'+name+'</div><p>“That doesn’t answer my question. What else do you have?”</p>');
   const reply='<div class="youSaid">'+name+'</div><p>'+trustTalk[k][2]+'</p>';
   if(++k<trustTalk.length)return ask(reply);
   archive.trust=true;saveStory();
   panel('talk',v.name,storyLabel+reply+'<div class="chapter"><p>“Walk with me. I would rather not be overheard.”</p></div><footer><button class="primary" id="walkNow">Walk with her</button></footer>');
   $('walkNow').onclick=()=>{closePanel();strollStart(v)}
  }
 }
 ask()
}
const strollLines=[
 '“A book went missing from Sterling. By morning, eight names were gone from the yearbook.”',
 '“The same eight names turned up on my desk, each one ticked in a different hand.”',
 '“So eight people have kept that book. I think you are the ninth to look for it.”'
];
let stroll=null,strollRest=null;
// After a stroll the way back is walked too.
function leaderHome(v){const [,,x,z]=leaderHaunt(v);v.n=pathNodeBy(v.x,v.z);v.route=[...shortWalk(v.n,pathNodeBy(x,z)),v.n]}
function strollRoute(v){
 const a=pathNodeBy(v.x,v.z),near=pathNodes.filter(n=>{const r=Math.hypot(n.x-v.x,n.z-v.z);return r>24&&r<46});
 for(let i=0;i<14&&near.length;i++){
  const way=shortWalk(a,near[Math.floor(Math.random()*near.length)]);
  let len=0,q=a;for(const n of way.toReversed()){len+=Math.hypot(n.x-q.x,n.z-q.z);q=n}
  if(way.length&&len>26&&len<75)return {route:[...way,a],len}
 }
 return null
}
function strollStart(v){
 const r=strollRoute(v);
 if(!r){archive.strolled=true;saveStory();return toast(strollLines[2],4600)}
 stroll={v,...r,gone:0,line:0,t:0,late:false};toast('Stay close to the president while she walks.',3000)
}
function strollDone(){const v=stroll.v;archive.strolled=true;saveStory();stroll=null;strollRest=v;toast('She stops and turns to you. Press F to talk.',3600)}
// Returns true while the stroll, not the usual routine, moves this visitor.
function strollStep(v,dt){
 if(strollRest===v){
  if(!questReady(2)||nearVisitor(v)>32){strollRest=null;leaderHome(v);return false}
  const a=Math.atan2(player.x-v.x,v.z-player.z)-v.a;v.a+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-4*dt));return true
 }
 if(stroll?.v!==v)return false;
 const s=stroll,gap=nearVisitor(v);
 if(!questReady(2)||driving||mode===2||gap>45){stroll=null;leaderHome(v);if(questReady(2))toast('The president went back. Talk to her to try again.',3200);return false}
 if(gap>10){
  v.a=Math.atan2(player.x-v.x,v.z-player.z);if(!s.late)toast('She is waiting for you.',2200);s.late=true;return true
 }
 s.late=false;s.t+=dt;
 const q=s.route.at(-1);
 if(!q||s.t>70){strollDone();return true}
 const x=q.x-v.x,z=q.z-v.z,r=Math.hypot(x,z),step=Math.min(r,dt*1.95);
 if(r>.001){
  const want=Math.atan2(x,-z);v.a=footTurn(v.a,want,dt);if(mustWait(v.x,v.z,want))return true;
  v.x+=step*x/r;v.z+=step*z/r;v.moving=true;v.cycle+=step*3.4;s.gone+=step
 }
 if(r<=step+.001)s.route.pop();
 if(s.line<3&&s.gone>=s.len*(.08+.3*s.line))toast(strollLines[s.line++],6200);
 return true
}

// Chapter 4. A form, a ledger and a decision.
const deanForm=[
 ['How many arches stand between the stairs and the skull?',['Three','Five','Seven'],1],
 ['Where must the lamp be to read the margin?',['Straight above','Low, along the page','Switched off'],1],
 ['What word did the press print?',['BORROWED','BURIED','BOUND'],2],
 ['What disappeared from the yearbook?',['Eight names','Every photograph','The cover'],0]
];
function deanPaperwork(v){
 const set=[];let ticked=false;
 function draw(){
  panel('talk',v.name,storyLabel+'<p>“Before I say anything, there is a form.”</p><div class="trailCard"><b>Form 27-B · Request to see a book that does not exist</b>'+deanForm.map(([q,options],i)=>'<p>'+(i+1)+'. '+q+'</p><div class="formRow">'+options.map((t,j)=>'<button id="form'+i+j+'" class="'+(set[i]===j?'on':'')+'">'+t+'</button>').join('')+'</div>').join('')+'<p>5. For office use only. Do not tick.</p><div class="formRow"><button id="formNo" class="'+(ticked?'on':'')+'">'+(ticked?'☑':'☐')+' Office use</button></div></div><div id="formNote" aria-live="polite"></div><footer><button class="primary" id="formSend">Hand it over</button></footer>');
  deanForm.forEach(([,options],i)=>options.forEach((_,j)=>$('form'+i+j).onclick=()=>{set[i]=j;options.forEach((_,k)=>$('form'+i+k).className=k===j?'on':'')}));
  $('formNo').onclick=()=>{ticked=!ticked;$('formNo').className=ticked?'on':'';$('formNo').textContent=(ticked?'☑':'☐')+' Office use'};
  const say=t=>{$('formNote').innerHTML='<p>'+t+'</p>'};
  $('formSend').onclick=()=>{
   if(menu!=='talk'||!questReady(3)||archive.form)return;
   const bad=deanForm.findIndex(([,,right],i)=>set[i]!==right);
   if(bad>=0)return say(set[bad]==null?'“You left question '+(bad+1)+' blank. I can’t stamp a blank.”':'“Question '+(bad+1)+' is wrong. Think back.”');
   if(ticked)return say('“You ticked the box. The box says not to tick the box.”');
   archive.form=true;saveStory();cryptSound(1);deanLedger(v,'<p>“Perfect. Nobody ever leaves the last box alone.”</p>')
  }
 }
 draw()
}
const deanLoans=[
 ['3 May 1924','Read under Harkness Tower. Brought back.','He was there. The tower was three years old.'],
 ['9 Nov 1929','Handed in at the front desk of Sterling.',''],
 ['17 Jan 1934','Taken from the nave of Sterling. Brought back.','Sterling had been open for three years. That one is real.'],
 ['2 Oct 1958','Left on the stairs of Harkness Tower. Brought back.','Careless, but true.'],
 ['6 Mar 1965','Kept overnight at Beinecke. Brought back.','Beinecke had just opened. I remember the marble.']
];
function deanLedger(v,note=''){
 panel('talk',v.name,storyLabel+note+'<div class="chapter"><p>“One of these loans never happened. Which one?”</p></div><p>Harkness Tower was finished in 1921. Sterling opened in 1931. Beinecke opened in 1963.</p>'+deanLoans.map(([day,what],i)=>'<button class="stamp" id="loan'+i+'"><b>'+day+'</b><small>'+what+'</small></button>').join(''));
 deanLoans.forEach(([,,why],i)=>$('loan'+i).onclick=()=>{
  if(menu!=='talk'||!questReady(3)||archive.ledger)return;
  if(why){$('loan'+i).innerHTML='<b>'+deanLoans[i][0]+' · Real</b><small>“'+why+'”</small>';return}
  archive.ledger=true;saveStory();archiveTalk(2,'<div class="youSaid">'+deanLoans[i][0]+'</div><p>“Two years before Sterling had a front desk. Somebody hid a real loan behind that line.”</p>')
 })
}

// Chapter 5. Dan leads the way to three digging spots in front of Sterling.
// All three are on the lawn south of the Women's Table, in clear view of each other.
let danBall=null;
const danTrail=()=>[[44,38.5],[55,42.4],[49,46.5]];
const danGoal=()=>questReady(4)&&archive.digs!=null?danTrail()[[0,0,1,2][archive.digs]]:null;
function danThere(){const v=roamers[0],p=danGoal();return !!p&&Math.hypot(v.x-p[0],v.z-p[1])<.5&&!danBall}
function danAction(){
 if(!questReady(4)||archive.digs==null||!roamers.length||petTimer>0||player.h>.08||!danThere()||nearVisitor(roamers[0])>=2.7)return '';
 return archive.digs===1?'Throw the ball for Dan':'Dig where Dan is sniffing'
}
function danUse(){
 const n=archive.digs,v=roamers[0],go=danTrail();
 petTimer=1.2;player.a=heading=Math.atan2(v.x-player.x,player.z-v.z);
 if(n===3)return questWin(4);
 archive.digs=n+1;saveStory();
 if(n===0)toast('A tennis ball, well chewed. Dan would like you to throw it.',3600);
 else if(n===1){danBall={from:[player.x,player.z],to:go[1],t:0};petTimer=0;toast('Good throw. Go after him!',2600)}
 else toast('A library slip with tooth marks, and more paper further on. Dan is off again.',3800)
}
function danStart(){archive.digs=0;saveStory();danBark();toast('Dan smells the ledger leaf, barks once and trots off. Follow him.',3900)}
function danBark(){
 try{
  const ctx=haunt.ctx??=new AudioContext(),t=ctx.currentTime;if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  for(const d of [0,.24]){
   const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(310,t+d);o.frequency.exponentialRampToValueAtTime(120,t+d+.12);
   g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.09,t+d+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d+.14);
   o.connect(g);g.connect(ctx.destination);o.start(t+d);o.stop(t+d+.16)
  }
 }catch{}
}

// Chapter 6. Plain hunt on four bells, a real method. Two rows are missing.
const changeRows=['1234','2143','2413','4231','4321','3412','3142','1324','1234'],changeGaps=[4,6];
function changesPuzzle(){
 let gap=0,row='';
 function draw(note){
  panel('trail','The register of changes','<p>Four bells ring in rows. From one row to the next, a bell stays where it is or moves one place. Two rows have been rubbed out.</p><div class="changes">'+changeRows.map((r,i)=>{
   const k=changeGaps.indexOf(i),text=k<0||k<gap?r:k===gap?(row+'____').slice(0,4):'____';
   return '<div class="'+(k===gap?'on':k>=0&&k<gap?'did':'')+'">'+text.split('').join(' ')+'</div>'
  }).join('')+'</div>'+(gap<2?'<div class="tiles">'+[1,2,3,4].map(n=>'<button id="change'+n+'" aria-label="Bell '+n+'"'+(row.includes(n)?' disabled':'')+'>'+n+'</button>').join('')+'</div>':'')+'<p>'+(note||'Ring the bells in order to fill in the marked row.')+'</p><footer><button id="changeUndo">Undo</button><button class="primary" id="changeSign"'+(gap<2?' disabled':'')+'>Sign the register</button></footer>');
  if(gap<2)for(let n=1;n<5;n++)$('change'+n).onclick=()=>{
   if(row.includes(n)||gap>1)return;
   row+=n;caseChime(n-1);if(row.length<4)return draw();
   const right=row===changeRows[changeGaps[gap]];row='';
   if(!right)return draw('That row jars. One of the bells moved too far.');
   gap++;draw(gap<2?'The row rings true. One more.':'Every row rings true. There is room for your initials.')
  };
  $('changeUndo').onclick=()=>{row=row.slice(0,-1);draw()};
  $('changeSign').onclick=()=>{if(gap>1&&chamber?.tower&&questReady(5)){closePanel();exitChamber();questWin(5)}}
 }
 draw()
}

// Chapter 7. The exhibit is a bare skeleton until its three missing bones are back in place.
const fossilStands=[[-9.05,4.6],[9.05,16.4],[-9.05,17]];
const fossilBones=[
 ['A bone as long as your forearm, thick as a banana, with a saw edge down both sides. Most of it is root.',0,'It sinks into the socket with a click. When the head draws back, roll aside.'],
 ['A short, hooked bone, barely longer than your finger. The label says there were only two on each side.',1,'The tiny arm is whole again. When it stomps, jump over the wave.'],
 ['A small bone shaped like a spool of thread. It is smooth at one end, as if nothing came after it.',2,'The last link. When this end swings round, jump.']
];
const fossilPlaces=['Jaw','Hand','Tip of the tail','Hip','Foot'];
function fossilNear(){
 if(!questReady(6)||archive.skeleton||!gallery||mode||player.rooftop||below)return -1;
 const q=galleryLocal(player.x,player.z);
 return q?fossilStands.findIndex(([u,d],i)=>!(archive.bones||[]).includes(i)&&Math.hypot(q[0]-u,q[1]-d)<2):-1
}
function fossilAction(){
 if(!questReady(6)||archive.skeleton)return '';
 return fossilNear()>=0?'Pick up the bone':galleryAction()?(archive.bones||[]).length>2?'Repair the skeleton':'Look at the skeleton':''
}
function fossilUse(){
 const i=fossilNear(),got=archive.bones||[];
 if(i>=0){
  archive.bones=[...got,i];saveStory();caseChime(got.length);
  panel('trail','A missing bone','<p>'+fossilBones[i][0]+'</p><p>'+(got.length>1?'That’s all three. Take them to the skeleton.':(2-got.length)+(got.length?' more to find.':' more to find. They must be somewhere in this hall.'))+'</p><footer><button class="primary" id="boneOk">Continue</button></footer>');
  $('boneOk').onclick=closePanel;return
 }
 if(got.length<3)return toast('Three bones are missing. '+got.length+' of 3 found. Try the stands along the walls.',3400);
 fossilPuzzle()
}
function fossilPuzzle(){
 let k=0;
 function draw(note=''){
  panel('trail','The missing bones',note+'<div class="trailCard"><b>Bone '+(k+1)+' of 3</b><p>'+fossilBones[k][0]+'</p></div><p>Where does it belong?</p>'+fossilPlaces.map((p,j)=>'<button class="stamp" id="place'+j+'">'+p+'</button>').join(''));
  fossilPlaces.forEach((p,j)=>$('place'+j).onclick=()=>{
   if(menu!=='trail'||!questReady(6)||archive.skeleton)return;
   if(j!==fossilBones[k][1])return draw('<p>'+['The jaw has no room for it.','The hand is far too small and light for it.','It won’t sit at the end of the tail.','The hip is a single huge plate. It doesn’t fit.','Each foot already has all its toes.'][j]+'</p>');
   const good='<p>'+p+'. '+fossilBones[k][2]+'</p>';caseChime(k);
   if(++k<3)return draw(good);
   archive.skeleton=true;saveStory();cryptSound(3);
   panel('trail','The floor shakes',good+'<p>Dust pours off the bones. Muscle and hide spread over the ribs, and one eye opens.</p><footer><button id="rexWait">Step back</button><button class="primary" id="rexGo">Fight it</button></footer>');
   $('rexWait').onclick=closePanel;$('rexGo').onclick=()=>{closePanel();startDuel()}
  })
 }
 draw()
}

// Chapter 8. The library card, then the last proof.
const cardOrder=[0,1,2,3,5,4,6];
function cardPuzzle(put=[]){
 const pile=[4,2,6,0,5,3,1];
 function draw(note){
  panel('shelves','The library card','<p>The crescent book won’t move. A blank card is tucked behind it. Fill in the book’s number from the marks on your evidence.</p><div class="bookCard">'+cardOrder.map((i,k)=>'<div><small>'+caseItems[i][3]+'</small><b>'+(put[k]==null?'&nbsp;':caseItems[put[k]][2])+'</b></div>').join('')+'</div><div class="tiles marks">'+pile.map(i=>'<button id="mark'+i+'"'+(put.includes(i)?' disabled':'')+'>'+caseItems[i][2]+'</button>').join('')+'</div><p>'+(note||'Tap the marks in the order of the blanks.')+'</p><footer><button id="cardUndo">Undo</button><button id="cardFile">Evidence</button></footer>');
  for(const i of pile)$('mark'+i).onclick=()=>{
   if(put.includes(i)||!questReady(7))return;
   put.push(i);if(put.length<7)return draw();
   const right=put.filter((n,k)=>n===cardOrder[k]).length;
   if(right<7){put=[];return draw(right+' of 7 marks were in the right place. The ink fades and the card is blank again.')}
   archive.card=true;saveStory();cryptSound(0);bookLock()
  };
  $('cardUndo').onclick=()=>{put.pop();draw()};$('cardFile').onclick=()=>caseFile(()=>cardPuzzle(put))
 }
 draw()
}
const lastProof=[
 ['The book was lent, not stolen.',3,'The ledger leaf shows loan after loan. The book was always meant to travel.'],
 ['It never belonged to one person.',5,'The register gives every row a new keeper. Nobody stays.'],
 ['It is waiting for someone.',6,'The torn page has a blank line, dated tomorrow.']
];
function proofPuzzle(k=0){
 function draw(note=''){
  panel('trail','Whose book is it?',note+'<p>The Catalogue is shut with three clasps. A sentence is cut into each one. Lay down the evidence that proves it.</p><div class="chapter"><small>CLASP '+(k+1)+' / 3</small><h3>'+lastProof[k][0]+'</h3></div><div class="caseGrid">'+caseItems.map(([name],i)=>'<button id="prove'+i+'">'+caseIcon(i,40)+'<small>'+name+'</small></button>').join('')+'</div><footer><button id="proveFile">Read the evidence</button></footer>');
  caseItems.forEach((_,i)=>$('prove'+i).onclick=()=>{
   if(menu!=='trail'||!chamber||!questReady(7)||archive.proved)return;
   if(i!==lastProof[k][1])return draw('<p>'+caseItems[i][0]+'? The clasp doesn’t move.</p>');
   caseChime(k);const good='<p>The clasp springs open. '+lastProof[k][2]+'</p>';
   if(++k<3)return draw(good);
   archive.proved=true;saveStory();cryptSound(0);finalChoice(good)
  });
  $('proveFile').onclick=()=>caseFile(()=>proofPuzzle(k))
 }
 draw()
}

// The action under the player, if it belongs to the current task.
function caseAction(){return danAction()||fossilAction()}
function caseUse(){return danAction()?danUse():fossilUse()}
// Things to see: disturbed earth where Dan digs, the thrown ball, and the stands with loose bones.
function drawCase(){
 if(questReady(4)&&archive.digs!=null&&campusActive){
  const spots=danTrail(),now=[0,0,1,2][archive.digs];
  for(let i=0;i<=now;i++){
   const [x,z]=spots[i];if(Math.hypot(x-cam[0],z-cam[2])>70)continue;
   const y=ground(x,z),dug=i<now||archive.digs===1,soil=[.2,.13,.08];
   for(let j=0;j<11;j++){
    const a=j*2.399,r=.1+.055*j,h=(dug?.16:.07)*(1-.045*j)*(.7+.3*Math.sin(j*5));
    cube(x+r*Math.cos(a),y-.03,z+r*Math.sin(a),.2,.17,h+.03,13,shade(soil,.8+.35*Math.abs(Math.sin(j*3.1))),a)
   }
  }
 }
 if(danBall){
  const b=danBall,t=b.t,x=b.from[0]+(b.to[0]-b.from[0])*t,z=b.from[1]+(b.to[1]-b.from[1])*t,h=.12+1.2*(1-t)+9*t*(1-t)*.42;
  cube(x,ground(x,z)+h,z,.13,.13,.13,13,[.78,.95,.2],time*9)
 }
 if(questReady(6)&&!archive.skeleton&&gallery&&Math.hypot(cam[0]-gallery.x,cam[2]-gallery.z)<40){
  const a=Math.atan2(gallery.s,gallery.c),got=archive.bones||[],bone=[.93,.85,.66];
  fossilStands.forEach(([u,d],i)=>{
   const [x,z]=gallery.at(u,d),y=gallery.level;
   cube(x,y,z,.62,.62,.92,13,[.13,.16,.2],a);cube(x,y+.92,z,.7,.7,.04,13,brass,a);
   if(got.includes(i))return;
   const h=y+1.02+.04*Math.sin(time*2+i),q=(r,k,l,w)=>{const s=Math.sin(a),c=Math.cos(a);cube(x+1.6*c*r,h+1.6*k,z+1.6*s*r,1.6*l,1.6*w,1.6*w,13,bone,a)};
   cube(x,y+.965,z,.5,.5,.012,13,[1.9,1.45,.7],a);
   if(i===0){q(-.16,.06,.16,.13);q(-.02,.075,.15,.115);q(.1,.06,.12,.085);q(.19,.03,.09,.05)}
   else if(i===1){q(-.09,.1,.08,.09);q(-.02,.12,.09,.07);q(.06,.09,.08,.055);q(.11,.04,.05,.04)}
   else {q(-.1,.03,.07,.17);q(0,.06,.14,.1);q(.1,.03,.07,.17)}
  })
 }
}
function caseTick(dt){if(danBall&&(danBall.t+=dt/1.05)>=1)danBall=null}

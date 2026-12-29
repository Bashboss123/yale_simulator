// The first eight photo IDs follow termSocial. The ninth belongs to the player.
const semesterPhotos=[
 ['Sam','#ffdd94','M8 18 12 5 24 5 28 18Z M18 18V29 M10 31Q18 27 26 31Z M24 18V23 M5 9 3 7 M31 9 33 7 M4 15H2 M32 15H34','One of five lamps on move-in day.'],
 ['Jules','#ffbc9e','M5 30Q2 4 30 5Q33 32 5 30Z M6 20 16 30 M20 6 30 16 M12 23 23 12 M12 18 17 23 M15 15 20 20 M18 12 23 17','The walk to our first kickoff.'],
 ['Ari','#ddbfff','M12 25V9L29 5V22 M12 14 29 10 M12 25C12 19 2 22 3 27S12 31 12 25 M29 22C29 16 19 19 20 24S29 28 29 22 M5 7V13 M2 10H8','One last run through the chorus.'],
 ['Casey','#ffcaac','M4 15Q4 10 11 10H25Q32 10 32 15L30 18H6Z M4 22H32Q32 29 25 29H11Q4 29 4 22Z M5 18 13 24 20 18 27 22 31 18 M12 14H13 M18 13H19 M24 15H25 M15 7 14 4 M21 7 23 4','Ten minutes at the food carts.'],
 ['Nico','#9aebdc','M13 4H23 M15 4V14L5 29Q4 32 8 32H28Q32 32 31 29L21 14V4 M10 22Q14 19 18 22T26 22 M18 16V17 M14 26V27 M22 27H23 M26 10H31 M28.5 7.5V12.5','The flask behind the strangest result.'],
 ['Alex','#abd6ff','M3 11 18 3 33 11V29H3Z M4 12 18 22 32 12 M4 28 14 19 M32 28 22 19 M14 11H22 M16 15H20','That last cover letter edit.'],
 ['Jo','#ffb6c7','M4 5H32V23H4Z M18 23V31 M11 31 18 25 25 31 M9 18 15 13 19 16 27 9 M22 9H27V14','Five minutes under the lights.'],
 ['Lee','#b5e6b2','M3 11H10L13 6H23L26 11H33V29H3Z M25 20A7 7 0 1 1 11 20A7 7 0 1 1 25 20Z M15 20Q15 17 18 17 M28 14H29','One more group shot before we go.'],
 ['You','#fff2cf','M2 13 18 6 34 13 18 20Z M9 17V25Q18 31 27 25V17 M32 14V23L30 28H34L32 23 M18 13H19','Eight semesters in one frame.']
];

function jo(game){
 const {state:s,seed}=game;
 // Each extra 30 seconds buys a different amount of impact. Four upgrades fit.
 const slides=['Opening','Desk count','Findings','Budget'],scores=[[4,5,6],[1,5,9],[2,6,7],[1,5,7]];
 const desks=32+4*(seed%4),price=3+seed%5,before=11+seed%4,gain=6+seed%3,after=before+gain;
 const questions=[
  ['How many more desks were occupied?', [gain,before,after],after+' − '+before+' = '+gain+' more occupied desks.'],
  ['What did all the lamps cost?', [desks*price,after*price,gain*price].map(n=>'$'+n),desks+' lamps × $'+price+' = $'+desks*price+'.']
 ];
 s.cuts??=[2,2,2,2];
 s.question??=0;
 function render(){
  if(s.question){
   const q=s.question-1,[prompt,choices,explain]=questions[q],answer=(seed+s.question)%3;
   game.show(`<div class="chapter"><small>JO’S SLIDE · STUDY AFTER DARK</small>
    <p>We put a $${price} lamp on each of ${desks} desks. At midnight we counted ${before} occupied desks before the change and ${after} afterward.</p></div>
    <small>${q?'✓ '+questions[0][2]:'Four minutes down. Two questions to go.'}</small>
    <h3>Q&amp;A ${s.question}/2 · ${q?'4:30–5:00':'4:00–4:30'}</h3>
    <p>${prompt}</p>${choices.map((_,i)=>`<button class="stamp" id="joReply${i}">${choices[(i+3-answer)%3]}</button>`).join('')}
    <small>Each answer uses 30 seconds. Take your time.</small>`);
   choices.forEach((_,i)=>$('joReply'+i).onclick=()=>{
    if(i!==answer)return game.finish(false,'That number doesn’t match the slide. '+explain);
    if(q)return game.finish(true,'Both answers checked out. Jo wrapped up at exactly five minutes.');
    s.question++;render()
   });
   return
  }
  const seconds=s.cuts.reduce((sum,v)=>sum+30*(v+1),0);
  const impact=s.cuts.reduce((sum,v,i)=>sum+scores[(i+seed)%4][v],0);
  const ready=seconds<=240&&impact>=24;
  game.show(`<style>
   .joEdit{display:grid;grid-template-columns:1.35fr repeat(3,1fr);gap:5px;align-items:center;font-size:13px}
   .joEdit small{text-align:center;color:#ffdc98;font-size:13px}
   .joEdit button{min-width:0;padding:0;height:42px;font-size:14px}
   .joEdit [aria-pressed=true]{background:#ffdc98;color:#0a2543}
   .joEdit [aria-pressed=true]:before{content:'✓';margin-right:-6px}
   .joEdit + .chapter{padding:8px 12px}
   .joMeter{display:flex;justify-content:space-between;font-size:14px;gap:4px;flex-wrap:wrap}
   .joMeter b{color:#a5edda}
  </style>
  <p>Pick one length per slide. Fit 24 impact points into 4 minutes to save the last minute for questions.</p>
  <div class="joEdit"><b>Impact</b><small>30s</small><small>60s</small><small>90s</small>
  ${slides.map((name,i)=>`<strong>${name}</strong>`+scores[(i+seed)%4].map((points,j)=>`<button id="joCut${i}${j}" aria-pressed="${s.cuts[i]===j}" aria-label="${name}, ${30*(j+1)} seconds, ${points} points">${points}</button>`).join('')).join('')}</div>
  <div class="chapter" role="status"><div class="joMeter"><b style="color:${seconds>240?'#ffb5a4':'#a5edda'}">${Math.floor(seconds/60)}:${seconds%60?'30':'00'} / 4:00</b><b style="color:${impact<24?'#ffb5a4':'#a5edda'}">${impact} / 24 impact</b></div>
  <p>${ready?'Ready for two questions.':seconds>240?'Trim '+(seconds-240)+' seconds. Cut where you lose the fewest points.':'Find '+(24-impact)+' more impact. Which slide gains most from 30 seconds?'}</p></div>
  <button id="joStart" class="wide ${ready?'primary':''}" ${ready?'':'disabled'}>Give the talk</button>`);
  slides.forEach((_,i)=>scores[0].forEach((_,j)=>$('joCut'+i+j).onclick=()=>{s.cuts[i]=j;render()}));
  $('joStart').onclick=()=>{if(ready){s.question=1;render()}}
 }
 render()
}

function lee(game){
 const {state:s,seed}=game;
 const target=Array.from({length:8},(_,i)=>(i*(1+2*(Math.floor(seed/8)%4))+seed)%8);
 target.splice(4,0,8);
 const [a,b,c,d,,f,g,h,k]=target.map(id=>semesterPhotos[id][0]);
 // A nine-cycle always needs eight swaps, leaving two spare.
 const cycle=[0,7,2,5,1,6,4,8,3];
 s.tiles??=cycle.map((_,i)=>target[cycle[(cycle.indexOf(i)+1)%9]]);
 s.swaps??=0;s.pick??=-1;s.cover??=4;
 function render(){
  const [coverName,,,caption]=semesterPhotos[s.tiles[s.cover]];
  game.show(`<style>
   .leeAlbum.termGrid{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}
   .leeAlbum button{display:flex;flex-direction:column;gap:2px;background:var(--paper);color:#0c2b46;border-radius:7px;box-shadow:inset 0 0 0 3px #fff6}
   .grades .leeAlbum button{padding:5px 0;font-size:13px}
   .leeAlbum svg{width:33px;height:33px}
   .leeAlbum button:hover{filter:brightness(1.08)}
   .leeAlbum [aria-pressed=true]{box-shadow:inset 0 0 0 3px #152b44;outline:2px solid #ffce6e}
   .leeAlbum [aria-pressed=true] b:before{content:'✓ '}
   .chapter.leeNotes{padding:9px 12px}
   .leeNotes ol{font-size:14px;line-height:1.38;margin:5px 0 0;padding-left:18px}
  </style>
  ${s.printed?`<div class="chapter leeNotes"><small>CHOOSE A COVER · ${coverName}</small><p>${caption}</p></div>`:
  `<div class="chapter leeNotes"><small>LEE’S LAYOUT NOTES</small><ol>
    <li>${a}, ${d}, ${g} fill one column, top to bottom.</li>
    <li>You’re in the center. ${b} is just above you.</li>
    <li>${f} is one spot below ${c}.</li>
    <li>${k} is to the right of ${g} in the same row.</li>
    <li>${h} isn’t in a corner.</li>
   </ol></div>`}
   <div role="status" style="font-size:14px">${s.printed?'Tap any photo to put it on the cover.':(10-s.swaps)+' swaps left · '+(s.swaps===10?'Time to print.':s.pick<0?'Tap two photos to swap.':'Swap '+semesterPhotos[s.tiles[s.pick]][0]+' with…')}</div>
   <div class="termGrid leeAlbum">${s.tiles.map((id,i)=>{
    const [name,tint,path]=semesterPhotos[id];
    return `<button id="leeTile${i}" aria-pressed="${i===(s.printed?s.cover:s.pick)}" style="--paper:${tint}" ${!s.printed&&s.swaps===10?'disabled':''}><svg aria-hidden="true" viewBox="0 0 36 36"><path d="${path}"/></svg><b>${name}</b></button>`
   }).join('')}</div>
   ${s.printed?'<button class="wide primary" id="leeShare">Share the album</button>':'<button class="wide primary" id="leePrint">Print final layout</button>'}`);
  s.tiles.forEach((_,i)=>$('leeTile'+i).onclick=()=>{
   if(s.printed)s.cover=i;
   else if(s.swaps>=10)return;
   else if(s.pick<0)s.pick=i;
   else{
    if(s.pick!==i){
     [s.tiles[i],s.tiles[s.pick]]=[s.tiles[s.pick],s.tiles[i]];
     s.swaps++
    }
    s.pick=-1
   }
   render()
  });
  if(s.printed)$('leeShare').onclick=()=>game.finish(true,'Lee sent everyone a copy. '+caption+' That’s the cover.');
  else $('leePrint').onclick=()=>{
   if(!s.tiles.every((id,i)=>id===target[i]))return game.finish(false,'The layout didn’t match Lee’s notes. Start with the center and the photo just above it.');
   s.printed=true;s.pick=-1;render()
  }
 }
 render()
}

const seniorProjects=[jo,lee];

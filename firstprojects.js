// Keep only the moves in the semester save. Each board is rebuilt from its seed.
const firstProjects=[
 function sam(game){
  const s=game.state, lamps=[[3,6,12,13,14],[5,9,12,13,14],[0,2,3,10,14],[1,3,9,12,13]][game.seed%4];
  const names=['Sofa','Bed','Desk','Chair'], colors=['#92dfc2','#9bc9ff','#e6b2fa','#ffcf91'];
  const lamp='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 3h10l3 10H4z" fill="#ffce78"/><path d="M12 13v8m-5 0h10m-1-8v3"/></svg>';
  s.moves??=[];s.undos??=2;s.vertical??=false;
  function draw(note=''){
   const k=s.moves.length, turn=k===1||k===2;
   if(k===4)return game.finish(true,'The chair fits! Sam can finally sit down and read by the light of five lamps.');
   const board=Array(16).fill(-1);
   lamps.forEach(i=>board[i]=4);
   s.moves.forEach((cells,j)=>cells.forEach(i=>board[i]=j));
   function fit(i,vertical){
    const [w,h]=k===0?[2,2]:k===3?[1,1]:vertical?[1,3]:[3,1];
    if(i%4+w>4||Math.floor(i/4)+h>4)return null;
    const cells=Array.from({length:w*h},(_,j)=>i+j%w+4*Math.floor(j/w));
    return cells.every(c=>board[c]===-1)?cells:null
   }
   const spots=board.map((_,i)=>fit(i,s.vertical));
   const rotateNeeded=!spots.some(Boolean)&&turn&&board.some((_,i)=>fit(i,!s.vertical));
   const stuck=!spots.some(Boolean)&&!rotateNeeded;
   if(stuck&&!s.undos)return game.finish(false,'The '+names[k].toLowerCase()+' won’t fit. Leave a straight run of three tiles for both the bed and the desk.');
   const tip=stuck?'No room left for this piece. Undo a move.':rotateNeeded?'Try rotating this piece to make it fit.':
    note||['Tap the top left corner of a free 2 × 2 square.',s.vertical?'Tap the top of three free tiles.':'Tap the left end of three free tiles.',s.vertical?'Tap the top of three free tiles.':'Tap the left end of three free tiles.','Tap the last free tile.'][k];
   const preview=spots.map((cells,i)=>cells?cells.map(c=>'#samRoom:has(#samCell'+i+':is(:hover,:focus-visible)) #samCell'+c).join(',')+'{background:'+colors[k]+'55;border-color:'+colors[k]+'}':'').join('');
   game.show(`<style>
    #samRoom{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-width:218px;margin:10px auto;background:#061a30;padding:6px;border:1px solid #b38758;border-radius:12px}
    #samRoom button{width:100%;height:auto;aspect-ratio:1;min-width:0;padding:0;font-size:12px;border-radius:6px;background:#234368;color:#c4d6e6}
    #samRoom button:disabled{cursor:default;opacity:1;transform:none;color:#102641}
    #samRoom button.lamp{background:radial-gradient(#946433,#3b2d27);color:#ffda8c}
    #samTools button:disabled{opacity:.5;cursor:default}
    ${preview}
   </style>
   <div class="chapter"><small>Move in · ${k+1} of 4</small>
    <p style="display:grid;grid-template-columns:repeat(4,1fr);text-align:center;font-size:13px">${names.map((name,i)=>'<b style="color:'+(i===k?colors[i]:'#b5c5d7')+'">'+name+'<br>'+(i<k?'✓':(i===k&&turn&&s.vertical?'1 × 3':['2 × 2','3 × 1','3 × 1','1 × 1'][i]))+'</b>').join('')}</p>
    <div role="status" style="font-size:14px">${tip}</div>
   </div>
   <div id="samRoom" aria-label="Dorm floor plan">${board.map((j,i)=>`<button id="samCell${i}" aria-label="Row ${1+Math.floor(i/4)}, column ${1+i%4}, ${j===4?'lamp':names[j]||'empty'}"
    ${j===4?'disabled class="lamp"':j>=0?'disabled style="background:'+colors[j]+'"':''}>${j===4?lamp:names[j]||'·'}</button>`).join('')}</div>
   <div class="termGrid" id="samTools">
    <button id="samRotate" ${turn&&!stuck?'':'disabled'}>↻ Rotate ${turn?(s.vertical?'↓':'→'):''}</button>
    <button id="samUndo" ${k&&s.undos?'':'disabled'}>Undo · ${s.undos} left</button>
   </div>`);
   board.forEach((j,i)=>{
    if(j!==-1)return;
    $('samCell'+i).onclick=()=>{
     if(!spots[i])return draw('That overlaps a lamp, furniture or wall. Try another tile.');
     s.moves.push(spots[i]);s.vertical=false;draw()
    }
   });
   if(turn&&!stuck)$('samRotate').onclick=()=>{s.vertical=!s.vertical;draw()};
   if(k&&s.undos)$('samUndo').onclick=()=>{
    const cells=s.moves.pop();s.undos--;s.vertical=cells.length===3&&cells[1]-cells[0]===4;draw()
   }
  }
  draw()
 },

 function jules(game){
  const s=game.state, plays=['Deep pass','Sweep','Quick pass','Run inside'];
  const order=[[0,1,2,3],[2,0,1,3],[3,0,1,2],[0,2,3,1]][game.seed%4];
  const gains=[[4,5,0,0],[2,0,1,1],[1,2,2,2],[2,0,1,2]];
  s.calls??=[];s.timeout??=true;
  function draw(){
   const down=s.calls.length, yards=s.calls.reduce((sum,p,d)=>sum+gains[p][order[d]],0);
   if(yards>=10)return game.finish(true,yards+' yards! Jules spots the first down and gets to explain it to the people in the next row.');
   if(down===4)return game.finish(false,yards+' yards in four downs. Save the deep pass for the five-yard opening.');
   const last=s.calls[down-1], labels=['1st','2nd','3rd','4th'];
   const title=down?plays[last]+' gained '+gains[last][order[down-1]]+' yd.':'Each play works once. Plan all four downs.';
   game.show(`<style>
    #julesField{position:relative;height:46px;border-block:2px solid #d0eee0;margin:10px 9px;background:repeating-linear-gradient(90deg,#ffffff65 0 1px,transparent 1px 10%),repeating-linear-gradient(90deg,#20634d 0 10%,#1b5748 10% 20%);border-right:3px solid #ffdb76}
    #julesField i{display:block;position:absolute;top:50%;width:23px;height:15px;transform:translate(-50%,-50%) rotate(-32deg);background:#9c4c2d;border:2px solid #f7d7a3;border-radius:65% 25%;box-shadow:1px 2px 3px #092c31}
    #julesField i:after{content:"";position:absolute;top:4px;left:4px;width:11px;height:3px;background:repeating-linear-gradient(90deg,white 0 1px,transparent 1px 3px)}
    #julesBook .stamp,#julesBook .downs{display:grid;grid-template-columns:minmax(0,1fr) repeat(4,minmax(28px,12%));align-items:center;text-align:center;padding:5px 7px;gap:3px;font-size:13px;min-height:42px;margin:5px 0}
    #julesBook .downs{min-height:0;color:#bcd4e9;padding-block:0}
    #julesBook b{text-align:left}
    #julesBook em{font-style:normal;line-height:30px;border-radius:5px;font-variant-numeric:tabular-nums}
    #julesBook .now{background:#ffda8d;color:#102944;font-weight:bold}
    #julesBook button:disabled,#julesTimeout:disabled{opacity:.47;cursor:default}
   </style>
   <div class="chapter"><small>${labels[down]} down · ${yards} / 10 yards</small>
    <div id="julesField" aria-hidden="true"><i style="left:${yards*10}%"></i></div>
    <p role="status">${title} Gain ${10-yards} more ${yards===9?'yard':'yards'}.</p>
   </div>
   <div id="julesBook">
    <div class="downs"><b>Yards by play</b>${labels.map((v,d)=>'<em class="'+(down===d?'now':'')+'">'+v+'</em>').join('')}</div>
    ${plays.map((play,p)=>`<button class="stamp" id="julesPlay${p}" ${s.calls.includes(p)?'disabled':''}>
     <b>${s.calls.includes(p)?'✓ ':''}${play}</b>
     ${order.map((def,d)=>'<em class="'+(down===d?'now':'')+'">'+(d<down&&s.calls[d]!==p?'–':'+'+gains[p][def])+'</em>').join('')}
    </button>`).join('')}
   </div>
   <button id="julesTimeout" class="wide" ${down&&s.timeout?'':'disabled'}>${s.timeout?'Timeout · Undo one play':'Timeout used'}</button>`);
   plays.forEach((_,p)=>{
    if(!s.calls.includes(p))$('julesPlay'+p).onclick=()=>{s.calls.push(p);draw()}
   });
   if(down&&s.timeout)$('julesTimeout').onclick=()=>{s.calls.pop();s.timeout=false;draw()}
  }
  draw()
 },

 function ari(game){
  const s=game.state, seed=game.seed;
  const shapes=['●','▲','◆','★'], colors=['#ffba9f','#92e1c6','#a9cfff','#ffdc82'], names=['Circle','Triangle','Diamond','Star'];
  s.round??=0;s.step??=0;s.misses??=0;s.replay??=true;s.phase??='ready';
  function draw(){
   if(s.misses>=2)return game.finish(false,'Two missed cues. Ari takes a breather. Try grouping the shapes into pairs next time.');
   if(s.round===3)return game.finish(true,'All three runs nailed. At auditions, Ari catches your eye and steps into the spotlight.');
   const r=s.round, seq=[[0,2,1],[3,1,0,1],[2,0,3,2,1,3]][r].map(n=>(n*(seed%2?3:1)+seed+Math.floor(seed/4)*r)%4);
   const ready=s.phase==='ready', watch=s.phase==='watch', playing=s.phase==='play';
   const tip=ready?(r?'Run complete! ':'')+'Memorize the cues, then repeat them in order.':watch?'Read left to right. Hide the cues when ready.':
    (s.missed?'Missed one. Try that spot again.':'Cue '+(s.step+1)+' of '+seq.length+' · Tap the next shape.');
   const symbol=p=>'<b style="color:'+colors[p]+'" aria-label="'+names[p]+'">'+shapes[p]+'</b>';
   game.show(`<style>
    #ariStage{display:flex;justify-content:center;gap:5px;padding:19px 8px;background:radial-gradient(ellipse at 50% 0,#525670,transparent 83%),linear-gradient(100deg,#702536,#180f21 15% 85%,#702536);border-block:2px solid #b58b60;border-radius:8px;margin-bottom:10px}
    #ariStage i{display:grid;place-items:center;width:min(14%,42px);height:40px;background:#0c1327b8;color:#a1b0c8;font:16px system-ui;border-radius:6px}
    #ariStage i.next{outline:2px solid #ffdd92}
    #ariStage b,#ariPads b{font:24px/1 system-ui}
    #ariPads button{padding:6px 3px;min-height:54px;background:#153654}
    #ariPads button:enabled:hover{background:#254c70}
    #ariPads button:disabled{opacity:.54;cursor:default}
    #ariAction button{white-space:normal;font-size:14px;margin-top:10px}
    #ariAction button:disabled{opacity:.6;cursor:default}
   </style>
   <div class="chapter"><small>Run ${r+1} of 3 · ${2-s.misses} ${s.misses?'life':'lives'} left</small>
    <p role="status">${tip}</p>
   </div>
   <div id="ariStage">${seq.map((p,i)=>'<i class="'+(playing&&i===s.step?'next':'')+'">'+(watch||i<s.step?symbol(p):i+1)+'</i>').join('')}</div>
   <div class="termGrid" id="ariPads">${names.map((name,p)=>`<button id="ariPad${p}" ${playing?'':'disabled'}>${symbol(p)}${name}</button>`).join('')}</div>
   <div id="ariAction">${watch?'<button class="wide primary" id="ariGo">Hide cues &amp; start</button>':
    '<button class="wide '+(ready?'primary':'')+'" id="ariWatch" '+(ready||s.replay?'':'disabled')+'>'+(ready?'Watch cues':s.replay?'Replay · 1 left':'Replay used')+'</button>'}</div>`);
   if(watch)$('ariGo').onclick=()=>{s.phase='play';draw()};
   else if(ready||s.replay)$('ariWatch').onclick=()=>{
    if(playing)s.replay=false;
    s.missed=false;s.phase='watch';draw()
   };
   if(playing)names.forEach((_,p)=>$('ariPad'+p).onclick=()=>{
    s.missed=p!==seq[s.step];
    if(s.missed)s.misses++;
    else if(++s.step===seq.length){s.round++;s.step=0;s.phase='ready'}
    draw()
   })
  }
  draw()
 }
];

// The semester panel normally scrolls to its title on open. Keep the player's
// place across moves inside one puzzle, especially on a phone held sideways.
function middleScene(game,html,focus){
 const panel=$('content')?.parentElement;
 const top=focus&&panel?.scrollTop;
 game.show(html);
 if(top)panel.scrollTop=top;
 if(focus)$(focus)?.focus?.({preventScroll:true})
}

function casey(game){
 const {seed,state:s}=game;
 function tile(i){
  const row=Math.floor(i/5),col=i%5;
  return (seed&2?4-row:row)*5+(seed&4?4-col:col)
 }
 const [start,meet,cart,walls,crowds]=seed%2?
  [6,14,22,[2,5,11,13,16,17,21],[1,7,12,24]]:
  [0,12,24,[2,6,8,15,16,18,20],[1,7,13,21]];
 const friend=tile(meet),goal=tile(cart),closed=walls.map(tile),busy=crowds.map(tile);
 s.pos??=tile(start);s.left??=10;s.met??=false;
 const cells=Array.from({length:25},(_,i)=>i);
 function canStep(i){
  return i>=0&&i<25&&!closed.includes(i)&&
   Math.abs(i%5-s.pos%5)+Math.abs(Math.floor(i/5)-Math.floor(s.pos/5))===1
 }
 function walk(i){
  if(!canStep(i))return;
  s.left-=busy.includes(i)?3:1;s.pos=i;
  if(i===friend)s.met=true;
  if(i===goal&&s.met&&s.left>=0)return game.finish(true,'You made it in '+(10-s.left)+' minutes. Over dumplings, Casey finally spots the missing step in the proof.');
  if(s.left<=0)return game.finish(false,s.met?'The break ended before you reached lunch. Each crowd costs three minutes.':'Casey waited through the whole break. Pick up Casey before heading for the carts.');
  draw(true)
 }
 function draw(moved){
  const status=!s.met?(s.pos===goal?'Go back for Casey!':'Meet Casey first'):'Together · Head to Cart';
  middleScene(game,`<style>
  #cartWalk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:10px auto;max-width:340px}
  #cartWalk button{padding:0;font-size:13px;border-radius:8px;height:clamp(42px,7vh,54px);font-weight:bold;background:#214764}
  #cartWalk button:disabled{cursor:default;transform:none;border-color:transparent}
  #cartWalk button:enabled{border:2px solid #ffdf9d}
  #cartWalk button:enabled:hover{filter:brightness(1.25)}
  #cartWalk .wall{background:repeating-linear-gradient(135deg,#101f32 0 6px,#192f47 6px 10px);color:#97acc3}
  #cartWalk .crowd{background:#603747;color:#ffd4ce}
  #cartWalk .stop{background:#195853;color:#bfffee}
  #cartWalk .you{background:#ffda8d;color:#0b2540}
  </style>
  <p>Pick up Casey and reach the food cart in 10 minutes. Tap a neighboring square or use the arrow keys.</p>
  <div role="status" class="row"><b style="color:#ffda8d">${s.left} min</b>${status}</div>
  <div id="cartWalk" tabindex="0" role="group" aria-label="Food cart route">${cells.map(i=>{
   const [kind,label]=i===s.pos?['you',s.met?'Us':'You']:i===friend&&!s.met?['stop','Casey']:i===goal?['stop','Cart']:
    closed.includes(i)?['wall','×']:busy.includes(i)?['crowd','3']:['','1'];
   return `<button id="walk${i}" class="${kind}" aria-label="Row ${1+Math.floor(i/5)}, column ${i%5+1}, ${kind==='wall'?'closed':kind==='crowd'?'crowd, 3 minutes':kind===''?'1 minute':label}" ${canStep(i)?'':'disabled'}>${label}</button>`
  }).join('')}</div>
  <small>1 min per step · 3 in a crowd · × closed</small>`,moved?'cartWalk':null);
  cells.forEach(i=>$('walk'+i).onclick=()=>walk(i));
  const board=$('cartWalk');
  board.onkeydown=e=>{
   const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key||e.code];
   if(!step)return;
   e.preventDefault();e.stopPropagation?.();
   if(!e.repeat)walk(s.pos+step)
  };
  if(!moved)board.focus?.({preventScroll:true})
 }
 draw()
}

function nico(game){
 const {seed,state:s}=game;
 const [high,low]=[[0,2],[1,3],[0,3],[1,2],[2,3],[0,1]][seed%6];
 const rows=['A','B','C','D'].map((name,i)=>{
  const off=2+(seed+3*i)%9,on=18+(seed*3+i*7)%17,net=on-off;
  return {name,on,off,net,copy:net+(i===high?2:i===low?-1:0)}
 });
 s.flags??=[];s.copy??=rows.map(r=>r.copy);
 function draw(focus){
  const editing=s.editing,ready=s.flags.length===2;
  middleScene(game,`<style>
  .lightLog{display:grid;grid-template-columns:repeat(4,1fr) minmax(62px,1.3fr);gap:4px;align-items:center;text-align:center;border-bottom:1px solid #ffffff25;padding:5px 0;font:15px ui-monospace,monospace}
  .lightLog button,.lightFix button{font:600 14px system-ui;padding:0 6px;height:40px;border-radius:8px}
  .lightLog button[aria-pressed=true]{background:#ffda8d;color:#0b2540}
  .lightLog button:disabled,.lightSend:disabled{opacity:.5;cursor:default}
  .lightLog b,.lightFix b{color:#ffda8d}
  .lightFix{display:grid;grid-template-columns:1fr 44px 40px 44px;gap:4px;align-items:center;text-align:center;margin:7px 0}
  </style>
  <p>Net light = lamp on − lamp off. ${editing?'Correct the two flagged values in the report. The lab notes stay intact.':'Two net readings were copied wrong. Flag both rows in the report.'}</p>
  <div class="lightLog" style="font:600 13px system-ui;color:#c9dcf1"><span>Test</span><span>On</span><span>Off</span><span>Net</span><span>${editing?'Report':s.flags.length+' / 2'}</span></div>
  ${rows.map(({name,on,off},i)=>{
   const marked=s.flags.includes(i);
   return `<div class="lightLog"><span>${name}</span><span>${on}</span><span>${off}</span><b>${s.copy[i]}</b>
   ${editing?`<span>${marked?'Edit':'—'}</span>`:`<button id="flag${i}" aria-label="Flag test ${name}" aria-pressed="${marked}" ${!marked&&ready?'disabled':''}>${marked?'✓ Flag':'Flag'}</button>`}</div>`
  }).join('')}
  ${editing?s.flags.map(i=>`<div class="lightFix">Net ${rows[i].name}<button id="less${i}" aria-label="Decrease ${rows[i].name}">−</button><b aria-live="polite">${s.copy[i]}</b><button id="more${i}" aria-label="Increase ${rows[i].name}">+</button></div>`).join('')+
   '<div class="termGrid"><button id="resetLog">Reset flags</button><button class="primary" id="fileLog">File report</button></div>':
   `<button class="wide primary lightSend" id="editLog" ${ready?'':'disabled'}>Edit flagged readings</button>`}`,focus);
  if(!editing){
   rows.forEach((r,i)=>$('flag'+i).onclick=()=>{
    if(s.flags.includes(i))s.flags=s.flags.filter(j=>j!==i);
    else if(s.flags.length<2)s.flags.push(i);
    draw('flag'+i)
   });
   $('editLog').onclick=()=>{if(ready){s.editing=true;draw('less'+s.flags[0])}};
   return
  }
  for(const i of s.flags)for(const [id,d] of [['less',-1],['more',1]]){
   $(id+i).onclick=()=>{s.copy[i]=Math.max(0,Math.min(99,s.copy[i]+d));draw(id+i)}
  }
  $('resetLog').onclick=()=>{s.editing=false;s.flags=[];s.copy=rows.map(r=>r.copy);draw('flag0')};
  $('fileLog').onclick=()=>{
   const miss=rows.find((r,i)=>r.net!==s.copy[i]);
   game.finish(!miss,miss?'Test '+miss.name+' still disagrees with the notes. Subtract '+miss.off+' from '+miss.on+' to get '+miss.net+'.':'All four readings check out. Nico circles both copying errors and tucks the original notes into the lab book.')
  }
 }
 draw()
}

function alex(game){
 const {seed,state:s}=game;
 const job=seed%2,day=(seed>>1)%2,cap=job?17:15;
 const details=[job?'Newsletter':'Podcast',job?'Fact-checking':'Sound mixing',job?'Six issues':'Six episodes',day?'Weekends':'Weekdays'];
 const lines=[
  ['I’d love to join the podcast team.','I want podcast work.'],
  ['I’d love to join the newsletter team.','I want newsletter work.'],
  ['I mix field recordings.','I handle audio.'],
  ['I fact-check local news stories.','I cover news.'],
  ['I produced six episodes.','I produced episodes.'],
  ['I published six weekly issues.','I published issues.'],
  ['I can work every weekday this summer.','I’m free weekdays.'],
  ['I can work every weekend this summer.','I’m free weekends.']
 ];
 s.edits??=lines.map(()=>0);
 function draw(focus){
  const chosen=lines.map((line,i)=>line[s.edits[i]]||'').filter(Boolean);
  const count=chosen.join(' ').split(' ').filter(Boolean).length;
  const missing=details.filter((_,i)=>s.edits[[job,job+2,job+4,6+day][i]]>(i===0||i===3?1:0));
  const summary=`<div class="chapter"><small>SUMMER APPLICATION · <b role="status" style="color:${count>cap?'#ffb8a5':'#9aebd0'}">${count} / ${cap} words</b></small><p>Keep all four details · ${details.join(' · ')}</p></div>`;
  if(s.preview){
   middleScene(game,summary+`<p style="background:#fff5da;color:#182f48;border-radius:8px;font:18px/1.5 Georgia;padding:14px">${chosen.join(' ')||'Empty draft'}</p>
   <p>${count>cap?'Trim '+(count-cap)+' more words before sending.':'Within the limit. Check that all four details survived.'}</p>
   <div class="termGrid"><button id="reviseDraft">Keep editing</button><button class="primary" id="submitDraft" ${!count||count>cap?'disabled style="opacity:.5"':''}>Send to Alex</button></div>`,focus);
   $('reviseDraft').onclick=()=>{s.preview=false;draw()};
   $('submitDraft').onclick=()=>{
    if(!count||count>cap)return;
    game.finish(!missing.length,missing.length?'Alex spots missing details in the edit. Restore '+missing.join(' and ')+'.':'“That still sounds like me!” Alex sends the '+count+'-word pitch and offers to read yours next.')
   };
   return
  }
  middleScene(game,`<style>
   #draftLines .stamp{display:grid;align-items:center;grid-template-columns:44px 1fr;gap:5px;font-size:14px;line-height:1.25;min-height:40px;padding:6px 9px;margin:4px 0;border-radius:8px}
   #draftLines b{font-size:12px}
   #draftLines del{color:#a4b7cb}
   </style>`+summary+`<small>Tap each line to cycle through full, short and cut.</small>
   <div id="draftLines">${lines.map(([full,short],i)=>`<button class="stamp" id="line${i}"><b>${['Full','Short','Cut'][s.edits[i]]}</b>${[full,short,'<del>'+full+'</del>'][s.edits[i]]}</button>`).join('')}</div>
   <button id="readDraft" class="wide primary">Read draft · ${count} / ${cap} words</button>`,focus);
  lines.forEach((line,i)=>$('line'+i).onclick=()=>{s.edits[i]=(s.edits[i]+1)%3;draw('line'+i)});
  $('readDraft').onclick=()=>{s.preview=true;draw()}
 }
 draw()
}

const middleProjects=[casey,nico,alex];

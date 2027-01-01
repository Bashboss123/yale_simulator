const icons={flag:'M5 22V3M5 4C9 0 14 8 21 3V14C14 19 9 11 5 15',controller:'M7 6H17Q20 6 21 11L22 17Q22 21 19 19L16 16H8L5 19Q2 21 2 17L3 11Q4 6 7 6ZM6 11H10M8 9V13M15 12H15.5M18 10H18.5',back:'M20 12H4M11 5L4 12L11 19',trophy:'M6 3H18V9A6 6 0 0 1 6 9ZM6 5H2Q2 11 6 11M18 5H22Q22 11 18 11M12 15V21M7 21H17',ball:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M3 8q12 0 13 13M8 3q0 12 13 13M5 19 19 5',pin:'M20 10C20 16 12 22 12 22S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',play:'M5 3L21 12 5 21Z',person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0Z',map:'M2 5L9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1V3M12 21V23M1 12H3M21 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2M12 17h.01',walk:'M15 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 12l2-3 5-1 3 4 4 1M12 8l-2 7-4 7M10 15l5 2 1 5',bike:'M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0M23 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 16l4-8h7l-5 8H5M11 16L8 6H6M19 16L15 4h4',fly:'M21 3L14 22 10 14 2 10ZM10 14L21 3',x:'M6 6L18 18M6 18L18 6',layers:'M2 7L12 2 22 7 12 12ZM2 12L12 17 22 12M2 17L12 22 22 17'};
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[el.dataset.icon]+'"/></svg>');
let modes=[...$('mode').children],tipTimer,toastTimer;
function toast(s,n=2600){$('toast').textContent=touchOnly?tapText(s):s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,n)}
function syncTravelBar(){
 const hidden=!!travelLock();
 if($('mode').hidden!==hidden)$('mode').hidden=hidden
}
function refresh(){
 syncTravelBar();
 modes.forEach((b,i)=>{b.classList.toggle('active',mode==i);b.setAttribute('aria-pressed',mode==i)});
 const onFoot=mode===0&&!driving;
 $('climb').hidden=mode===1&&!driving||onFoot&&(inMatch()||runningNave()||!!circuit||!!duel);
 const [rise,lower]=$('climb').children;
 rise.textContent=driving?.motor?'Wheelie':driving?'Brake':onFoot?'Jump':'Rise';lower.hidden=!!driving||onFoot;
 $('level').textContent=mode==2?'HEIGHT':'ELEV.';
 $('tips').textContent=['WASD to move   ·   Drag to look   ·   Shift to run   ·   Space to jump, twice to flip   ·   F to interact near a door or vehicle   ·   V for first person','W/S to pedal   ·   A/D to steer   ·   Space to brake   ·   Shift to sprint','1 to land on a roof or the ground   ·   WASD to fly   ·   E to rise   ·   Q to descend   ·   Shift to boost',driving?.motor?'W accelerate   ·   S brake   ·   A/D steer   ·   Hold Space for a wheelie   ·   F dismount':'W/S drive or reverse   ·   A/D steer   ·   Space + turn to drift   ·   F exit'][mode];
 if(inMatch())$('tips').textContent='Attack '+(bbSide()>0?'gold':'blue')+' · Drag to aim · F to kick · Tap the score to pause';
 else if(mode===0)$('tips').textContent+=(strangersTalk?'   ·   C to talk':'')+'   ·   T for Yale Shuttle';
 $('tips').hidden=false;clearTimeout(tipTimer);tipTimer=setTimeout(()=>$('tips').hidden=true,7200)
}
function closePanel(){
 if(circuit?.over)return venueLeave();
 if(menu==='runCard'&&runningNave()&&sprintRun.done)return venueLeave();
 if(menu==='match'&&inMatch()&&ballResult())return venueLeave();
 if(menu==='duo'&&(!started||duo&&!duo.live&&sessionKind!=='multi'))leaveDuo();
 menu=started?'':'home';$('intro').hidden=started;$('hud').hidden=!started;$('dialog').hidden=true;keys={};joystick=[0,0]
}
function play(){started=true;musicStart();ambientStart();questBadge();closePanel();refresh();view.focus()}
function dataInfo(){
 panel('data','World data',`<div id="layers" style="color:#ffdc95;line-height:1.55"></div>
 <p>Landmark coordinates come from the <a target="_blank" rel="noopener" href="${campusBase}">Yale 30-Day Map Challenge</a>. ${campusActive?'Use the campus map to search '+campusPlaces.length+' places. The surrounding blocks outside the mapped area are illustrative.':'The built-in map uses 21 mapped locations with approximate streets and buildings. Load the full map for building footprints, paths, crossings, trees and searchable places.'}</p>
 ${flatCampus?'<p>The ground follows Connecticut’s 2023 elevation survey, sampled more closely on central campus and Science Hill, with leveled library floors. The original uploaded grid is flat here.</p><button id="slopes">'+(rawRelief?'Use surveyed slopes':'Use uploaded grid only')+'</button>':''}
 <details style="margin-top:16px"><summary>Update or import map data</summary>
 <button style="margin-top:10px" id="campusLoad">${campusActive?'Refresh campus map':'Load campus map'}</button>
 <button id="pickCampus">Import JSON</button>
 <input type="file" hidden multiple id="campusInput" accept=".json,application/json">
 </details>
 <p id="campusStatus" role="status"></p>
 <details><summary>Data sources and manual import</summary>
 <p>Select <a target="_blank" rel="noopener" href="${campusBase}yale.json">yale.json</a> with optional <a target="_blank" rel="noopener" href="${campusBase}terrain.json">terrain.json</a> and <a target="_blank" rel="noopener" href="${campusBase}roof-colours.json">roof-colours.json</a>. Files stay on this device. The simulator estimates tree heights and models building exteriors and roof shapes.</p>
 <p>Campus trees from <a target="_blank" rel="noopener" href="https://facilities.yale.edu/">Yale Facilities</a> (2019–20). Street trees from <a target="_blank" rel="noopener" href="https://uri.yale.edu/maps/street-tree-inventory-map">URI and the City of New Haven</a>. Additional detail can load aerial imagery and any missing layers. The initial plan follows <a target="_blank" rel="noopener" href="https://bulletin.yale.edu/sites/default/files/institute-of-sacred-music-2025-2026.pdf#page=85">Yale’s campus map</a>.</p>
 <p>New Haven weather from <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> refreshes every 15 minutes. The clock shows New Haven local time. Sunlight and shadows follow the season and time of day.</p>
 <p>Online layers include <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> / OpenMapTiles © <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL), and <a target="_blank" rel="noopener" href="https://maps.cteco.uconn.edu/map-services/">CT ECO</a> 2023 aerial imagery and LiDAR-derived bare-earth elevation from the Connecticut GIS Office. Aerial photos can be offset from estimated blocks until the map loads. No Street View photos are included.</p>
 <p>Buildings use modeled materials. Exterior references include <a href="https://visitorcenter.yale.edu/tours/architecture-of-yale" target="_blank" rel="noopener">Yale Visitor Center</a> and <a href="https://commons.wikimedia.org/wiki/File:HarknessTower.JPG" target="_blank" rel="noopener">Harkness Tower</a>. Independent project, unaffiliated with Yale.</p></details>
 <footer><button id="airBtn" ${Object.keys(imagery).length?"":"hidden"}>${air?'Hide aerial':'Show aerial'}</button><button id="retry">Load online detail</button><button id="done" class="primary">Done</button></footer>`);
 if(flatCampus){
  $('slopes').disabled=busy;
  $('slopes').onclick=()=>{rawRelief=!rawRelief;setTerrainStatus();rebuildCampus();dataInfo()};
 }
 $('campusLoad').onclick=()=>importCampus();
 $('pickCampus').onclick=()=>$('campusInput').click();
 $('campusInput').onchange=e=>importCampus([...e.target.files]);
 $('campusLoad').disabled=$('pickCampus').disabled=busy;
 $('campusStatus').textContent=campusMessage;
 showStatus();if(busy){$('retry').disabled=true;$('retry').textContent='Loading…'}$('airBtn').onclick=()=>{air=1-air;updateLand();dataInfo()};$('retry').onclick=()=>{if(!busy)loadWorld();$('retry').textContent='Loading…';$('retry').disabled=true};$('done').onclick=closePanel
}
function panel(type,title,html){
 menu=type;keys={};joystick=[0,0];$('intro').hidden=$('hud').hidden=true;$('dialog').className=type;$('title').textContent=title;$('content').innerHTML=html;$('dialog').hidden=false;const body=$('content').parentElement;if(body)body.scrollTop=0;
}
function help(){
 if(runningNave())return runPanel();
 if(inMatch())return matchPanel();
 if(shuttleRiding())return transitPanel();
 panel('controls','Controls',`<footer><button id="qualityBtn">Graphics</button><button id="studentGrades">Classes · G</button><button id="ambientBtn">Ambient · ${ambientOn?'On':'Off'} · N</button></footer>
 <p>Press T or open Shuttles on the map to track a stop. Use F on foot to board when the bus arrives.</p>
 <p>Search the map for WLH, SSS, SCL or SPL. Press F at a classroom entrance or by a seat. Press X to leave. <a href="/classrooms.html" target="_blank" rel="noopener">View the classroom photo and plan guide</a></p>
 <p>At a residential college gate, press U to visit a suite. In Steep, Davenport or the side servery in Commons, press F at the counter and again at a table. Complete the challenge to play as Dan with P.</p>
 <p>Search the map for “games” to find Bladderball, Naked Run and Campus Circuit. Press Enter or tap Play at a gold sign. You can also race from a stopped car.</p>
 <p>Carjackings and crashes attract Yale Police. Break their line of sight until the stars clear. An arrest costs you your vehicle.</p>
 <div class="row">${strangersTalk?'Talk to nearby characters':'Talk to your roommates, the president or the dean'} <kbd>C</kbd></div><div class="row">Campus challenges <kbd>J</kbd></div><div class="row">Climb or descend Harkness <span>W / S</span></div>
 <div class="row">Play the carillon <span>Tap notes or use 1–8</span></div>
 <div class="row">Sit, stand or pet Dan <kbd>F</kbd></div>
 <div class="row">Higher jump <span><kbd>Shift</kbd> + <kbd>Space</kbd></span></div>
 <div class="row">Front flip <span><kbd>Space</kbd> again in the air</span></div>
 <div class="row">Land on the roof below <kbd>1</kbd></div>
 <div class="row">Motorcycle wheelie <kbd>Space</kbd></div>
 <div class="row">Street drift <span>Turn + <kbd>Space</kbd></span></div>
 <div class="row">Circuit brake / reverse <kbd>S</kbd></div>
 <div class="row">Circuit boost <kbd>Space</kbd></div>
 <div class="row">Circuit drift <span>Turn + <kbd>Shift</kbd></span></div>
 <div class="row">Take or leave nearby vehicle <kbd>F</kbd></div>
 <div class="row">Move / steer <span><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd></span></div>
 <div class="row">Refresh New Haven weather <kbd>R</kbd></div>
 <div class="row">Look around <span>Drag or arrow keys</span></div>
 <div class="row">Open or close nearby entrance <span><kbd>F</kbd></span></div>
 <div class="row">Walk / bike / fly <span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd></span></div>
 <div class="row">Run / pedal faster / fly faster <kbd>Shift</kbd></div>
 <div class="row">Jump / bike brake <kbd>Space</kbd></div>
 <div class="row">Rise / descend <span><kbd>E</kbd> <kbd>Q</kbd></span></div>
 <div class="row">Camera / zoom <span><kbd>V</kbd> / Scroll</span></div>
 <div class="row">Map / labels <span><kbd>M</kbd> <kbd>L</kbd></span></div>
 <p>On touchscreens, use the left stick to move and drag the scene to look around.</p>
 <footer><button id="swap">${first?'Third':'First'} person</button><button id="tagBtn">${labels?'Hide':'Show'} labels</button><button id="seasonBtn">Season</button><button id="lightBtn">Light</button></footer>
 <footer><button id="infoBtn">World data</button><button id="homeBtn">Game modes</button></footer>`);
 $('qualityBtn').onclick=changeGraphics;graphicsLabel();$('seasonBtn').onclick=changeSeason;seasonLabel();$('lightBtn').onclick=changeLight;lightLabel();$('studentGrades').onclick=transcript;$('ambientBtn').onclick=()=>{ambientToggle();help()};
 $('infoBtn').onclick=dataInfo;$('homeBtn').onclick=titleScreen;$('swap').onclick=()=>{first=!first;closePanel()};$('tagBtn').onclick=()=>{labels=!labels;closePanel()}
}
function custom(){
 let html='';for(let [name,id,list,value] of [['Sweatshirt','hood',colors,hood],['Skin','skin',skins,skin],['Hair','hair',hairs,hair]]){
 html+='<h3>'+name+(id==='hood'&&hood===1?' · Crimson? Bold choice in New Haven.':'')+'</h3><div class="swatches">'+list.map((c,i)=>'<button aria-label="'+name+' '+(i+1)+'" data-id="'+id+'" data-val="'+i+'" class="'+(value==i?'selected':'')+'" style="background:rgb('+c.map(n=>n*255).join(',')+')"></button>').join('')+'</div>'
 }
 panel('custom','Character','<button id="modelToggle">Avatar · '+(womanAvatar?'Woman':'Man')+' ↔</button>'+html+'<footer><button id="packToggle">Backpack '+(daypack?'on':'off')+'</button><button class="primary" id="done">Done</button></footer>');
 document.querySelectorAll('.swatches button').forEach(b=>b.onclick=()=>{let i=+b.dataset.val;if(b.dataset.id=='hood')hood=i;else if(b.dataset.id=='skin')skin=i;else hair=i;custom()});
 $('modelToggle').onclick=()=>{womanAvatar=!womanAvatar;custom()};
 $('packToggle').onclick=()=>{daypack=!daypack;custom()};
 $('done').onclick=()=>{try{localStorage.yaleStyle=JSON.stringify([hood,skin,hair,daypack,womanAvatar])}catch{}closePanel()}
}
// The roommates live on campus but have no place on the map.
const mapPeople=()=>campusPeople().filter(v=>!v.profile);
let mapTarget=-1;const huntColors=['#ffd36a','#f6a7ef','#63f1c7',...suiteProfiles.map(p=>p.pin)],huntNames=['Dan','McInnis','Lewis',...suiteProfiles.map((p,i)=>'#'+(i+1))];
function visitorLabel(x,y,i,w){
 if(i>=3)return [i%2?108:w-108,135+Math.floor((i-3)/2)*114];
 return [clamp(x+(i===1?-108:108),88,w-88),clamp(y+[-69,0,69][i],26,w-26)]
}
// The full map frames the landmarks. The gates tab moves in on the colleges.
function mapView(){
 if(gateMap){const [x,z]=campusXY(86,-345);return {x,z,span:1080}}
 const xs=sites.map(s=>s[1]),zs=sites.map(s=>s[2]);
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 return {x:(x0+x1)/2,z:(z0+z1)/2,span:Math.min(N,Math.max(x1-x0,z1-z0)+200)}
}
// Ease crowded landmark numbers apart. Each keeps a line back to its place.
function landmarkPins(w){
 const v=mapView(),k=w/v.span,gap=37;
 const pins=sites.map(s=>{const x=(s[1]-v.x)*k+w/2,y=(s[2]-v.z)*k+w/2;return {x,y,x0:x,y0:y}});
 for(let pass=0;pass<40;pass++)for(let i=1;i<pins.length;i++)for(let j=0;j<i;j++){
  const a=pins[i],b=pins[j],dx=a.x-b.x||.01,dy=a.y-b.y,d=Math.hypot(dx,dy);
  if(d>=gap)continue;
  const push=(gap-d)/2/d;
  a.x+=dx*push;a.y+=dy*push;b.x-=dx*push;b.y-=dy*push
 }
 return pins
}
function map(gatesOnly=false,tracked=-1){
 if(inMatch())return matchPanel();
 if(shuttleRiding())return transitPanel();
 if(duo?.racing)return toast('Follow the gold marker on the minimap');
 mapTarget=tracked;
 gateMap=gatesOnly&&collegeGates.length>0;
 const shown=gateMap?collegeGates.map(g=>[g.name]):sites;
 const gatesTab=collegeGates.length?'<div class="gateModes"><button id="allPlaces" aria-pressed="'+!gateMap+'">Landmarks</button><button id="gatePlaces" aria-pressed="'+gateMap+'">College gates</button></div>':'';

 panel('map','Campus map',`<div id="mapbody"><canvas id="bigmap" width="1060" height="1060"></canvas><div id="destinations">${gatesTab}<input id="findPlace" aria-label="Search campus" type="search" placeholder="Search ${gateMap?'college gates':venueSession()?'places or games':'places'}"><div id="places">${shown.map((s,i)=>'<button><span>'+(i+1)+'</span>'+s[0]+'</button>').join('')}</div></div></div>
 <div id="huntPins">${gateMap?'':mapPeople().map(v=>`<button id="hunt${v.i}" style="--pin:${huntColors[v.i]}" aria-pressed="${tracked===v.i}" title="${v.profile?.gear||v.name}">${v.name} · ${farText(nearVisitor(v))}</button>`).join('')}</div>
 <p>${gateMap?'Choose a college to arrive outside its gate. Walk up and press F to interact. Berkeley has two Cross Campus gates and two Elm Street passages.':'Select a name to track a visitor on your minimap. Meet them in person. '+(questActive?'Teleporting is off during a challenge.':'Choose a numbered landmark to travel.')}${record?' Best time · '+record+' s':''}</p><footer><button id="transitBtn">Shuttles · T</button>${campusActive&&!gateMap?'<button id="findShops">Shops at Yale</button>':''}<button id="tour" class="primary">${route>=0?'End tour':'Start campus tour'}</button><button id="back">Return</button></footer>`);
 $('transitBtn').onclick=transitPanel;
 if(!gateMap)for(const v of mapPeople())$('hunt'+v.i).onclick=()=>map(false,tracked===v.i?-1:v.i);
 if(collegeGates.length){
  $('allPlaces').onclick=()=>map(false);$('gatePlaces').onclick=()=>map(true)
 }
 [...$('places').children].forEach((b,i)=>b.onclick=()=>gateMap?jumpGate(collegeGates[i]):jump(i));$('back').onclick=closePanel;
 $('findPlace').oninput=e=>{
  const q=e.target.value.toLowerCase().trim().replace(/^beineck(le|e)( library)?$/,'beinecke library').replace(/^hq$/,'humanities quadrangle').replace(/^sml$/,'sterling memorial library').replace(/^sterling lib/,'sterling memorial lib').replace(/^kline t/,'kline biology t') .replace(/^pwg$/,'payne whitney').replace(/^schwart[z]?man/,'schwarzman').replace(/^(ysc|commons|rotunda|memorial hall)$/,'schwarzman center').replace(/^ysb\b/,'yale science building'),box=$('places');box.replaceChildren();
  function add(name,fn){
   const b=document.createElement('button');b.textContent=name;b.onclick=fn;box.append(b)
  }
  if(!gateMap&&q&&campusActive&&['bells','bell tower','carillon','harkness tower','spiral stair'].some(t=>t.includes(q)))add('Harkness Tower · Carillon stairs',visitBells);
  if(!gateMap&&campusActive&&q)venueSearch(q,add);
  const seen=new Set();academicSearch(q,add);if(!gateMap)extrasSearch(q,add);
  if(!gateMap&&campusActive&&q){
   if(!questActive&&naveFrame&&('irving s. gilmore music library'.includes(q)||q==='sterling music'))add('Sterling · Gilmore Music Library',visitGilmore);
   shopSearch(q,add);
   if(!questActive&&['bible','gutenberg','gutenberg bible','beinecke stairs','beinecke library stairs','mezzanine'].some(t=>t.includes(q)))
    add('Gutenberg Bible · Beinecke stairs',()=>visitSpot(hewittXY(13.85,0),bkOrigin,'Use the revolving door, then turn right',0));
   if(['clock','clocks','harkness clock'].includes(q))
    add('Harkness clock · Old Campus',()=>visitSpot(H.slice(4,6),H.slice(1,3),'Harkness Tower',.51));
   if(['clock','clocks','art gallery clock','high street clock','gallery clock'].includes(q))
    add('Art Gallery clock · High Street',()=>visitSpot([highOrigin[0]-24*highS,highOrigin[1]+24*highC],highOrigin,'High Street Bridge',.42));
  }
  if(q&&campusActive)for(const g of perimeter)if((g.name+' '+(g.porter?'Cross Campus Elm Street archway':'Old Campus')).toLowerCase().includes(q))add(g.name,()=>jumpGate(g));
  if(!gateMap&&q&&['wlh','william l. harkness hall','william l harkness hall','harkness hall'].includes(q))seen.add('William L. Harkness Hall');
  if(!gateMap&&q&&tomb&&['skull and bones tomb','skull & bones','tomb','haunted','secret society','secret societies','322'].some(n=>n.includes(q))){
   seen.add('Skull and Bones Tomb');add('Skull and Bones Tomb · High Street',visitTomb)
  }
  if(q&&phelpsGate&&'phelps gate old campus'.includes(q))add('Phelps Gate',visitPhelps);
  if(!gateMap&&elmRoute.length&&q&&'elm street motorcycles wheelies'.includes(q))add('Elm Street · Motorcycles',watchElm);
  if(q||gateMap)collegeGates.forEach((g,i)=>{
   if(!q||gateMatch(g,q)){
    seen.add(g.name);add((gateMap?(i+1)+'  ':'Gate  ')+g.name,()=>jumpGate(g))
   }
  });
  if(dcHall&&q&&('davenport dining hall'.includes(q)||q==='dc'))add('Davenport · Dining hall',()=>visitSpot(dcHall.at(46.91,-3),dcHall.at(46.91,4),'Davenport'));
  if(dcHall&&q&&('davenport common room'.includes(q)||q==='dc'))add('Davenport · Common Room',()=>visitSpot(dcHall.at(16.25,-3),dcHall.at(16.25,4),'Davenport'));
  if(dcReady&&q)for(const [name,...spot] of deepTours)if(('davenport '+name).toLowerCase().includes(q)||q==='dc')add('Davenport · '+name,()=>visitDeep(...spot));
  if(q&&['davenport','dc','davenport lower','lower','lower court','davenport lower courtyard','davenport colonnade'].includes(q)){
   const lower=collegeTunnels.find(g=>g.colonnade);
   if(lower)add('Davenport · Lower courtyard',()=>jumpGate(lower))
  }
  if(!gateMap)sites.forEach((s,i)=>{if(s[0].toLowerCase().includes(q)){seen.add(s[0]);add((i+1)+'  '+s[0],()=>jump(i))}});
  if(!gateMap&&q)for(const h of halls){
   const label='Inside · '+h.name;
   if([label,'Schwarzman Center','interior',h.music?'concert hall':'dining hall'].some(n=>n.toLowerCase().includes(q)))add(label,()=>hallTour(h))
  }
  if(!gateMap&&memorial&&['rotunda','schwarzman','schwartzman','schwarzman center','schwartzman center','memorial hall'].includes(q))add('Schwarzman Center · Rotunda doors',()=>goSteps(1050642737));
  if(!gateMap&&q&&flights.length)for(const [name,id] of stepTours){
   if(('stairs steps staircase '+name.toLowerCase()).includes(q))add(name,()=>goSteps(id))
  }
  if(q&&!gateMap&&campusActive)for(const i of roofStops){
   const label='Rooftop · '+sites[i][0];
   if(('roof rooftops '+sites[i][0].toLowerCase()).includes(q)&&Number.isFinite(roofY(sites[i][1],sites[i][2])))add(label,()=>visitRoof(i))
  }
  if(q&&!gateMap&&bassReady)for(const d of bassDoors){
   if([d.name,'Bass '+d.side,'Bass Library ('+d.side+')'].some(n=>n.toLowerCase().includes(q)))add(d.name,()=>visitBass(d));
   seen.add('Bass Library ('+d.side+')')
  }
  if(q&&!gateMap)for(const place of campusPlaces){
   if(seen.has(place.name)||![place.name,...place.aliases].some(a=>String(a).toLowerCase().includes(q)))continue;
   seen.add(place.name);add(place.name,()=>{
    if(noTeleport())return;
    [player.x,player.z]=clearPoint(...(place.approach||place.p));player.s=0;resetMotion();route=-1;
    heading=player.a=Math.atan2(place.p[0]-player.x,player.z-place.p[1]);
    closePanel();toast(place.name);
   })
  }
  box.scrollTop=0;
  if(!box.children.length)box.textContent='No matching places';
 };
 if(campusActive&&!gateMap)$('findShops').onclick=()=>{
  const field=$('findPlace');field.value='Shops at Yale';field.oninput({target:field})
 };
 $('tour').onclick=()=>{if(route>=0){route=-1;closePanel();return}if(noTeleport())return;jump(0);route=1;startTime=time;toast('Tour started · Follow the gold marker')};
 $('bigmap').onclick=e=>{
 const r=e.target.getBoundingClientRect(),w=Math.min(r.width,r.height),view=mapView(),k=1060/view.span;
 const px=530+(e.clientX-r.left-r.width/2)/w*1060,py=530+(e.clientY-r.top-r.height/2)/w*1060;
 const x=view.x+(px-530)/k,z=view.z+(py-530)/k;
 if(gateMap){
  const pos=[x,z];
  const nearest=collegeGates.reduce((a,b)=>dist(a.front,pos)<dist(b.front,pos)?a:b);
  if(dist(nearest.front,pos)<42)jumpGate(nearest);
  return
 }
 const pin=mapPeople().sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z)).find(v=>Math.hypot(x-v.x,z-v.z)*k<22)||mapPeople().find(v=>{
  if(v.i!==mapTarget)return false;
  const [a,b]=visitorLabel(530+(v.x-view.x)*k,530+(v.z-view.z)*k,v.i,1060);
  return Math.abs(px-a)<78&&Math.abs(py-b)<23
 });
 let n=-1,best=26;
 landmarkPins(1060).forEach((p,i)=>{const d=Math.hypot(p.x-px,p.y-py);if(d<best){best=d;n=i}});
 if(pin&&(questActive||!(n>=0&&best<Math.hypot(pin.x-x,pin.z-z)*k)))return map(false,pin.i);
 if(n>=0&&!questActive)return jump(n);
 if(noTeleport(true))return;
 [player.x,player.z]=clearPoint(clamp(x,-1770,1770),clamp(z,-1770,1770));player.s=0;resetMotion();route=-1;closePanel()
 };mapDraw(true)
}
function mapDraw(big){
 if(!mapBase)return;
 const focus=big&&gateMap,view=big?mapView():null;
 let a=$(big?'bigmap':'mini'),c=a.getContext('2d'),w=a.width,p=player,scale=big?w/view.span:w/(inMatch()?115:mode===2?1080:420),X=x=>(x-(big?view.x:p.x))*scale+w/2,Z=z=>(z-(big?view.z:p.z))*scale+w/2;
 c.fillStyle='#1f374d';c.fillRect(0,0,w,w);c.drawImage(big&&mapSheet||mapBase,X(-R),Z(-R),N*scale,N*scale);
 if(big&&air&&!focus)for(let k in imagery){c.globalAlpha=.54;c.drawImage(imagery[k],X(-R+k[5]*N/3),Z(-R+k[6]*N/3),N/3*scale,N/3*scale);c.globalAlpha=1}
 c.fillStyle='#0d244355';c.fillRect(0,0,w,w);c.textAlign='center';c.textBaseline='middle';c.font=big?'bold 24px system-ui':'bold 22px system-ui';

 if(inMatch()){
  for(const m of ballMarkers()){dot(c,X(m.x),Z(m.z),9,'#09223a');dot(c,X(m.x),Z(m.z),7,m.color)}
 }else{
 if(!big)for(const car of fleet){
  if(car===driving)continue;
  const x=X(car.x),y=Z(car.z);
  if(x<0||x>w||y<0||y>w)continue;
  c.save();c.translate(x,y);c.rotate(car.a);c.fillStyle='#0b2340';c.fillRect(-3,-5,6,10);
  c.fillStyle=car.parked?'#6ef5cf':'#fff4bd';c.fillRect(-2,-4,4,8);c.restore()
 }
 if(!big)for(const m of riders)if(m!==driving){
  dot(c,X(m.x),Z(m.z),6,'#09223a');dot(c,X(m.x),Z(m.z),4,'#ff8851')
 }
 if(focus||!big)collegeGates.forEach((g,i)=>{
  const x=X(g.front[0]),y=Z(g.front[1]);
  dot(c,x,y,focus?21:6,'#f8ce7f');dot(c,x,y,focus?18:3.5,'#183455');
  if(focus){c.fillStyle='white';c.fillText(i+1,x,y)}
 });
 if(!big)sites.forEach((s,i)=>{
  const x=X(s[1]),z=Z(s[2]),isGoal=tour[route]===i;
  dot(c,x,z,8,isGoal?'#ffbb4e':'#0a2f54');dot(c,x,z,5,isGoal?'#ffbb4e':'#f8e3ab')
 });
 if(route>=0){let s=sites[tour[route]],x=X(s[4]),z=Z(s[5]),d=Math.hypot(x-150,z-150);if(!big&&d>123){x=150+(x-150)*123/d;z=150+(z-150)*123/d}dot(c,x,z,13,'#ffbf4b');dot(c,x,z,6,'#fff')}
 c.fillStyle='white';c.fillText('N',w/2,26);
 if(focus)return;
 if(big)transitPins(c,X,Z,big,w);
 scooterMap(c,X,Z,w,big);
 if(big){
  const pins=landmarkPins(w);
  c.strokeStyle='#d5e4f5';c.lineWidth=2;
  for(const q of pins)if(Math.hypot(q.x-q.x0,q.y-q.y0)>8){c.beginPath();c.moveTo(q.x0,q.y0);c.lineTo(q.x,q.y);c.stroke();dot(c,q.x0,q.y0,4,'#d5e4f5')}
  c.font='bold 20px system-ui';
  pins.forEach((q,i)=>{
   const isGoal=tour[route]===i;
   dot(c,q.x,q.y,18,'#d5e4f5');dot(c,q.x,q.y,16,isGoal?'#ffbb4e':'#0a2f54');
   c.fillStyle=isGoal?'#0a2f54':'white';c.fillText(i+1,q.x,q.y+1)
  })
 }
 for(const v of mapPeople()){
  const x=X(v.x),y=Z(v.z),color=huntColors[v.i],selected=mapTarget===v.i;
  if(big&&selected){
   const [tx,ty]=visitorLabel(x,y,v.i,w);
   c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
   c.fillStyle=color;c.fillRect(tx-78,ty-23,156,46);
   c.fillStyle='#071d36';c.font='bold 33px system-ui';c.fillText(huntNames[v.i],tx,ty)
  }
  if(!big&&selected){
   const r=Math.hypot(x-w/2,y-w/2);
   if(r>w/2-14){
    const t=(w/2-14)/r,px=w/2+(x-w/2)*t,py=w/2+(y-w/2)*t;
    dot(c,px,py,14,'#091527');dot(c,px,py,10,color)
   }
  }
  dot(c,x,y,big?(selected?24:12):10,'#091527');dot(c,x,y,big?(selected?19:9):7,color)
 }
 partnerPin(c,X,Z,big);coursePin(c,X,Z,big);policeMap(c,X,Z,big);venuePins(c,X,Z,big,w);if(!big)transitPins(c,X,Z,big,w);
 }
 const edge=big?20:0;
 c.save();c.translate(clamp(X(p.x),edge,w-edge),clamp(Z(p.z),edge,w-edge));c.rotate(heading);c.fillStyle='#50c5ff';c.strokeStyle='white';c.lineWidth=3.5;c.beginPath();path(c,[[0,-22],[15,17],[0,10],[-15,17]]);c.closePath();c.stroke();c.fill();c.restore()
}
function hud(){
 syncTravelBar();
 if(chamber)return chamberHUD();
 if(!menu&&!runningNave()&&!circuit&&!below&&!peal.inside)showChatButton();else $('chatBtn').hidden=true;
 venueHUD();if(circuit)return circuitHUD();
 if(menu||duel)return;
 if(runningNave()){
  $('legSpeed').textContent='Guard · '+['Caught','Right behind you','Getting close','Far behind'][sprintRun.lead];
  $('legProgress').value=sprintRun.progress/sprintRun.length;
  return runHUD()
 }
 $('rideMenu').hidden=!shuttleStops.length||!!dorm||!!ypd.level||!!duo?.racing||!!below||!!inBass||sciAway||!!bkRide||bkUp||mode!==0;
 $('rideMenu').textContent=shuttleSeat?'Choose stop · T':'Shuttle · T';
 $('hud').classList.toggle('riding',shuttleRiding());
 if(inMatch()){sessionHUD();return matchHUD()}
 policeHUD();studentHUD();sessionHUD();if(dorm)return dormHUD();
 const roomId=smlHere();
 $('smlPlan').hidden=roomId<0&&!inBass;
 const playing=peal.inside&&bellsAtTop();
 $('hud').classList.toggle('inTower',peal.inside);
 $('hud').classList.toggle('atBells',playing);
 $('scoreBox').hidden=!playing;$('chimes').hidden=!playing;$('leaveTower').hidden=!peal.inside;
 if(playing)[...$('chimes').children].forEach((key,i)=>key.classList.toggle('struck',i===peal.note&&time-peal.strike<.25));
 if(peal.inside){
  showThreshold();mapDraw(false);
  $('speed').textContent=mph(player.s);$('elev').textContent=Math.round(feet(peal.base+peal.step*peal.rise));
  $('place').innerHTML='<small>Harkness Tower</small>'+(bellsAtTop()?'Carillon':'Spiral stair');
  $('tags').innerHTML='';$('goal').hidden=false;
  $('goal').textContent=bellsAtTop()?questMusic():Math.floor(peal.step)+' / '+peal.limit+' steps · W up · S down · X exit';
  return
 }
 if(menu)return;showThreshold();mapDraw(false);let p=player;
 $('speed').textContent=mph(shuttleRiding()?shuttleSpeed:p.s);$('elev').textContent=Math.round(feet(inBass?cam[1]-1.65:sciAway?sci.Y+sciH:mode==2?p.h:below?vaultGround(p.x,p.z):inBass?bassHeight(p.x,p.z):ground(p.x,p.z)+(p.rooftop?p.h:0)));
 let a=$('compass').getContext('2d');a.clearRect(0,0,488,96);a.shadowColor='#071e34';a.shadowBlur=5;a.textAlign='center';a.font='bold 25px system-ui';
 let angle=(heading/rad%360+360)%360;
 for(let i=-90;i<=450;i+=5){let x=244+(i-angle)*3.6;if(x<0||x>488)continue;a.fillStyle=(i%360==0)?'#ffdc93':'white';a.globalAlpha=clamp((244-Math.abs(x-244))/66,0,1);a.fillRect(x,50,2.5,i%15?9:18);if(i%45===0)a.fillText(['N','NE','E','SE','S','SW','W','NW'][(i/45+8)%8],x,37)}
 a.globalAlpha=1;a.fillStyle='#ffde99';a.beginPath();path(a,[[235,88],[253,88],[244,72]]);a.fill();
 let sorted=sites.map((s,i)=>({s,i,d:Math.hypot(p.x-s[1],p.z-s[2])})).sort((a,b)=>a.d-b.d),near=sorted[0];
 $('place').innerHTML=near.d>260?'<small>Connecticut</small>New Haven':'<small>'+near.s[6]+'</small>'+near.s[0];
 const nearby=collegeGates.find(g=>{
  const [t,s]=g.project([p.x,p.z]);
  return !p.rooftop&&mode!==2&&t>=g.lo-g.back-1&&t<g.hi+10&&Math.abs(s)<g.w+3
 });
 if(nearby){
  const [t]=nearby.project([p.x,p.z]);
  $('place').innerHTML='<small>'+(t>nearby.hi?'Courtyard':'College gate')+'</small>'+nearby.name
 }
 if(!p.rooftop&&!mode&&dcRoomPass(p.x,p.z)>0){
  const [u]=dcRoomLocal(p.x,p.z);
  $('place').innerHTML='<small>Davenport College</small>'+(u<dcLob?'Common Room':u<dcSplit?'Stair Hall':u>dcEnd?'Servery':'Dining Hall')
 }
 const venue=!p.rooftop&&mode!==2&&hallAt(p.x,p.z);
 const cafe=mode!==2&&!p.rooftop&&hillRoom(p.x,p.z);
 const indoors=cafe?cafe:bkUp?'Beinecke · Mezzanine':below?'Lower Archive':cryptRoom()?'Skull and Bones':venue?(!venue.music&&venue.local(p.x,p.z)[1]<-17.4?'Commons · Servery':venue.name):inBass?bassPlace():!p.rooftop&&mode!==2&&campusActive&&(roomId>=0?(gilUp?'Gilmore · Mezzanine':roomId===8?'Stacks '+smlTiers[smlTier]+' · '+smlRanges[smlTier]:smlRooms[roomId][0]):beineckePass(p.x,p.z)>0?'Beinecke · Exhibition Hall':'');
 if(campusActive&&mode!==2&&!p.rooftop&&!indoors){
  let nearestStore=9;
  for(const s of shopStops){
   const gap=Math.hypot(p.x-s.target[0],p.z-s.target[1]);
   if(gap<nearestStore){nearestStore=gap;$('place').innerHTML='<small>'+s.street+'</small>'+s.name}
  }
 }
 if(p.supported)$('place').innerHTML='<small>Rooftop</small>'+Math.round(feet(p.h))+' ft above ground';
 if(indoors)$('place').innerHTML=(cafe?'<small>Science Hill</small>':below||cryptRoom()?'<small>The Tomb · 322</small>':venue?'<small>Yale Schwarzman Center</small>':dcDeep?'<small>Davenport College</small>':'<small>Library interior</small>')+indoors;
 if(shuttleRiding())$('place').innerHTML='<small>Yale Shuttle</small>'+shuttleSeat.line.name;
 let tags='',used=[];
 if(labels&&!indoors&&!mode&&!p.rooftop&&!shuttleRiding()&&campusActive)tags=hillEntryPin(p,used);
 if(labels&&!indoors&&!shuttleRiding()&&innerWidth>580)for(let {s,i,d} of sorted){
 if(used.length>=4||d>(mode==2?780:295))break;if(d<20)continue;
 let v=[s[1]-cam[0],s[3]+ground(s[1],s[2])+3-cam[1],s[2]-cam[2]],dep=dot3(v,dir);if(dep<1)continue;
 let x=innerWidth*.5*(1+dot3(v,side)/(dep*aspect*fov)),y=innerHeight*.5*(1-dot3(v,up)/(dep*fov))-18;
 if(x<106||x>innerWidth-106||y<115||y>innerHeight*.72||used.some(([u,v])=>Math.abs(x-u)<199&&Math.abs(y-v)<65))continue;
 used.push([x,y]);tags+='<div class="pin" style="left:'+x+'px;top:'+y+'px">'+s[0]+'<small>'+farText(d)+'</small></div>'
 }
 $('tags').innerHTML=visitorTags()+reactionTag()+wordTags()+tags;$('goal').hidden=route<0;
 if(shuttleSeat){
  $('goal').hidden=false;
  $('goal').textContent='Next · '+shuttleSeat.next.name+' · '+(rideTo?'Exit at '+rideTo.name:'T for stops · V for view')
 }else if(trackedStop&&!shuttleRiding()&&!duo?.racing){
  $('goal').hidden=false;$('goal').textContent=trackedStop.name+' · '+farText(stopDistance(trackedStop))+' · Shuttle '+transitTime(trackedStop)
 }else if(route>=0){let s=sites[tour[route]],d=Math.hypot(s[4]-p.x,s[5]-p.z);$('goal').textContent=route+'/7 · '+s[0]+' · '+farText(d)+' · '+(time-startTime).toFixed(1)+' s'}
}
$('useDoor').onclick=useThreshold;
$('leaveTower').onclick=visitBells;
[...$('chimes').children].forEach((key,i)=>key.onclick=()=>{
 if(peal.inside&&bellsAtTop()&&!menu)ringBell(i)
});
$('play').onclick=()=>beginSession('explore');$('style').onclick=$('edit').onclick=custom;$('about').onclick=dataInfo;$('help').onclick=help;$('mapBtn').onclick=$('mini').onclick=()=>map();$('close').onclick=closePanel;
$('weather').onclick=()=>refreshSky(true);$('seasonHome').onclick=changeSeason;seasonLabel();$('lightHome').onclick=changeLight;lightLabel();
$('light').onclick=()=>{changeLight();toast('Light · '+(lightPick<0?'Live in New Haven · '+campusSky.label+' ET · '+weatherSummary:lightNames[lightPick]))};
$('dialog').onclick=e=>{if(e.target===$('dialog'))closePanel()};
modes.forEach((b,i)=>b.onclick=()=>choose(i));
onkeydown=e=>{
 if(e.metaKey||e.altKey)return;
 let k=e.code;
 if(chamber){
  if(k==='Escape'){if(menu)closePanel();else exitChamber();return}
  if(menu)return;
  keys[k]=true;if(e.repeat)return;
  if(k==='KeyF')chamberUse();else if(k==='KeyX')exitChamber();
  return
 }
 if(duel){
  const action=({ShiftLeft:'Dodge',ShiftRight:'Dodge',KeyQ:'Dodge',Space:'Jump',KeyF:'Strike',Escape:'Leave'})[k];
  keys[k]=true;if(action||k.startsWith('Arrow'))e.preventDefault?.();
  if(action&&!e.repeat)duelInput(action);return
 }
 if(k==='KeyC'&&started&&!menu&&!e.repeat)return chatNearby();
 if(circuit&&!menu){
  if(k==="KeyR"&&!e.repeat)return recoverCircuit();
  if(['Escape','KeyH'].includes(k)&&!e.repeat)return circuitPause();
  if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Space'].includes(k))e.preventDefault?.();
  keys[k]=true;return
 }
 if(k=='Escape'&&!e.repeat){if(menu)closePanel();else help();return}
 if(e.target?.id==='findPlace'){if(k==='Enter')$('places').querySelector('button')?.click();return}
 if(menu==='duo'&&e.target?.tagName==='INPUT')return;
 if(menu=='home'&&k=='Enter'&&!e.target?.closest?.('button'))return beginSession('explore');
 if(!started)return;
 if(runningNave()){
  if(menu)return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(k))e.preventDefault?.();
  if(e.repeat)return;
  if(['KeyA','ArrowLeft'].includes(k))runLane(-1);
  if(['KeyD','ArrowRight'].includes(k))runLane(1);
  if(['Space','KeyW','ArrowUp'].includes(k))runJump();
  if(['KeyS','ArrowDown'].includes(k))runDuck();
  if(k==='KeyH')runPanel();
  return
 }
 if(inMatch()||shuttleRiding()){
  if(menu==='transit'&&k==='KeyT'&&!e.repeat)return closePanel();
  if(menu)return;
  if(shuttleRiding()&&k==='KeyV'&&!e.repeat)return toggleSeatView();
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k))e.preventDefault();
  keys[k]=true;if(e.repeat)return;
  if(k==='Space'&&shuttleRiding()&&passengerView)busSit();
  if(k==='KeyF')useThreshold();
  if(k==='KeyH'||k==='KeyM'||k==='KeyT')help();
  return
 }
 if(!e.repeat&&k==='KeyT'&&(!menu||menu==='map'||menu==='transit'))return menu==='transit'?closePanel():transitPanel();
 if(k==='KeyL'&&!e.repeat&&(inBass||smlHere()>=0)&&(!menu||menu==='sml'))return menu?closePanel():smlMap();
 if(k==='KeyJ'&&campusActive&&!e.repeat&&(!menu||menu==='quests'))return menu?closePanel():questBoard();
 if(menu==='grades'&&k==='KeyG'&&!e.repeat)return closePanel();
 if(!e.repeat&&k=='KeyM'){if(menu=='map')closePanel();else map();return}
 if(menu)return;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k))e.preventDefault();
 keys[k]=true;if(e.repeat)return;
 if((k==='Enter'||k==='NumpadEnter')&&venueStart())return;
 if(k==='KeyG')return transcript();
 if(k==='KeyN')return ambientToggle();
 if(k==='KeyP')return danToggle();
 if(dorm||k==='KeyU')return dormKey(k);
 if(peal.inside){
  if(k==='KeyX')return visitBells();
  if(bellsAtTop()){
   if(k==='KeyB')return openSongbook();
   if(k==='KeyR'&&bellLesson)return $('retryTune').onclick();
   if(/^(Digit|Numpad)[1-8]$/.test(k))return ringBell(+k.slice(-1)-1)
  }
  if(k==='KeyF')return useBells();
  if(k==='KeyH'||k==='Slash')help();
  return
 }
 if(/^Digit[123]$/.test(k))choose(+k[5]-1);
 if((bkUp||bkRide)&&k!=='KeyF'&&k!=='KeyV'&&k!=='KeyH'&&k!=='Slash')return;
 if(k==='KeyV'&&!below&&mode!=2&&!driving&&!sequence){first=!first;toast(first?'First person':'Third person')}
 if(k==='KeyL'){labels=!labels;toast(labels?'Labels on':'Labels off')}
 if(k==='KeyB')choose(mode===1?0:1);
 if(k==='KeyR')refreshSky(true);

 if(k==='KeyF')useThreshold();
 if(k==='KeyH'||k==='Slash')help()
};
onkeyup=e=>{keys[e.code]=false};onblur=()=>{if(runningNave()&&!menu&&started)runPanel();keys={};joystick=[0,0];$('nub').style.transform=''};
let drag=null;
view.onpointerdown=e=>{if(runningNave())return runSwipe(e);if(menu||duel||circuit)return;
 view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId]};
view.onpointermove=e=>{if(runningNave())return runSwipe(e);if(sequence||!drag||e.pointerId!=drag[2])return;heading+=(e.clientX-drag[0])*.005;look=clamp(look-(e.clientY-drag[1])*.004,-1.46,1.38);drag=[e.clientX,e.clientY,e.pointerId]};
view.onpointerup=view.onpointercancel=()=>drag=runTouch=null;
view.onwheel=e=>{zoom=clamp(zoom+e.deltaY*.007,2.3,13)};
let stick=$('touch');
function moveStick(e){if(!stick.hasPointerCapture(e.pointerId))return;let r=stick.getBoundingClientRect(),x=e.clientX-r.left-58,z=e.clientY-r.top-58,d=Math.max(38,Math.hypot(x,z));joystick=[x/d,z/d];$('nub').style.transform='translate('+38*x/d+'px,'+38*z/d+'px)'}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)};stick.onpointermove=moveStick;stick.onpointerup=stick.onpointercancel=()=>{joystick=[0,0];$('nub').style.transform=''};
[...$('climb').children].forEach((b,i)=>{let k;b.onpointerdown=e=>{k=driving||mode===0?'Space':i?'KeyQ':'KeyE';b.setPointerCapture(e.pointerId);keys[k]=true};b.onpointerup=b.onpointercancel=()=>keys[k]=false});
let busy=false,campusMessage='';
async function importCampus(files){
 if(busy||files&&!files.length)return;
 busy=true;campusMessage='Reading campus data…';dataInfo();
 try{
  let pack={};
  if(files){
   for(const file of files){
    let name=file.name.toLowerCase().replace(/( *\(\d+\))?\.json$/,'');
    if(campusFiles.includes(name)&&file.size<25000000)pack[name]=JSON.parse(await file.text())
   }
  }else pack=await getCampus();
  applyCampus(pack);rebuildCampus();
  campusMessage='Map loaded. Open Map to search campus places.';
 }catch(err){
  campusMessage=files?'Could not read that map. Include the original yale.json file.':'Direct loading failed. Use Import JSON or the offline builder to load the full map.';
 }finally{busy=false;if(menu==='data')dataInfo()}
}

async function loadWorld(){
 if(busy)return;busy=true;if(menu==='data')dataInfo();
 try{
 let photos=['photo11',...Object.keys(urls).filter(k=>k.startsWith('photo')&&k!=='photo11')].filter(k=>!imagery[k]);
 async function loadPhotos(){while(photos.length){let k=photos.shift();try{await photo(k)}catch{}}}
 let loading=Promise.all([loadPhotos(),loadPhotos(),loadPhotos()]);
 await Promise.allSettled([live?null:loadMap(),dem||campusGrid?null:loadDEM(),campusActive||streetTrees.length?null:loadTrees(),loading]);
 if(live||dem||streetTrees.length)rebuildCampus()
 if(!live&&!dem&&!streetTrees.length&&Object.keys(imagery).length)updateLand();if(menu==='map')mapDraw(true);
 if(!live&&Object.keys(imagery).length)dataState.photo='Aerial map · estimated blocks';
 }finally{showStatus();busy=false;if(menu==='data')dataInfo()}
}
let last=0,overlay=0;
function loop(ts){
 if(!document.hidden)musicTick();
 if(ambientMix&&ambientOn){const mute=!started||document.hidden||!!menu;if(ambientMix.muted!==mute){ambientMix.level(mute?0:1);ambientMix.muted=mute}}
 if(document.hidden||(menu&&menu!='home'&&menu!='custom'&&!bb?.peer)){if(!document.hidden)sharedPause(clamp((ts-last)/1000,0,.1));last=ts;requestAnimationFrame(loop);return}
 if(menu==='home'&&ts-last<32){requestAnimationFrame(loop);return}
 if(!menu)adapt(ts-last);
 let dt=clamp((ts-last)/1000,0,circuit ? .25 : .05);last=ts;time+=dt;termStep(dt);tick(dt);
 if(started&&menu&&bb?.peer&&inMatch())ballTick(dt);
 if(started&&!menu){
  if(runningNave())runTick(dt);
  else if(inMatch()){ballTick(dt);if(ballResult())matchPanel()}
  else {
   const x=player.x,z=player.z,aboard=shuttleRiding();
   shuttleTick(dt);
   shuttleSpeed=aboard&&shuttleRiding()&&dt?Math.hypot(x-player.x,z-player.z)/dt:0
  }
 }
 duoTick(dt);ambientTick();seasonTick(dt);shadeTick(dt,!!chamber||runningNave()||inBass||below||!!dorm||peal.inside||sciAway||mode!==2&&underRoof(cam));if(pavingLeft.length)readPaving(dt>.03?20:3);chipBegin();render();chipEnd();
 if(ts-overlay>105){hud();overlay=ts}
 touchLabels();placeFriendTags();
 requestAnimationFrame(loop)
}
function start(){
 try{
 if(!gl)throw Error('A WebGL 2 browser is required. Open this file in Chrome or Safari with graphics acceleration enabled.');
 try{let style=JSON.parse(localStorage.yaleStyle);if(style&&colors[style[0]]&&skins[style[1]]&&hairs[style[2]]){[hood,skin,hair]=style;daypack=style[3]!==false;womanAvatar=!!style[4]}}catch{}
 try{record=Number(localStorage.yaleBest)||0}catch{}
 syncClock();initGL();fallback();special();
 if(typeof window!=='undefined'&&typeof window.setInterval==='function'&&typeof AbortSignal!=='undefined'){
  window.setInterval(()=>syncClock(),1000);refreshSky();window.setInterval(()=>{if(!document.hidden)refreshSky()},900000);
  document.addEventListener('visibilitychange',()=>{syncClock();if(!document.hidden&&Date.now()-weatherStamp>=900000)refreshSky()})
 }
 if(typeof campusPack!=='undefined'){
  try{applyCampus(campusPack)}catch{campusMessage='Embedded map unavailable. Using the illustrated plan.'}
 }
 rebuildCampus();finishPrograms();installInspection();loop(performance.now());$('loading').hidden=true;
 if(typeof campusPack==='undefined'&&(typeof embeddedData!=='undefined'||location.search.includes('detail=1')))setTimeout(loadWorld,250)
 }catch(e){$('loadtext').textContent=e.message;console.error(e)}
}
// Let the loading screen reach the display before the long work begins.
requestAnimationFrame(()=>setTimeout(start));

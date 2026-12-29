// Machines and people heard around the campus. Nothing is a recording: every loop is
// worked out here once, the first time something needs it.
// An engine is a train of exhaust pulses, one for each cylinder that fires. Where the
// pulses fall in the cycle is what tells a twin from a four and a four from an eight.
const engineKinds={
 car:{fire:[0,.25,.5,.75],rough:.24,body:115,cut:900,open:2800,idle:820,shift:4300,calm:2500,level:.32},
 small:{fire:[0,.333,.667],rough:.2,body:165,cut:1000,open:2700,idle:900,shift:4700,calm:2800,level:.27},
 heavy:{fire:[0,.165,.334,.5,.667,.833],rough:.3,body:82,cut:800,open:2400,idle:700,shift:3700,calm:2200,level:.34},
 sport:{fire:[0,.115,.25,.375,.5,.64,.75,.875],rough:.42,body:92,cut:850,open:4200,idle:880,shift:7000,calm:3300,level:.38},
 twin:{fire:[0,.4375],rough:.5,body:128,cut:1300,open:4200,idle:930,shift:6300,calm:3400,level:.44},
 diesel:{fire:[0,.166,.333,.5,.667,.833],rough:.75,body:74,cut:1000,open:1500,idle:650,shift:2300,calm:1900,level:.24}
};
const engineBase=1200,gearTops=[.15,.28,.44,.65,1.02];
function engineKind(c){
 if(c.motor)return 'twin';if(c.next)return 'diesel';
 const s=carStyle(c);return s.sport?'sport':s.cute?'small':/SUV|Van|Pickup/.test(s.name)||c.ypd?'heavy':'car'
}
// Engine speed through five gears. Traffic changes up early, a hurried driver does not.
function engineRpm(k,v,top,keen){
 const q=engineKinds[k],high=keen?q.shift:q.calm,t=Math.abs(v)/top;
 let g=0;while(g<4&&t>gearTops[g])g++;
 const lo=g?gearTops[g-1]:0,f=clamp((t-lo)/(gearTops[g]-lo),0,1),from=g?high*(.5+.045*g):q.idle;
 return [from+(high-from)*f,g]
}
function machineSounds(ctx,master,noise,hit,bed){
 const rng=Math.random,sr=24000,loops={};
 function loop(name,seconds,fill){
  if(loops[name])return loops[name];
  const n=Math.round(seconds*sr),b=ctx.createBuffer(1,n,sr),v=b.getChannelData(0);
  const add=(at,wave,gain)=>{for(let i=0,k=Math.round(at*sr);i<wave.length;i++)v[(k+i)%n]+=wave[i]*gain};
  fill(v,add,n);
  let top=0;for(let i=0;i<n;i++)top=Math.max(top,Math.abs(v[i]));
  for(let i=0;i<n;i++)v[i]*=.9/(top||1);
  return loops[name]=b
 }
 const burst=(seconds,fn)=>Float32Array.from({length:Math.round(seconds*sr)},(_,i)=>fn(i/sr));
 const exhaust=k=>loop(k,1,(v,add)=>{
  const q=engineKinds[k],cycles=engineBase/120;
  const thump=burst(.05,t=>Math.exp(-t*95)*Math.sin(2*PI*150*t)+.5*Math.exp(-t*170)*Math.sin(2*PI*410*t+.6));
  const crackle=[0,1,2,3].map(()=>burst(.022,t=>(rng()*2-1)*Math.exp(-t*210)));
  for(let c=0;c<cycles;c++)q.fire.forEach((at,i)=>{
   const when=(c+at)/cycles,power=(.86+.28*rng())*(i%2?.9:1);
   add(when,thump,power);add(when,crackle[(c+i)%4],q.rough*power);
   if(k==='diesel')add(when+.004,crackle[(c*3+i)%4],.55)
  })
 });
 // Freewheel clicks, sixty to the second.
 const ratchet=()=>loop('ratchet',1,(v,add)=>{
  const click=burst(.006,t=>Math.exp(-t*900)*(Math.sin(2*PI*3100*t)+.7*Math.sin(2*PI*5200*t)));
  for(let i=0;i<60;i++)add(i/60,click,.75+.25*rng())
 });
 // Several voices at once with no words in them: a buzz through two moving formants.
 const chatter=()=>loop('chatter',5,(v,add,n)=>{
  for(let p=0;p<5;p++){
   const pitch=[108,132,186,214,158][p];let at=rng()*.6;
   while(at<4.7){
    const len=.11+.15*rng(),f1=310+460*rng(),f2=950+1250*rng(),m=Math.round(len*sr),w=new Float32Array(m),bend=pitch*(.92+.2*rng());
    let a=0,b=0,c=0,d=0,ph=0;
    for(let i=0;i<m;i++){
     ph+=bend/sr;const s=(ph%1<.12?1:-.13)+.05*(rng()*2-1);
     const x=s+1.955*Math.cos(2*PI*f1/sr)*a-.956*b;b=a;a=x;
     const y=s+1.93*Math.cos(2*PI*f2/sr)*c-.932*d;d=c;c=y;
     w[i]=(a+.6*y)*Math.sin(PI*i/m)
    }
    add(at,w,.6+.5*rng());at+=len*(.8+.35*rng())+(rng()<.18?.5+rng():0)
   }
  }
 });
 // A running voice whose speed, brightness, loudness and place can all move.
 function runner(buffer,body=0){
  const src=ctx.createBufferSource(),low=ctx.createBiquadFilter(),g=ctx.createGain(),pan=ctx.createStereoPanner();
  src.buffer=buffer;src.loop=true;low.type='lowpass';low.Q.value=.6;g.gain.value=0;
  if(body){const k=ctx.createBiquadFilter();k.type='peaking';k.frequency.value=body;k.Q.value=.9;k.gain.value=10;src.connect(k);k.connect(low)}else src.connect(low);
  low.connect(g);g.connect(pan);pan.connect(master);src.start(0,rng());
  return {
   set(vol,rate,cut,x=0,tau=.09){
    const t=ctx.currentTime;g.gain.setTargetAtTime(vol,t,tau);src.playbackRate.setTargetAtTime(rate,t,tau);low.frequency.setTargetAtTime(cut,t,tau);pan.pan.setTargetAtTime(x,t,tau)
   },
   stop(){const t=ctx.currentTime;g.gain.setTargetAtTime(0,t,.07);src.stop(t+.5)}
  }
 }
 const place=(x,z)=>{const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);return [d,(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.sqrt(d*d+4)]};
 const slots=new Map();let clicks=null,crowd=null,lastTick=0,lastStep=0,lastBell='',bark=0,rumble=0,notes=0,beat=0;
 const squeal=bed(null,1080,15),whine=bed('triangle',220),whistle=bed('sine',440),chain=bed(null,2700,1.4),water=bed(null,1900,.7),town=bed(null,120,.6);
 // Your own machine and the three closest others.
 function engines(outside){
  const now=ctx.currentTime,want=[];
  if(driving)want.push([-1,driving]);
  if(outside>.08&&!below&&!inBass)for(const group of [fleet,riders,ypd.cars,shuttleBuses])for(const c of group){
   if(c===driving||c.parked||c.wreck)continue;
   const d=(c.x-player.x)**2+(c.z-player.z)**2;if(d<46*46)want.push([d,c])
  }
  want.sort((a,b)=>a[0]-b[0]);want.length=Math.min(want.length,driving?4:3);
  for(const [c,q] of slots)if(!want.some(w=>w[1]===c)){q.voice.stop();slots.delete(c)}
  for(const [,c] of want){
   const mine=c===driving,k=engineKind(c),E=engineKinds[k];
   let q=slots.get(c);if(!q)slots.set(c,q={voice:runner(exhaust(k),E.body),rpm:E.idle,gear:0,s:c.s||0,gas:0,far:0});
   const v=Math.abs(mine?player.s:c.s||0),pull=mine?+!!(keys.KeyW||keys.KeyS||joystick[1]<-.1):clamp((v-q.s)*4+.25,0,1);
   const [d,pan]=mine?[0,0]:place(c.x,c.z);
   const [rpm,gear]=engineRpm(k,v,mine?c.motor?34:carPower(c)[0]:c.motor?16:c.next?15:19*(carStyle(c).pace||1),mine);
   if(gear!==q.gear){q.gear=gear;if(mine&&gear&&k==='sport'&&pull)hit(null,300,110,.1,.1,0)}
   q.gas+=(pull-q.gas)*.35;q.rpm+=(rpm*(mine&&!v&&pull?1.6:1)-q.rpm)*.42;
   // Passing vehicles drop in pitch as they go by.
   const away=q.far&&!mine?clamp((d-q.far)/Math.max(.02,now-q.at),-30,30):0;q.far=d;q.at=now;q.s=v;
   const near=mine?1:outside*(1-Math.min(1,d/46))**1.7,shut=mine&&!c.motor&&first?.6:1;
   q.voice.set(E.level*near*shut*(.5+.5*q.gas+.0045*Math.min(v,40)),q.rpm/engineBase*343/(343+away),(E.cut+E.open*(.25+.75*q.gas)*Math.min(1,q.rpm/E.shift+.2))*(mine?1:.45+.55*near),pan);
   // A bus lets the air out of its brakes when it stops.
   if(c.next&&v<.3&&q.moving){q.moving=false;hit(null,4200,1500,.1*near,.62,pan,.1)}else if(v>2)q.moving=true
  }
  // Tires cry when they slide or lock.
  const v=Math.abs(player.s),slide=driving&&!driving.motor?Math.max(0,Math.abs(driving.slip||0)-.16)*2.2:0,lock=driving?.brake&&v>9?.55:0,cry=clamp(Math.max(slide,lock)*(v>4?1:0),0,1);
  squeal(.34*cry*(snowfall||weather===2?.25:1),980+v*11+70*Math.sin(now*17),0,.05)
 }
 function wheels(){
  const v=Math.abs(player.s),on=mode===1&&!menu&&!sequence,bike=on&&!scoot,push=!!(keys.KeyW||joystick[1]<-.1);
  if(bike&&!clicks)clicks=runner(ratchet());
  // Coasting ticks, pedaling whirs.
  clicks?.set(bike&&!push&&v>.4?.15:0,clamp(v/5.2,.05,3),6500,0,.05);
  chain(bike&&push&&v>.4?.05+.018*Math.sin(phase*2):0,2300+v*70,0,.06);
  const e=on&&scoot?Math.min(1,v/2):0;
  whine(e*(push?.036:.017),150+v*58,0,.06);whistle(e*(push?.015:.007),302+v*117,0,.06)
 }
 function people(outside,inside){
  const now=ctx.currentTime;let talk=0,side=0;
  if(outside>.5&&weather!==2)for(const q of lifePeople){
   const kind=q.group?.kind;if(!['chat','picnic','tour','photo','meet'].includes(kind))continue;
   const [d,x]=place(q.x,q.z);if(d<17){const w=(1-d/17)**2;talk+=w;side+=w*x}
  }
  const dining=inside&&typeof diningHere==='function'&&diningHere(),loud=dining?.2:Math.min(.3,.16*talk);
  if(loud>.004&&!crowd)crowd=runner(chatter());
  crowd?.set(loud,1,dining?2100:2900,talk&&!dining?side/talk:0,.4);
  // A guitar on the path: slow broken chords, over and over.
  const song=outside>.5&&weather!==2&&(campusSky?.night||0)<.6&&lifeScenes.find(q=>q.kind==='busk');
  if(song&&!song.members?.get(song.seed)?.hit){
   const [d,x]=place(song.x,song.z);
   while(d<34&&notes<now+.12){
    if(notes<now-.3)notes=now;
    const bar=Math.floor(beat/8)%4,chord=[[0,7,12,16],[-3,4,9,12],[-7,0,5,9],[-5,2,7,11]][bar],k=[0,2,1,3,2,1,3,2][beat%8],f=196*2**(chord[k]/12),v=.085*(1-d/34)**1.6*(beat%8?.8:1.1);
    hit('triangle',f,f*.999,v,.95,x,Math.max(0,notes-now));hit('sine',f*2,f*1.998,v*.4,.5,x,Math.max(0,notes-now));beat++;notes+=.235
   }
  }
  // Steps of the closest passer-by.
  if(outside>.5){
   let best=null,gap=8;for(const w of nearPeople){const d=Math.sqrt(w.distance);if(w.trip&&!w.halted&&!w.hit&&d<gap){gap=d;best=w}}
   const step=best?Math.floor(best.trip.cycle/PI):0;
   if(best&&step!==lastStep){const [d,x]=place(best.x,best.z);hit(null,900+rng()*300,220,.075*(1-d/8),.12,x)}
   lastStep=step
  }
  // Handsome Dan has opinions.
  const dan=campusPeople()[0];
  if(dan&&now>bark&&outside>.5&&!danActive()){
   const [d,x]=place(dan.x,dan.z);bark=now+9+rng()*14;
   if(d<16)for(const t of rng()<.5?[0]:[0,.27]){hit('sawtooth',330,170,.075*(1-d/18),.13,x,t);hit(null,820,420,.13*(1-d/18),.12,x,t)}
  }
 }
 function town_(outside){
  const now=ctx.currentTime,p=player;
  town(outside>.5?.05*(1-.45*(campusSky?.night||0)):0,115+18*Math.sin(now*.21),0,.5);
  // Water at the Women's Table.
  const [d,x]=place(...roseCenter),w=outside>.5?Math.max(0,1-d/19)**2:0;
  water(.085*w,1800+260*Math.sin(now*5.1)+190*Math.sin(now*8.7),x,.12);
  if(w>.05&&rng()<.4)hit('sine',620+rng()*900,1100+rng()*900,.012*w,.07,x);
  // Walk signals: a slow tick to find the button, a fast one to go.
  if(outside>.5&&mode!==2){
   let best=null,gap=19;
   for(const light of trafficLights){if(Math.abs(light.x-p.x)>40||Math.abs(light.z-p.z)>40)continue;for(const h of light.heads)if(h.walk){const q=Math.hypot(h.x-p.x,h.z-p.z);if(q<gap){gap=q;best=[light,h]}}}
   if(best){
    const go=walkOpen(best[0],best[1].phase);
    if(now-lastTick>(go?.12:1)){lastTick=now;hit('square',go?1180:880,go?1150:860,(go?.02:.012)*(1-gap/19),.035,place(best[1].x,best[1].z)[1])}
   }
  }
  // Harkness Tower strikes the hour.
  const label=campusSky?.label||'';
  if(label!==lastBell){
   if(lastBell&&/:00/.test(label)&&!peal.inside){
    const s=sites[0],[far,side]=place(s[1],s[2]),vol=.16*outside/(1+far/170);
    for(let i=0,n=parseInt(label)||12;i<n;i++)for(const [r,g,l] of [[.5,.5,3.4],[1,1,2.6],[1.19,.55,1.9],[1.5,.4,1.5],[2,.6,1.2],[2.74,.25,.7]])hit('sine',196*r,195.6*r,vol*g,l,side*.7,i*2.5)
   }
   lastBell=label
  }
  if(weather===2&&!snowfall&&now>rumble){if(rumble){hit(null,95,42,.3*Math.max(.3,outside),2.8,rng()-.5);hit(null,60,34,.3*Math.max(.3,outside),3.6,rng()-.5,.35)}rumble=now+25+rng()*45}
 }
 return {
  update(outside,inside){engines(outside);wheels();people(outside,inside);town_(outside)},
  door(open){hit(null,2700,1500,.055,.045,.1);hit(null,open?420:260,open?210:95,open?.09:.17,open?.2:.17,.1,open?.03:.2);if(open)hit('sawtooth',150,215,.006,.5,.1,.05)},
  land(speed){const k=clamp(speed/9,.15,1);hit('sine',115,48,.15*k,.16,0);hit(null,700,190,.17*k,.15,0,.01)},
  bell(){for(const t of [0,.17])for(const [f,g] of [[2350,.06],[3890,.03],[5600,.012]])hit('sine',f,f*.998,g,.65,.1,t)}
 }
}

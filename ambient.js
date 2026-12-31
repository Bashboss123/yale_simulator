// Campus soundscape. Keep the score and the world on independent mixer buses.
// Spatial queries run at 10 Hz; footfalls follow actual avatar stride.
let ambientOn=true,ambientMix=null;
try{ambientOn=localStorage.yaleAmbient!=='off'}catch{}
function ambientToggle(){
 ambientOn=!ambientOn;
 try{localStorage.yaleAmbient=ambientOn?'on':'off'}catch{}
 if(ambientOn)ambientStart();
 else if(ambientMix)ambientMix.level(0);
 toast('Ambient sounds · '+(ambientOn?'On':'Off'))
}
function ambientStart(){
 if(!ambientOn||typeof window==='undefined'||typeof AudioContext==='undefined')return;
 try{
  if(!ambientMix){
   const ctx=musicCtx||new AudioContext();
   if(!ctx.createBuffer||!ctx.createStereoPanner)return;
   ambientMix=campusMixer(ctx);
   document.addEventListener('visibilitychange',()=>{
    if(document.hidden)ambientMix.level(0);
    else if(ambientOn)ambientStart()
   })
  }
  if(ambientMix.ctx.state==='suspended')ambientMix.ctx.resume().catch(()=>{});
  ambientMix.level(1)
 }catch{ambientOn=false}
}
function ambientTick(){
 if(ambientOn&&ambientMix&&started&&!document.hidden&&ambientMix.ctx.state==='running')ambientMix.update()
}
function campusMixer(ctx){
 const master=ctx.createGain(),early=ctx.createDelay(.25),late=ctx.createDelay(.25),reflection=ctx.createGain();
 master.gain.value=reflection.gain.value=0;master.connect(ctx.destination);
 early.delayTime.value=.048;late.delayTime.value=.067;
 early.connect(reflection);early.connect(late);late.connect(reflection);reflection.connect(master);
 const rng=Math.random,buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=rng()*2-1;
 function source(note,f,q){
  if(note){const o=ctx.createOscillator();o.type=note;o.frequency.value=f;return [o,o]}
  const o=ctx.createBufferSource(),band=ctx.createBiquadFilter();
  o.buffer=buffer;o.loop=true;band.type='bandpass';band.frequency.value=f;band.Q.value=q;o.connect(band);return [o,band]
 }
 function voice(note,f,q,pan){
  const [src,filter]=source(note,f,q),gain=ctx.createGain(),stereo=ctx.createStereoPanner();
  gain.gain.value=0;stereo.pan.value=pan;filter.connect(gain);gain.connect(stereo);stereo.connect(master);
  return {src,g:gain.gain,f:filter.frequency,p:stereo.pan,stereo}
 }
 function bed(note,f,q,pan=0){
  const v=voice(note,f,q,pan);
  v.src.start(0,note?0:rng()*2);
  return (vol,hz,x=pan,tau=.16)=>{
   const now=ctx.currentTime;
   v.g.setTargetAtTime(vol,now,tau);v.f.setTargetAtTime(hz,now,tau);v.p.setTargetAtTime(x,now,tau)
  }
 }
 function hit(note,f,end,vol,duration,pan,offset=0,q=.85){
  const v=voice(note,f,q,pan),t=ctx.currentTime+offset;
  v.g.setValueAtTime(0,t);v.g.linearRampToValueAtTime(vol,t+.008);
  v.g.exponentialRampToValueAtTime(.00001,t+duration);
  v.f.exponentialRampToValueAtTime(end,t+duration*.68);
  v.stereo.connect(early);v.src.start(t,note?0:rng()*2);v.src.stop(t+duration+.01)
 }
 const air=bed(null,260,.75,-.35),leaves=bed(null,1100,.8,.52),rain=bed(null,3000,.52);
 const tires=bed(null,630,.7),machines=machineSounds(ctx,master,buffer,hit,bed),siren=bed('triangle',750);
 let next=0,call=0,roomTime=0,paces=0,lastStep=0,inside=false,soft=false,wet=false;
 function update(){
  const now=ctx.currentTime,p=player,speed=Math.abs(p.s),suite=typeof dorm!=='undefined'&&dorm;
  if(suite&&!menu)paces+=speed*Math.min(.09,now-roomTime)/.88;
  roomTime=now;
  const step=Math.floor(suite?paces:phase/Math.PI);
  if(step>lastStep&&step-lastStep===1&&!mode&&!menu&&!sequence&&!resting&&!duel){
   const paw=typeof danActive==='function'&&danActive(),pan=step%2?.15:-.15;
   const volume=(paw?.53:1)*(soft?.65:1)*(speed>3?1.24:1)*(.87+.24*rng());
   // Grass gives under a foot and brushes past it.
   const lawn=!inside&&!wet&&!paw&&!below&&(pavingLeft.length>0||!pavedAt(p.x,p.z))&&!p.rooftop&&!perched;
   hit(null,soft||lawn?485:860+rng()*340,190,(lawn?.12:.19)*volume,.15,pan);if(lawn)hit(null,3600,2100,.035*volume,.13,pan,.02);
   hit('sine',paw?206:130+rng()*27,65,.043*volume,.092,pan,.012);
   hit(null,wet?3300:1900,620,(wet?.106:.049)*volume,.107,pan,.046);
   if(paw)hit(null,1250,510,.068,.085,-pan,.076)
  }
  lastStep=step;
  if(now<next)return;next=now+.06;
  const room=smlHere(),venue=!mode&&hallAt(p.x,p.z);
  inside=!!suite||!!(!mode&&!p.rooftop&&(venue||inBass||sciAway||sci&&sciInside(p.x,p.z)||below||peal.inside||duel||cryptRoom()||bkUp||
   campusActive&&((room>=0&&room!==12)||beineckePass(p.x,p.z)>0||dcRoomPass(p.x,p.z)>0)));
  const outside=inside?.095:mode===2?1/(1+p.h*.028):1;
  const dark=(campusSky?.night||0)>.58,storm=weather===2;
  wet=storm&&!snowfall&&!inside;soft=inside&&(suite||inBass||room===3||room===8)||storm&&snowfall&&!inside;
  reflection.gain.setTargetAtTime(inside?(soft?.085:venue||room===0?.29:.18):.015,now,.22);
  const gust=1+.2*Math.sin(now*.58)+.12*Math.sin(now*1.27);
  air((inside?.043:.087)*gust+Math.min(.14,speed*.003),gust*(inside?185:storm?385:235));
  leaves(outside*(dark?.012:.029)*gust,1100*gust);
  rain(storm&&!snowfall?.073*outside:0,inside?730:2850);
  let car=driving,d2=42*42,pan=0;
  if(!car&&outside>.1)for(const group of [fleet,riders])for(const c of group){
   if(c.parked||!c.s)continue;
   const dx=c.x-p.x,dz=c.z-p.z,d=dx*dx+dz*dz;
   if(d>=d2)continue;
   d2=d;car=c;pan=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.sqrt(d+3)
  }
  const volume=driving?1:car?outside*(1-Math.sqrt(d2)/42)**2:0;
  const v=driving?speed:Math.abs(car?.s||0);
  machines.update(outside,inside);
  tires(roadHush*volume*Math.min(v*.005,.083)+(mode===1?Math.min(.05,speed*.006):0),wet?1730:590+v*24,pan);
  const alarm=typeof ypd!=='undefined'?Math.max(ypd.siren||0,...friendPatrols.map(c=>c.hot?clamp(1-Math.hypot(c.x-player.x,c.z-player.z)/100,0,1):0)):0;
  siren(.034*alarm*outside,830+260*Math.sin(now*3.1),0,.058);
  if(now<call||menu)return;
  call=now+3+rng()*8;
  const x=rng()*1.7-.85;
  if(inside){
   if(!suite&&((venue&&!venue.music)||(typeof diningHere==='function'&&diningHere()))){
    for(let i=0;i<3;i++)hit('sine',1370+i*510,1340+i*510,.012,.24,x,i*.048)
   }else if(room>=0||inBass||sciAway||bkUp){
    hit(null,1550,2750,.024,.34,x);hit(null,2590,670,.021,.39,x,.15)
   }
  }else if(!storm&&mode!==2){
   const pitch=(dark?4100:2100)+rng()*530;
   for(let i=0;i<(dark?5:3);i++){
    const f=pitch*(dark?1:1+.21*Math.sin(i*1.8));
    hit('sine',f,f*(dark?.99:i===1?.73:1.27),dark?.004:.009,dark?.066:.19,x,i*(dark?.09:.18))
   }
  }
 }
 function crash(force){
  const gain=clamp(force/20,.15,1);
  hit('sine',124,40,.23*gain,.24,0);
  hit(null,950,130,.27*gain,.21,0);
  if(force>8)hit(null,4200,1100,.12*gain,.34,.1,.04)
 }
 const step=[0,2,4,7,9,12,14,16];
 const ding=n=>{hit('sine',880*2**(step[n]/12),880*2**(step[n]/12),.075,.2,0);hit('sine',1760*2**(step[n]/12),1760*2**(step[n]/12),.028,.13,0)};
 const whoosh=()=>hit(null,700,1700,.09,.2,0);
 const cheer=()=>[0,2,3,5].forEach((n,i)=>hit('triangle',660*2**(step[n]/12),660*2**(step[n]/12),.085,.3,0,i*.07));
 // A whistle, then the crowd: a swell of voices and a rising chord, or a groan.
 const goal=glad=>{
  for(const f of [2280,2430])for(let i=0;i<2;i++)hit('sine',f,f*1.01,.022,i?.55:.2,0,i*.2);
  for(let i=0;i<12;i++)hit(null,(glad?620:380)+rng()*(glad?900:260),glad?700:230,glad?.075:.05,glad?1.25:.9,rng()*1.4-.7,.12+i*(glad?.17:.07),1.6);
  (glad?[0,4,7,12,16]:[3,0,-4]).forEach((n,i)=>{const f=(glad?392:262)*2**(n/12);hit('triangle',f,glad?f:f*.94,.07,glad&&i===4?1.3:.42,0,.3+i*(glad?.12:.24))})
 };
 function honk(c){
  const dx=c.x-player.x,dz=c.z-player.z,d=Math.hypot(dx,dz);
  const pan=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(1,d),base=380+12*(c.id%5),t=ctx.currentTime;
  const length=c.s>6?1.35:1.05;
  for(const [ratio,level] of [[1,.082],[1.22,.067],[2,.025],[2.44,.022]]){
   const v=voice('triangle',base*ratio,1,pan),amp=level*6/(4+d);
   v.g.setValueAtTime(0,t);v.g.linearRampToValueAtTime(amp,t+.014);v.g.linearRampToValueAtTime(amp*.86,t+length);
   v.g.exponentialRampToValueAtTime(.00001,t+length+.074);v.stereo.connect(early);v.src.start(t);v.src.stop(t+length+.08)
  }
 }
 return {ctx,update,door:machines.door,land:machines.land,bell:machines.bell,crash,honk,ding,whoosh,cheer,goal,level:n=>master.gain.setTargetAtTime(n,ctx.currentTime,.055)}
}

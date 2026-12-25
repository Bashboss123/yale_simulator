// Original slow electric piano loop, with a sparse upper line and soft bass.
let musicOn=true,musicCtx=null,musicBus=null,musicNext=0,musicBeat=0;
try{musicOn=localStorage.yaleMusic!=='off'}catch{}
function musicLabel(){
 $('soundtrack').textContent=musicOn?'♫ On':'♫ Off';
 $('soundtrack').setAttribute('aria-pressed',musicOn)
}
function musicStart(){
 musicLabel();if(!musicOn||typeof window==='undefined'||typeof AudioContext==='undefined')return;
 try{
  if(!musicCtx){
   musicCtx=new AudioContext();musicBus=musicCtx.createGain();musicBus.gain.value=0;musicBus.connect(musicCtx.destination)
  }
  if(musicCtx.state==='suspended')musicCtx.resume().catch(()=>{});
  musicBus.gain.setTargetAtTime(.19,musicCtx.currentTime,.32);
  musicTick()
 }catch{musicOn=false;musicLabel()}
}
function musicTick(){
 if(!musicCtx||!musicOn||!started||musicCtx.state!=='running')return;
 const ctx=musicCtx,t=ctx.currentTime;
 if(musicNext<t)musicNext=t+.04;
 if(musicNext>t+.38)return;
 const step=musicBeat%8,bar=Math.floor(musicBeat/8)%8;
 const chord=[[38,54,57,61,64],[35,54,57,62,66],[31,50,54,59,62],[33,52,55,59,62],[38,54,57,61,64],[42,52,57,61,64],[31,50,54,57,59],[33,49,55,59,64]][bar];
 const tone=(note,at,duration,amp)=>{
  const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440*2**((note-69)/12);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(amp,at+.09);
  g.gain.exponentialRampToValueAtTime(.0001,at+duration);
  o.connect(g);g.connect(musicBus);o.start(at);o.stop(at+duration+.02)
 };
 if(step===0)chord.forEach((n,i)=>tone(n,musicNext+i*.055,4.8,i?.12:.21));
 if(step===5)tone(chord[2],musicNext,2.65,.086);
 const note=[[76,73],[74,0],[71,69],[0,76],[78,76],[73,69],[71,74],[0,0]][bar][step===3?0:1];
 if((step===3||step===6)&&note){
  tone(note,musicNext,2.9,.092);tone(note+12,musicNext,.83,.012);tone(note,musicNext+.68,2.1,.024)
 }
 musicBeat++;musicNext+=60/136
}
$('soundtrack').onclick=()=>{
 musicOn=!musicOn;
 try{localStorage.yaleMusic=musicOn?'on':'off'}catch{}
 if(musicOn)musicStart();else{if(musicBus)musicBus.gain.setTargetAtTime(0,musicCtx.currentTime,.045);musicLabel()}
};

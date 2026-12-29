// The soundscape against a stand-in for the browser's audio, so every number that would
// reach a real speaker is checked.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s.replace('catch{ambientOn=false}','catch(err){throw err}')+`
const scores={starts:0,loud:0,buffers:0};
const param=heard=>({value:0,setTargetAtTime(...x){assert(x.every(Number.isFinite),x.join());this.value=x[0];if(heard)scores.loud=Math.max(scores.loud,x[0])},setValueAtTime(...x){assert(x.every(Number.isFinite))},linearRampToValueAtTime(...x){assert(x.every(Number.isFinite))},exponentialRampToValueAtTime(...x){assert(x.every(Number.isFinite)&&x[0]>0)}});
const node=()=>({Q:param(),gain:param(true),frequency:param(),pan:param(),delayTime:param(),playbackRate:param(),connect(){},start(){scores.starts++},stop(){}});
const ctx={sampleRate:48000,currentTime:0,state:'running',destination:{},createGain:node,createDelay:node,createBuffer(c,n){scores.buffers++;const v=new Float32Array(n);return {getChannelData:()=>v,v}},createOscillator:node,createStereoPanner:node,createBiquadFilter:node,createBufferSource:node};
initGL=()=>{};start();play();window=globalThis;document.addEventListener=()=>{};musicCtx=ctx;AudioContext=function(){};ambientOn=true;ambientMix=null;ambientStart();assert(ambientMix);
const run=(n,each)=>{for(let i=0;i<n;i++){ctx.currentTime+=1/60;time+=1/60;each?.(i);ambientTick()}};
const v=machineSounds(ctx,{},ctx.createBuffer(1,99),()=>{},()=>()=>{});assert(v.update&&v.door&&v.land&&v.bell);
// Engine speed climbs within a gear and drops at each change, for every kind of vehicle.
for(const k in engineKinds)for(const keen of [true,false]){
 let gear=0,rpm=0,drops=0;for(let s=0;s<=30;s+=.1){const [r,g]=engineRpm(k,s,30,keen);assert(Number.isFinite(r)&&r>=engineKinds[k].idle*.8&&r<=engineKinds[k].shift+1,k+r);if(g===gear)assert(r>=rpm-1e-6);else{assert(g===gear+1&&r<rpm);drops++}gear=g;rpm=r}
 assert(drops===4)
}
assert(new Set([{motor:true},{next:1},{kind:0},{kind:1},{kind:2},{kind:5}].map(engineKind)).size===6);
trafficStep=()=>{};const step=()=>{phase+=.08;player.s=2};
run(240,step);weather=2;run(120,step);weather=0;
const cars=fleet.slice(0,5);cars.forEach((c,i)=>{c.parked=false;c.wreck=null;c.s=6;c.x=player.x+4*i-8;c.z=player.z+9});
run(200,()=>cars.forEach(c=>c.x+=.05));
for(const c of [fleet[0],riders[0],{kind:5,id:3}]){driving=c;mode=3;keys={KeyW:true};run(240,i=>player.s=i/9);keys={};c.slip=.5;c.brake=true;run(60);c.slip=0;c.brake=false;driving=null}
mode=1;keys={KeyW:true};run(120,()=>{player.s=7;phase+=.1});keys={};run(60);scoot=scooters[0];keys={KeyW:true};run(120);scoot=null;keys={};mode=0;player.s=0;
[player.x,player.z]=roseCenter;run(60);
const h=trafficLights.flatMap(l=>l.heads).find(h=>h.walk);player.x=h.x+2;player.z=h.z;run(180);
campusSky={...campusSky,label:'11:59 AM'};run(8);campusSky={...campusSky,label:'12:00 PM'};const before=scores.starts;run(8);assert(scores.starts-before>=72,'twelve strokes '+(scores.starts-before));
ambientMix.door(true);ambientMix.door(false);ambientMix.land(6);ambientMix.bell();ambientMix.crash(12);ambientMix.honk(fleet[0]);
// No murmur of voices, beside a group of friends or anywhere else.
{while(lifeQueue.length)lifeQueue.shift()();const q=lifeScenes.find(q=>q.kind==='chat');player.x=q.x;player.z=q.z;cam=[q.x+2,ground(q.x,q.z)+1.6,q.z];lifePeople.length=0;batch=[];lifeGroup=q;lifeDraw.chat(q,1);lifeGroup=null;assert(lifePeople.length>1);const made=scores.buffers;run(120);assert.equal(scores.buffers,made,'a new loop beside people talking')}
// The driver's own engine at full throttle stays below the footsteps and the horn.
{scores.loud=0;driving=fleet.find(c=>carStyle(c).sport);mode=3;keys={KeyW:true};run(240,i=>player.s=i/7);keys={};driving=null;mode=0;player.s=0;console.log('loudest engine',scores.loud.toFixed(3));assert(scores.loud<.26)}
inBass=true;run(60);inBass=false;ambientToggle();ambientToggle();
console.log(scores);assert(scores.starts>150&&scores.buffers>=6)
`,context);
console.log('PASS engines, tires, bicycles, scooters, water, signals, bells and footsteps give valid sound');

const vm=require('vm'),assert=require('assert'),fs=require('fs');
const scores={starts:0},param={setTargetAtTime(...x){assert(x.every(Number.isFinite))},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(...x){assert(x.every(Number.isFinite))}};
const node=()=>({Q:param,gain:param,frequency:param,pan:param,delayTime:param,connect(){},start(){scores.starts++},stop(){}});
const ctx={sampleRate:48000,currentTime:0,state:'running',createGain:node,createDelay:node,createBuffer(){return {getChannelData:()=>new Float32Array(48000)}},createOscillator:node,createStereoPanner:node,createBiquadFilter:node,createBufferSource:node};
const g={musicCtx:ctx,window:{},document:{addEventListener(){}},AudioContext:function(){},localStorage:{},toast(){},mode:0,menu:null,started:true,phase:0,sequence:null,resting:null,duel:null,smlHere:()=>-1,hallAt:()=>null,inBass:false,sciAway:false,sci:null,below:false,peal:{},cryptRoom:()=>false,bkUp:false,campusActive:false,weather:0,snowfall:false,campusSky:{night:0},driving:null,fleet:[{s:3,x:7,z:4}],riders:[],yaw:.2,player:{s:2,x:0,z:0,h:0}};
vm.runInNewContext(fs.readFileSync('ambient.js','utf8').replace('catch{ambientOn=false}','catch(err){throw err}')+`
ambientStart();for(let i=0;i<1200;i++){phase+=.08;musicCtx.currentTime=i/60;ambientTick();if(i===100)weather=2;if(i===200)driving={motor:true};if(i===600)inBass=true}
ambientToggle();ambientToggle();`,g);
console.log(scores);assert(scores.starts>75)

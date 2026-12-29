const assert=require('node:assert/strict'),fs=require('fs');
const PI=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),player={},menu=false,toast=()=>{};
let heading,look,phase,armLength;
// This test times the players, not the celebration.
const goalLength=1.35,goalStep=()=>{},goalHush=()=>{},goalScored=()=>{},goalScorer=()=>({}),bbTouched=()=>{},bbParty=()=>null;
eval(fs.readFileSync('bladder.js','utf8')+`
for(const fps of [20,60,120]){
 ballStart();
 let crowded=0,total=0,max=0,kicks=0;
 for(let i=0;i<120*fps&&!bb.result;i++){
  ballTick(1/fps);
  if(bb.wait)continue;
  const count=bb.bots.filter(o=>Math.hypot(o.r-bb.ball.r,o.f-bb.ball.f)<3).length;
  if(count>=3)crowded++;
  if(bb.free===.47)kicks++;
  max=Math.max(max,count);total++;
  assert(bb.bots.every(p=>Number.isFinite(p.a+p.r+p.f)));
 }
 console.log({fps,crowded,total,max,kicks,score:bb.result});
 assert(crowded/total<.01&&kicks>2);
 ballStart();Object.assign(player,bbWorld(0,-2));ballTick(1/fps);
 assert.equal(bb.bluePress,-1);ballKick();
 for(let k=0;k<fps*.4;k++)ballTick(1/fps);
 assert(bb.ball.f>4);
}
`)

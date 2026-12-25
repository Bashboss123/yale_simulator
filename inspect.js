// An opt-in local developer console. Coordinates use the uploaded Yale map origin.
// This build does not send snapshots, events or performance data anywhere.
function installInspection(){
 if(!location.search.includes('inspect=1'))return;
 const step=(frames=1)=>{
  const n=clamp(Math.round(frames),1,300);
  for(let i=0;i<n;i++){time+=1/30;tick(1/30);render()}
  hud()
 };
 globalThis.toolkit={
  get info(){return {buildings:buildings.length,trees:trees.length,chunks:parts.length,
   staticTriangles:parts.reduce((sum,m)=>sum+m.n/3,0),gates:collegeGates.map(g=>g.name),
   ...frameMetrics}},
  step,
  gate(name){const g=collegeGates.find(g=>gateMatch(g,String(name)));if(!g)throw Error('Unknown gate');
   play();jumpGate(g);step(2);return g.name},
  go(x,z){
   if(!Number.isFinite(x+z))throw Error('Use finite offsets in metres');
   play();choose(0);resetMotion();const [u,v]=campusXY(x,z);
   [player.x,player.z]=clearPoint(clamp(u,28-R,R-28),clamp(v,28-R,R-28));step(2);
   return [player.x-campusOrigin[0],ground(player.x,player.z),player.z-campusOrigin[1]]
  },
  look(a,p=0){if(!Number.isFinite(a+p))return;heading=a;look=clamp(p,-1.48,1.36);step(2)},
  bench(frames=30){
   const samples=[],pixel=new Uint8Array(4);
   for(let i=0;i<clamp(Math.round(frames)||30,1,180)+4;i++){
    let t=performance.now();step();
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    if(i>=4)samples.push(performance.now()-t)
   }
   samples.sort((a,b)=>a-b);
   const pct=q=>+samples[Math.floor(q*samples.length)].toFixed(2);
   return {medianMs:pct(.5),p90Ms:pct(.9),...frameMetrics,glError:gl.getError()}
  },
  snap(name='campus'){
   render();
   const a=document.createElement('a');a.href=view.toDataURL('image/png');
   a.download=String(name).replace(/[^a-zA-Z0-9_-]/g,'_')+'.png';a.click()
  }
 }
}

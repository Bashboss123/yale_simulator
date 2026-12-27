// Shadows that move by themselves: clouds drifting over the campus by day, and
// people passing under the street lamps after dark. The sun's own shadows are in
// atmosphere.js.
const standing=[],walkerData=new Float32Array(24);let cloudShade=0,walkerCount=0;
const cloudDrift=[0,0];
function noteWalker(x,y,z,h){standing.push([x,y,z,h])}
// Clouds are only felt outdoors, in sunshine. The change eases in, so a door never makes the light jump.
function shadeTick(dt,indoors){
 const want=indoors||weather>=1||graphicsMode===0?0:campusSky.strength*(1-campusSky.night)*(1-weather*.6);
 cloudShade+=(want-cloudShade)*Math.min(1,dt*2.2);
 cloudDrift[0]=time*.0105%4096;cloudDrift[1]=time*.0046%4096
}
// The six people nearest the camera cast lamp shadows.
function gatherWalkers(){
 walkerCount=0;
 if(campusSky.night<.05||graphicsMode===0||!standing.length)return walkerData;
 const near=standing.map(w=>[(w[0]-cam[0])**2+(w[2]-cam[2])**2,w]).filter(w=>w[0]<900).sort((a,b)=>a[0]-b[0]).slice(0,6);
 near.forEach(([,w],i)=>walkerData.set(w,i*4));walkerCount=near.length;return walkerData
}

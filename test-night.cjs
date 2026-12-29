// The map of lamplight, the headlights and the warm low sun.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
const lamp=[...obstacleCells.values()].flat().find(o=>o.kind==='lamp'),y=Math.round(ground(lamp.x,lamp.z));
const list=glowSources(lamp.x,lamp.z);assert(list.length&&list.every(q=>q.every(Number.isFinite)));
const at=(x,z)=>{const n=glowCells,i=Math.floor((x-lamp.x)/glowReach*n+n/2),j=Math.floor((z-lamp.z)/glowReach*n+n/2);return [...glowPixels.slice((j*n+i)*4,(j*n+i)*4+4)]};
fillGlow([[lamp.x,y+4,lamp.z,1]],lamp.x,lamp.z,y);
const near=at(lamp.x+1,lamp.z+1),mid=at(lamp.x+7,lamp.z),far=at(lamp.x+25,lamp.z);
assert(near[0]>150&&near[0]>mid[0]&&mid[0]>8&&far[0]===0,[near,mid,far].join('|'));
assert(mid[1]<60&&Math.abs(mid[2]-128)<16,'light comes from the lamp');assert(Math.abs((mid[3]-128)/2-4)<=.5);
{const before=list.length;lamp.broken=true;assert.equal(glowSources(lamp.x,lamp.z).length,before-1);lamp.broken=false}
cam=[fleet[0].x,2,fleet[0].z];dir=[0,0,-1];fleet.slice(0,9).forEach((c,i)=>{c.parked=false;c.wreck=null;c.x=cam[0]+i*3;c.z=cam[2]-5});gatherBeams();
assert(beamCount===6&&beamData.every(Number.isFinite)&&beamAim.every(Number.isFinite));fleet.forEach(c=>c.parked=true);riders.length=ypd.cars.length=shuttleBuses.length=0;gatherBeams();assert.equal(beamCount,0);
// Low sun is redder than high sun, and the sky colors never jump.
{let last=null,warm=[];for(let m=0;m<1440;m++){const q=solarSky(Date.UTC(2026,5,21)+m*6e4),v=[...q.sun,...q.zen,...q.fog];if(last)v.forEach((c,i)=>assert(Math.abs(c-last[i])<.05));last=v;warm.push([q.alt,q.sun[0]/q.sun[2]])}
const ratio=a=>warm.reduce((p,q)=>Math.abs(q[0]-a)<Math.abs(p[0]-a)?q:p)[1];assert(ratio(5)>ratio(12)&&ratio(12)>ratio(40))}
console.log('PASS lamplight map, headlights and low sun')
`,context)

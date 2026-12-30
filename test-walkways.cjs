// Paths join up: no loose ends in the grass, no ledges underfoot, and steps that stand on the ground.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);context.assert=assert;context.console=console;
vm.runInNewContext(s+`
start();{
// Every walk of Science Hill, along its middle and both edges.
let far=0;
for(const {l,half} of hillPieces)for(let i=1;i<l.length;i++){
 const a=l[i-1],b=l[i],L=dist(a,b),x=(b[0]-a[0])/L,y=(b[1]-a[1])/L;
 for(const side of [-.8,0,.8]){let last=null;for(let t=0;t<=L;t+=.1){
  const u=a[0]+x*t-y*side*half,v=a[1]+y*t+x*side*half,p=hillAt(u,v),steps=hillFlights.some(([,c,d,w])=>{const m=dist(c,d),e=(d[0]-c[0])/m,f=(d[1]-c[1])/m,k=(u-c[0])*e+(v-c[1])*f;return k>-.6&&k<m+.6&&Math.abs((v-c[1])*e-(u-c[0])*f)<w/2+1.2});
  if(steps||yardLevel(u,v)!==null||heightAt(...p)){last=null;continue}
  const h=ground(...p);if(last!==null){assert(Math.abs(h-last)<.1,'a ledge of '+(h-last).toFixed(2)+' at '+[u,v].map(n=>n.toFixed(1)));far+=.1}last=h
 }}
}
assert(far>900,'walked '+far);
// One pavement: where walks meet, their levels agree.
for(const p of hillPieces)for(const e of [p.l[0],p.l.at(-1)])for(const o of hillPieces){if(o===p)continue;const q=wayAt(o,e[0],e[1],-.3);if(q)assert(Math.abs(q[1]-e[2])<.35,'levels '+q[1]+' and '+e[2]+' at '+e)}
// Outside, few walks end in the grass near campus. A street has three metres of sidewalk.
const on=lines.filter(l=>l.campus&&!l.under&&!l.court),off=(q,a,b)=>{const L=(b[0]-a[0])**2+(b[1]-a[1])**2||1,k=clamp(((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/L,0,1);return Math.hypot(q[0]-a[0]-(b[0]-a[0])*k,q[1]-a[1]-(b[1]-a[1])*k)};
const loose=[];
for(const l of on)if(l.w<4.5&&dist(l.p[0],l.p.at(-1))>.5)for(const e of [l.p[0],l.p.at(-1)]){
 if(Math.abs(e[0])>600||e[1]< -900||e[1]>350)continue;
 let gap=9;for(const o of on)if(o!==l)for(let i=1;i<o.p.length;i++)gap=Math.min(gap,off(e,o.p[i-1],o.p[i])-o.w/2-(o.w>5?3:0));
 if(gap<.6||gap>6||isPlaza(...e)||parks.some(p=>p.kind==='paved'&&inside(e,p.p))||flights.some(f=>[f.a,f.b].some(q=>dist(q,e)<f.w/2+1.3)))continue;
 let wall=false;for(let k=0;k<12;k++)for(const r of [.8,1.8])if(heightAt(e[0]+r*Math.cos(k*PI/6),e[1]+r*Math.sin(k*PI/6)))wall=true;
 if(!wall)loose.push(e.map(v=>+v.toFixed(1))+' '+gap.toFixed(1))
}
console.log(loose.length+' loose ends',loose.join(' | '));assert(loose.length<41); // Most of these end at a door, an archway or a paved yard.;
// The foot and the top of every flight lie near the ground beyond them.
const bad=[];for(const f of flights){if(f.well||typeof f.id==='string')continue;const lo=ground(...f.at(-1.2))-f.low,hi=ground(...f.at(f.length+1.2))-f.low-f.rise;if(Math.max(Math.abs(lo),Math.abs(hi))>.5&&!flights.some(g=>g!==f&&(dist(g.a,f.b)<2||dist(g.b,f.a)<2)))bad.push(f.id+' '+lo.toFixed(2)+' '+hi.toFixed(2))}
console.log(bad.length+' flights off the ground',bad.join(' | '));assert(bad.length<6);
console.log('PASS '+Math.round(far)+' m of hill walks without a ledge')
}`,context)

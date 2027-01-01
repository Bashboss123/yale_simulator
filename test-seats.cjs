// Whoever sits down has the back of the seat behind them, on benches, lawn chairs, café chairs,
// and the chairs of every room, and the same goes for the people already sitting there.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
const cells=new Map(),plainQuad=quad,cellOf=(x,z)=>Math.floor(x)*65536+Math.floor(z);let noted=0;
quad=function(a,b,c,d,...r){
 const x=(a[0]+b[0]+c[0]+d[0])/4,y=(a[1]+b[1]+c[1]+d[1])/4,z=(a[2]+b[2]+c[2]+d[2])/4;
 if(Math.abs(a[0]-c[0])+Math.abs(a[2]-c[2])<5){const k=cellOf(x,z);let l=cells.get(k);if(!l)cells.set(k,l=[]);for(const t of [0,.25,.5,.75,1])l.push((a[0]+d[0])/2*(1-t)+(b[0]+c[0])/2*t,(a[1]+d[1])/2*(1-t)+(b[1]+c[1])/2*t,(a[2]+d[2])/2*(1-t)+(b[2]+c[2])/2*t,x,y,z);noted++}
 return plainQuad(a,b,c,d,...r)
};
// Points of a back rest before and behind a sitter who looks along "a" from a seat "y" high.
function rest(x,z,a,y,low=.3){
 const S=Math.sin(a),C=-Math.cos(a);let front=0,behind=0;
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=cells.get(cellOf(x+i,z+j))||[];
  for(let k=0;k<l.length;k+=3){const u=l[k]-x,v=l[k+2]-z,h=l[k+1]-y,f=u*S+v*C,r=Math.abs(u*C-v*S);if(r>.24||h<.1||h>.56)continue;if(h>low&&f>.12&&f<.36)front++;else if(f<-.16&&f>-.5)behind++}}
 return [front,behind]
}
const wrong=(f,b)=>f>6&&b<f*.5,tally={};
function check(kind,x,z,a,y,also){const [f,b]=rest(x,z,a,y,kind==='outdoors 0.7'?.2:.3),t=tally[kind]||=[0,0,[]];t[0]++;if(b>2)t[1]++;if(wrong(f,b))t[2].push([x,z,a,y,f,b,also||''].map(v=>+v?+(+v).toFixed(2):v).join(' '))}
initGL=()=>{};start();play();
for(const b of seats)check('outdoors '+b.w,b.x,b.z,Math.atan2(b.s,b.c),b.y+b.h);
for(const m of cast)if(m.sit&&Number.isFinite(m.x))check('people sitting',m.x,m.z,m.a,(m.y??ground(m.x,m.z))+m.sit,m.job);
for(const h of [typeof dcHall==='undefined'?null:dcHall,sci?.steep].filter(h=>h?.seats))for(const b of h.seats)check('tables of '+(h.name||'Steep'),b.x,b.z,b.a,(b.y??0)+b.h);
for(const door of academicDoors.concat(typeof rescoDoors==='undefined'?[]:rescoDoors)){
 cells.clear();const d=academicModel(door);
 for(const q of d.spots)if(q.label)check('rooms',q.x,q.z,q.a,q.y,d.name||door.id);
 for(const q of d.guests)if(q.sit)check('room guests',q.x,q.z,q.a,(q.y||0)+q.sit,door.id)
}
for(const k in tally)console.log(k,'seats',tally[k][0],'with a back behind',tally[k][1],'the wrong way',tally[k][2].length,tally[k][2].slice(0,6).join(' | '));
assert(seats.length>200&&tally['outdoors 1.75'][1]===tally['outdoors 1.75'][0]&&tally['outdoors 1.88'][1]>70);
for(const k in tally)assert.equal(tally[k][2].length,0,k);
// Café chairs, and benches at a folded table, look toward the table.
for(const b of seats)if(b.table||b.w===.42){const x=b.x+b.s*.7,z=b.z-b.c*.7;assert(lowProps.some(p=>!p.seat&&p.h>.7&&dist([p.x,p.z],[x,z])<.5),'table')}
// The player sits with the back behind and stands up in front of it.
const bench=seats.find(b=>b.w===1.75);player.x=bench.x+bench.s;player.z=bench.z-bench.c;mode=0;player.h=0;doAction('Sit on bench');
assert(resting&&Math.abs(Math.sin(player.a)-resting.s)<1e-6&&Math.abs(Math.cos(player.a)-resting.c)<1e-6);
console.log('PASS everybody sits the right way round')
`,context)

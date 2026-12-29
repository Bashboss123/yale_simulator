// Named exterior studies take precedence over estimates for the surrounding city.
// A given footprint always has the same tint even if the world is rebuilt.
const districtPalettes=new Map();
for(const [id,names] of [
 [25,'William L. Harkness Hall|Phelps Hall|Vanderbilt Hall|Lanman-Wright Hall|Bingham Hall|Dwight Hall & Memorial Chapel|Sterling Law Building|Trinity Episcopal Church|Saint Mary\'s Church|Osborn Memorial Laboratories|Sage Hall|Sheffield-Sterling-Strathcona Hall|Leet Oliver Memorial Hall'],
 [26,'Connecticut Hall|McClellan Hall|Marsh Hall|United Church on the Green|Center Church on the Green|Sprague Memorial Hall|Hendrie Hall|Christ Church|Woodbridge Hall|Yale Repertory Theatre|Baker Hall|Yale Divinity School|Warner House'],
 [27,'Kline Geology Laboratory|Kline Chemistry Laboratory|Shubert Performing Arts Center|Becton Center|Dunham Laboratory|Winchester Lofts|Mason Laboratory|Arthur K. Watson Hall'],
 [28,'Malone Center|Yale School of Management|Edward P. Evans Hall|Yale Health Center|Tsai CITY|Greenberg Conference Center|Rosenkranz Hall|Loria Center|Lanman Center|Evans Hall'],
 [29,'Rudolph Hall|Yale Center for British Art|Leitner Family Observatory and Planetarium|Bass Center|Wright Laboratory'],
 [31,'Battell Chapel|Durfee Building|Farnam Hall|Lawrence Hall|Welch Hall|Linsly-Chittenden Hall|Street Hall|New Haven City Hall|Stoeckel Hall|Yale University Art Gallery|Peabody Museum|Sloane Physics Laboratory']
])for(const n of names.split('|'))districtPalettes.set(n,id);
const materialNames={25:'Gothic ashlar',26:'Georgian brick',27:'Industrial brick',28:'Glass curtain wall',29:'Precast concrete',30:'Painted clapboard',31:'Buff stone',32:'Utility brick',36:'Red brick and limestone',37:'Rubble aggregate concrete',38:'Open parking deck',39:'Glazed greenhouse',40:'Bonded brick pier'};
function architectureProfile(o){
 const line=o.drawn||o.p,[x,z]=center(line),n=o.name||'',h=o.h;
 const area=Math.abs(line.reduce((a,[u,v],i)=>{let q=line[(i+1)%line.length];return a+u*q[1]-v*q[0]},0))*.5;
 const key=Math.sin(x*77.11+z*49.35+h*97.1)*23821.62,r=key-Math.floor(key);
 let id=collegeMaterial(o,o.p,0)||medicalStyle(o)||districtPalettes.get(n);
 if(!id){
  if(area<21||h<3.35||/Power Plant|Tomb|Substation/.test(n))id=32;
  else if(/Garage|Parking|Annex|Center for|Clinic|Hospital/.test(n))id=29;
  else if(/Greenhouse|connect(or|ing)|Bank|Financial|Pavilion|Science Park/i.test(n))id=28;
  else if(/Church|Chapel|Cathedral|Parish|Seminary/.test(n))id=r>.52?31:25;
  else if(/House|Lodge|Rectory|Residence/.test(n))id=h<12&&r<.52?30:26;
  else if(/Hall|College|Court/.test(n)&&o.t===0)id=h>21?31:26;
  else if(h>31)id=r>.61?28:r>.2?29:27;
  else if(h<=12.5&&area<260)id=r<.56?30:r<.91?26:27;
  else if(o.t===0)id=h>=18?29:r<.56?27:31;
  else id=area>800&&r<.29?29:r>.72?26:27
 }
 const c=.91+.18*r;
 const tint=id===30?[[1,.97,.83],[.8,.87,.92],[.78,.81,.72],[1.03,1.02,1.04],[.89,.77,.68]][Math.floor(r*5)]:
 [c,c*(1+.058*Math.sin(x)),c*(1+.083*Math.cos(z))];
 const roofTint=o.color?o.color.map(v=>Math.min(1,v*1.18+.042)):[.39,.4,.42];
 const profile={id,r,tint,area,roofTint};
 if(/Garage|Parking Structure/i.test(n))profile.id=38;
 if(/Greenhouse/i.test(n))profile.id=39;
 collegeTint(o,tint);
 oldCampusFinish(o,profile);scienceFinish(o,profile);medicalFinish(o,profile);civicFinish(o,profile);
 if(id===36){
  profile.tint=n.startsWith('Pauli')?[1.015,1.01,1.01]:[.97,.98,1.025];
  profile.roofTint=[.39,.425,.463]
 }
 return profile
}
// Roof textures are neutral so the per-building colours retain their hue.
function roofPixels(layer){
 const buf=new Uint8ClampedArray(512*512*4);
 let state=23143;
 const rng=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const k=4*(y*512+x),slate=layer===34;
  let a;
  if(slate){
   const row=y>>4,u=(x+16*(row%2))%32,v=y%16;
   a=212+(rng()-.5)*26+Math.sin((x-u)*27.11+row*32.21)*17+4*Math.sin(.16*x+.31*y);
   a+=v*.8-(v<3?31:0)-(u<1?35:0)
  }else{
   // Flat roof welds follow the building grid in gl.js. Avoid a second
   // set of conflicting seams along the world axes.
   a=212+(rng()-.5)*32+3*Math.sin(.16*x+.31*y)
  }
  buf[k]=a;buf[k+1]=a;buf[k+2]=a+(slate?4:0);buf[k+3]=255
 }
 return buf
}
function neighborhoodRoof(o,y,top){
 const {id,roofTint,r,area}=o.fabric,p=o.p;
 if(p.length!==4||o.holes.length||o.min||o.h>17||area<28||area>540||![26,27,30,31].includes(id))return false;
 let [a,b,c,d]=p;if(dist(a,b)<dist(b,c))[a,b,c,d]=[b,c,d,a];
 const L=dist(a,b),w=dist(b,c);
 if(Math.abs(dist(a,c)-dist(b,d))>1||Math.abs(dist(c,d)-L)>.85||w<3||w>18||Math.abs(dist(d,a)-w)>.75)return false;
 const rise=Math.min(o.h*.36,w*(.23+r*.15)),along=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const inset=r>.48?Math.min(.26*L,.48*w):0;
 const P=center([a,d]),Q=center([b,c]);
 const ridge=(p,k)=>[p[0]+k*Math.cos(along),top+rise,p[1]+k*Math.sin(along)];
 const A=ridge(P,inset),B=ridge(Q,-inset),s=Math.hypot(w/2,rise);
 function slope(l,m,v,u){
  for(const [p,x,z] of [[point(l,top),0,s],[point(m,top),L,s],[v,L-inset,0],[v,L-inset,0],[u,inset,0],[point(l,top),0,s]])vertex(p,x/6,z/6,34,roofTint)
 }
 slope(a,b,B,A);slope(c,d,A,B);
 for(const [l,m,v] of [[a,d,A],[b,c,B]])quad(point(l,top),point(m,top),v,v,inset?34:id===30?5:32,inset?roofTint:white,w/5,rise/4);
 const [x,z]=center(p);
 cube(x,top+rise-.065,z,L-inset*2+.06,.17,.16,13,shade(roofTint,.66),along);
 if(L>8&&r<.63)cube(.68*A[0]+.32*B[0],top+.1,.68*A[2]+.32*B[2],.78,.62,rise+.93,17,white,along);
 return true
}
// A small set of projecting architectural pieces at street level. The original
// ground collision remains authoritative. All pass-through segments stay clear.
function neighborhoodDetail(o,y,top){
 const p=o.p,{id,r,area}=o.fabric;
 if(o.min||area<30||o.h<4.1)return;
 const trim=id===28||id===29?[.46,.5,.53]:id===30?[.93,.92,.86]:[.77,.71,.61];
 const fs=scienceEdges(p,y).filter(f=>f.len>3.6).sort((a,b)=>b.len-a.len);
 const h=top-y;
 for(let f of fs.slice(0,Math.min(5,fs.length))){
  f.face(f.len/2,h-.42,f.len,.18,.044,13,shade(trim,.54));
  f.face(f.len/2,h-.26,f.len,.22,.075,13,trim);
 }
 if(!fs.length)return;
 const f=fs[0],L=f.len,mid=L/2;
 if(area>245){
  const [x,z]=center(p),angle=Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]);
  if(boxPath(x,z,4.3,3.1,angle).concat([[x,z]]).every(q=>inside(q,p)&&!o.holes.some(ring=>inside(q,ring)))){
   cube(x,top+.01,z,3.9,2.7,.66,13,[.4,.42,.42],angle);
   cube(x,top+.68,z,4,2.78,.11,13,[.65,.67,.64],angle);
   for(let k of [-1,1])cube(x+k*Math.cos(angle),top+.8,z+k*Math.sin(angle),1.23,1.23,.09,13,[.22,.25,.25],angle)
  }
 }
 if(shopRecords.has(o.mapRecord)||id===32||L<5||L>80||o.holes.length)return;
 const bays=Math.max(1,Math.round(L/3.65)),u=(Math.floor(bays*.5)+.5)*L/bays;
 const [x,,z]=f.pt(u,0,.26),bottom=ground(x,z)-y;
 if(bottom>1.1||passage(x,z)||heightAt(x,z)||gatesHere(x,z).some(g=>dist(g.front,[x,z])<6||dist(g.end,[x,z])<6))return;
 const w=Math.min(2.28,L/bays*.78),dh=Math.min(3.18,h/Math.max(1,Math.round(h/4.15))*.91);
 f.block(u,bottom-.17,w+.26,dh+.26,-.02,.19,trim);
 f.face(u,bottom,w,dh-.08,.181,13,[.15,.105,.072]);
 f.face(u,bottom+dh*.66,w-.12,dh*.27,.19,20);
 for(let s of [-1,1]){
  f.face(u+s*w*.24,bottom+.14,w*.43,dh*.47,.21,21);
  f.face(u+s*.11,bottom+.87,.043,.31,.235,13,[.88,.68,.35])
 }
 f.block(u,bottom+dh+.07,w+.44,.115,-.035,r>.64?.62:.25,trim)
}

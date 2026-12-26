// Historical plan, High Street at (658,1230). Approx 0.079 m/pixel.
// Snap boundaries to surveyed shell, retaining newer uses (Franke, Gilmore).
const smlRooms=[
 ['Nave',-8.48,0,8.48,48,'nave'],
 ['Starr Reference Room',-25.6,10,-14.8,68.6,'starr'],
 ['International Room',-44.2,5,-28.3,12.4,'study'],
 ['Linonia & Brothers',11.2,-9.6,43.3,5.8,'club'],
 ['Periodical Reading Room',18.3,40.3,43.8,49.6,'read'],
 ['Memorabilia Room',46.8,35,56.8,49.6,'cases'],
 ['Gilmore Music Library',10,49.6,43.8,66,'music'],
 ['Stack lobby',-14.8,48,10,53,'hall'],
 ['Bookstacks',-14.8,53,10,70,'stack'],
 ['Poorvu Center',-10,70,37,88,'study'],
 ['Exhibition Corridor',14,35,46.8,40.3,'corridor'],
 ['North aisle',8.48,5.8,11.2,35,'hall'],
 ['Selin Courtyard',11.2,5.8,38.6,35,'court'],
 ['Franke Digital Humanities Lab',-44.2,-9.6,-13.9,.6,'lab'],
 ['Gates Classroom',43.3,-9.6,52.8,-.8,'study'],
 ['Manuscripts & Archives Reading Room',43.3,-.8,52.8,24.4,'read'],
 ['Manuscripts & Archives',43.3,24.4,52.8,35,'cases'],
 ['Librarian’s passage',38.6,5.8,43.3,35,'hall'],
 ['Lecture Hall',46.8,49.6,57.6,66,'lecture'],
 ['Gilmore · Scores',10,66,29,70,'scores'],
 ['Wall Street passage',43.8,40.3,46.8,66,'hall'],
 ['West gallery',29,66,52,70,'hall'],
 ['Teaching commons',-24,70,-10,88,'study'],
 ['Card Catalog Lounge',-14.8,5,-8.48,35,'lounge'],
 ['Hanke Gallery',-14.8,35,-8.48,48,'hall'],
 ['North crossing',8.48,35,14,48,'hall'],
 ['East vestibule',8.48,0,11.2,5.8,'hall'],
 ['South vestibule',-13.9,.6,-8.48,5,'hall'],
 ['International passage',-44.2,.6,-13.9,5,'hall'],
 ['South gallery',-28.3,5,-14.8,10,'hall'],
 ['Music entrance',14,40.3,18.3,49.6,'hall'],
 ['Service aisle',10,48,14,49.6,'hall']
];
const smlLinks=[
 [0,27,3,3],[0,26,3,3.4],[26,3,3,3.4],[26,11,9.84,2.3],
 [27,28,2.9,3],[28,2,-33],[28,13,-16.6],[28,29,-19],[29,1,-20],[27,23,-11.6],
 [0,23,20,29.8],[23,24,-11.6,5.5],[24,1,38.5,3.8],[0,24,38.5,6.5],
 [0,11,20.4,28.8],[11,12,8.35,3.4],[11,25,9.9,2.4],[0,25,38.6,6.6],
 [0,7,-6.4,2.98],[0,7,6.4,2.98],[7,8,2,5],[7,24,-11.6],[7,25,9.24,1.44],
 [10,12,35.7,3],[25,10,37.7,4.4],[10,30,16.2,3.55],[25,30,43.3,3],[30,4,44],[30,6,16.2,3],[30,31,48.8,1.4],
 [19,6,19.5,18],[21,9,33],[7,31,48.8,1.4],
 [10,5,37.7,3],[10,17,41],[10,16,45],[16,15,48],[17,16,31],[5,20,44],
 [20,18,51.8],[20,21,45.3,2.5],[8,9,2,4],[9,22,79],[3,14,-7.6]
];
const smlTiers='1 1M 1MB 2 2M 3 3M 4 4M 5 5M 6 6M 7 7M'.split(' ');
const smlRanges='Z370 – Z9999|QA274 – Z369|PT404 – QA273|PQ3809 M – PT403|PL2416 – PQ3809 L|P51 M – PL2415|JX – P51 L|HV245 – JV|HA1446 – HV244|E179 – HA1445|DS897 U – E178|DR51 – DS897 T|D804.66 – DR50|BP135 – D804.65|A – BP135'.split('|');
// Negative index keeps this destination out of the numbered lift menu.
const nightTier=-4;
smlTiers[nightTier]='Ø';
smlRanges[nightTier]='Night Archive';
let smlTier=0;
const smlWalls=[],smlProps=[],smlStackProps=[],smlGaps=[];
function smlLayout(){
 smlWalls.length=smlGaps.length=smlProps.length=smlStackProps.length=0;
 for(const [i,j,m,w=3] of smlLinks){
  const a=smlRooms[i],b=smlRooms[j],vertical=a[3]===b[1]||b[3]===a[1];
  const line=vertical?Math.max(a[1],b[1]):Math.max(a[2],b[2]);
  smlGaps.push({i,j,vertical,line,l:m-w/2,r:m+w/2})
 }
 smlRooms.forEach(([,a,b,c,d],i)=>{
  if(!i)return;
  for(const [vertical,line,min,max,sign] of [[true,a,b,d,1],[true,c,b,d,-1],[false,b,a,c,1],[false,d,a,c,-1]]){
   let start=min;
   for(const g of smlGaps.filter(g=>(g.i===i||g.j===i)&&g.vertical===vertical&&g.line===line).sort((a,b)=>a.l-b.l)){
    if(g.l>start)smlWalls.push({i,vertical,line,l:start,r:g.l,sign});
    start=g.r
   }
   if(start<max)smlWalls.push({i,vertical,line,l:start,r:max,sign})
  }
 })
}
function smlXY(x,z){
 if(!naveFrame)return null;
 const {X,Z,ux,uz}=naveFrame,a=x-X,b=z-Z;
 if(Math.abs(a)>113||Math.abs(b)>113)return null;
 return [a*ux+b*uz,a*uz-b*ux]
}
function smlIndex(u,d){return smlRooms.findIndex(([,a,b,c,e])=>u>=a&&u<=c&&d>=b&&d<=e)}
function smlHere(){
 if(mode||below||inBass||sciAway||player.rooftop)return -1;
 const p=smlXY(player.x,player.z);return p?smlIndex(...p):-1
}
// What the camera can pass through: everything but walls, nave piers and book stacks.
function smlOpen(x,z){
 const q=smlXY(x,z);if(!q)return false;
 const i=smlIndex(...q);
 if(i<0||smlTier&&i!==8)return false;
 if(doorBlocks(x,z)||i===0&&navePass(x,z)<=0)return false;
 return smlPass(...q,i!==8)>0
}
function smlPass(u,d,view=false){
 const i=smlIndex(u,d);
 if(i<0)return 0;
 if(i===8&&smlTier===14&&Math.abs(u-2)<1.34&&d>69.23)return -1;
 if(smlTier&&i===8&&(u< -14.45||u>9.65||d<53.35||d>69.65))return -1;
 for(const w of smlWalls){
  if(w.i!==i)continue;
  const t=w.vertical?d:u;
  if(Math.abs((w.vertical?u:d)-w.line)<.34&&t>w.l-.18&&t<w.r+.18)return -1
 }
 if(!view)for(const [x,y,a,b] of (i===8?stackObstacles():smlProps))if(Math.abs(x-u)<a&&Math.abs(y-d)<b)return -1;
 return 1
}
function smlLift(){
 const p=smlXY(player.x,player.z);
 return p&&smlHere()===8&&Math.abs(p[0]-2)<3.6&&Math.abs(p[1]-56)<2.86
}
function smlElevator(){
 if(!smlLift())return;
 panel('sml','Stack elevators','<p>Floor '+smlTiers[smlTier]+' · Select a bookstack level</p><div class="smlLevels">'+smlTiers.map((t,i)=>'<button id="tier'+i+'"><b>'+t+'</b><small>'+(i?smlRanges[i]:'Nave & exit')+'</small></button>').join('')+'</div>');
 smlTiers.forEach((t,i)=>$('tier'+i).onclick=()=>{
  if(!smlLift()||menu!=='sml')return;
  smlTier=i;[player.x,player.z]=naveXY(2,56);player.v=player.h=player.s=0;
  heading=player.a=Math.atan2(naveFrame.uz,naveFrame.ux)+(i?0:PI);look=-.06;
  closePanel();toast('Sterling · '+t+' · '+(i?smlRanges[i]:'Nave & exit'))
 })
}
function smlBooks(){
 const c=document.createElement('canvas');c.width=c.height=512;
 const k=c.getContext('2d'),colors=['#28433e','#612723','#2d3443','#93542d','#665536','#453141','#a48251','#284752'];
 let seed=37;const r=()=>((seed=seed*16807%2147483647)/2147483647);
 k.fillStyle='#1c1310';k.fillRect(0,0,512,512);
 for(let j=0;j<6;j++){
  const y=Math.round((j+1)*512/6)-6;
  for(let x=0;x<512;){
   const w=6+Math.floor(r()*13),h=51+Math.floor(26*r());
   k.fillStyle=colors[Math.floor(r()*colors.length)];k.fillRect(x,y-h,w-1,h);
   k.fillStyle='#ffffff28';k.fillRect(x+1,y-h,1,h);
   k.fillStyle='#d9b970';k.fillRect(x+1,y-h+6,w-3,1);k.fillRect(x+2,y-h+11,w-5,2);
   k.fillStyle='#decead';k.fillRect(x+2,y-12,w-5,7);x+=w
  }
  k.fillStyle='#7e4a2b';k.fillRect(0,y,512,6);k.fillStyle='#b98857';k.fillRect(0,y,512,1)
 }
 return k.getImageData(0,0,512,512)
}
// The range at the back of the court is a storey taller than the other three sides.
const smlCourtTop=(vertical,line)=>vertical||line===5.8?10:13.5;
function buildSterling(box,P){
 smlLayout();
 const bespoke={1:starrRoom,2:southReading,3:linoniaRoom,4:northReading,13:southReading,14:northReading,15:northReading,24:hankeInterior,23:catalogLounge,10:smlCloister,5:exhibitionRoom,12:()=>{}};
 const oak=[.36,.195,.11],dark=[.19,.105,.064],gold=[.91,.67,.31],green=[.095,.33,.23],red=[.44,.139,.11],stone=[.86,.796,.68],lit=[1.8,1.61,1.06],ink=[.1,.155,.19];
 const slab=(x,d,w,l,y,c)=>quad(P(x,d,y),P(x+w,d,y),P(x+w,d+l,y),P(x,d+l,y),13,c);
 const obstacle=(x,d,w,l)=>smlProps.push([x,d,w/2+.13,l/2+.13]);
 const book=(x,d,y,w,l,c)=>{box(x,d,y,w,l,2.12,c);for(const s of [-1,1]){
  const edge=(t,h)=>w>l?P(x+w*t,d+s*(l/2+.008),h):P(x+s*(w/2+.008),d+l*t,h);
  quad(edge(-.5,y+.05),edge(.5,y+.05),edge(.5,y+2.06),edge(-.5,y+2.06),56,white,Math.max(1,Math.round(Math.max(w,l)/2)),1)
 }};
 for(const {i,vertical:v,line,l,r,sign:s} of smlWalls){
  if(i===12)continue; // sterlingCourt builds the courtyard
  const type=smlRooms[i][5],H=type==='stack'?2.72:type==='starr'?14.4:type==='music'?13:9.5;
  const bar=(m,w,t,y,h,c,e=.1,tex=13)=>v?box(line+s*t,m,y,e,w,h,c,tex):box(m,line+s*t,y,w,e,h,c,tex);
  const L=r-l,m=(r+l)/2;
  bar(m,L,.069,0,H,white,.13,type==='music'?smlBuff:smlAshlar);
  if(bespoke[i]||i===6||i===19)continue;
  bar(m,L,.15,.08,1.37,oak);
  bar(m,L,.17,1.45,.09,[.47,.285,.17],.21);
  bar(m,L,.17,.08,.16,dark,.16);
  if(type!=='stack'){
   // One row of oak panels under the rail.
   const p=(q,h)=>v?P(line+s*.204,q,h):P(q,line+s*.204,h);
   quad(p(l,.24),p(r,.24),p(r,1.45),p(l,1.45),linOak,[.70,.62,.56],Math.max(.5,Math.round(L/.95)/2),.5)
  }
  if(type==='stack')continue;
  if(type==='hall'&&i!==17||type==='lounge'&&v&&s===-1)continue;
  bar(m,L,.15,7.6,.24,dark,.32);
  const n=Math.floor(L/3.9);
  for(let j=0;j<n;j++){
   const a=l+(j+.5)*L/n;
   if(type==='club'||type==='starr'||type==='lounge'||type==='read'&&(j+i)%3===0){
    book(v?line+s*.38:a,v?a:line+s*.38,.06,v?.49:3.02,v?3.02:.49,dark);
    obstacle(v?line+s*.38:a,v?a:line+s*.38,v?.49:3.02,v?3.02:.49)
   }
   bar(a,2.48,.16,2.46,4.56,stone,.14);
   bar(a,2.22,.25,2.62,4.24,white,.08,18);
   for(const k of [-1,0,1])bar(a+k*.56,.072,.32,2.62,4.24,stone);
   bar(a,2.64,.26,2.35,.15,stone,.37);
   bar(a,2.32,.32,5.34,.095,stone);
  }
 }
 for(const {vertical:v,line,l,r,i,j} of smlGaps){
  const B=(m,y,w,h,e,c)=>v?box(line,m,y,e,w,h,c):box(m,line,y,w,e,h,c);
  if(i===0&&r-l>5)continue;
  if(i===19&&j===6){B((l+r)/2,8.7,r-l,4.35,.22,stone);continue}
  const h=i===8||j===8?2.47:3.56;
  // The wall carries on over the door in the material of the room on each side.
  for(const k of [i,j]){
   const [,a,b,c,d,t]=smlRooms[k],s=(v?a+c:b+d)/2>line?.0775:-.0775;
   box(v?line+s:(l+r)/2,v?(l+r)/2:line+s,h,v?.155:r-l,v?r-l:.155,9.5-h,t==='stack'?oak:white,t==='stack'?13:t==='music'?smlBuff:smlAshlar)
  }
  const crown=[i,j].includes(1)?14.4:[i,j].includes(6)?13:[i,j].includes(12)?smlCourtTop(v,line):0;
  if(crown>9.5)box(v?line:(l+r)/2,v?(l+r)/2:line,9.5,v?.31:r-l,v?r-l:.31,crown-9.5,white,[i,j].includes(6)?smlBuff:smlAshlar);
  B((l+r)/2,h,r-l+.4,.2,.56,[.40,.235,.14]);B((l+r)/2,h+.2,r-l+.52,.07,.62,[.50,.305,.185]);
  for(const x of [l,r])B(x,.04,.18,h,.54,dark)
 }
 for(const [i,[name,a,b,c,d,t]] of smlRooms.entries()){
  if(!i||t==='stack')continue;
  const w=c-a,l=d-b,x=(c+a)/2,z=(d+b)/2;
  if(t!=='court')slab(a,b,w,l,.04,t==='club'?oak:[.69,.575,.44]);
  if(bespoke[i]){bespoke[i](i,a,b,c,d,t,box,P,slab,obstacle,book);continue}
  if(specialRoom(i,a,b,c,d,t,box,P,slab,obstacle,book))continue;
  slab(a,b,w,l,9.48,stone);
  for(let X=a+2;X<c;X+=4.4)box(X,z,8.88,.28,l-.2,.58,dark);
  for(let Z=b+2;Z<d;Z+=5.1){
   box(x,Z,8.65,w,.24,.37,oak);
   for(let X=a+Math.min(3,w/2);X<c-1;X+=6){
    box(X,Z,5.36,.055,.055,3.37,gold);
    box(X,Z,4.72,.42,.42,.72,lit);
    for(const h of [4.61,5.43])box(X,Z,h,.59,.59,.11,dark)
   }
  }
  if(t==='hall'||t==='cases'||t==='corridor')floorSlabs(P,a,b,w,l);
  else{
   slab(a+.88,b+.88,w-1.76,l-1.76,.054,[.45,.29,.17]);
   slab(a+1,b+1,w-2,l-2,.065,t==='club'||t==='music'?red:[.177,.303,.285])
  }
  if(t==='hall')continue;
  if(t==='cases'||t==='corridor'){
   const along=w>l;
   for(let k=3;k<(along?w:l)-2;k+=5){
    const X=along?a+k:a+2,Z=along?b+1.55:b+k,W=along?3:.86,D=along?.86:3;
    if(t==='corridor'&&(X>32||X<19))continue;
    box(X,Z,.07,W,D,.88,dark);box(X,Z,.95,W,D,.06,gold);box(X,Z,1.02,W*.86,D*.86,.036,stone);
    box(X,Z,1.06,W*.63,D*.63,.03,red);obstacle(X,Z,W,D)
   }
   continue
  }
  if(t==='hold'){
   for(let k=53;k<66;k+=4){book(11,k,.09,.46,2.4,oak);obstacle(11,k,.46,2.4)}
   continue
  }
  if(t==='lecture'){
   box(x,b+.45,1.2,6,.2,3.7,stone);
   for(let k=b+5;k<d-3;k+=2)for(const s of [-1,1]){
    box(x+s*2.37,k,.09,2.72,.58,.44,red);box(x+s*2.37,k+.3,.4,2.72,.13,.58,dark);obstacle(x+s*2.37,k,2.72,.8)
   }
   continue
  }
  const nx=Math.max(2,2*Math.floor(w/13)),nz=Math.max(1,Math.floor(l/8));
  for(let k=0;k<nx;k++)for(let j=0;j<nz;j++){
   const X=a+w*(k+.5)/nx,Z=b+l*(j+.5)/nz,L=Math.min(5.35,l/nz-4);
   if(t==="lounge"&&Z<14)continue; // Wright spiral stair landing
   obstacle(X,Z,2.42,L);box(X,Z,.81,1.48,L,.12,oak);
   for(const s of [-1,1]){
    box(X,Z+s*(L/2-.34),.075,1.18,.15,.74,dark);
    for(let D=Z-L/2+.68;D<Z+L/2;D+=1.47){
     box(X+s*.97,D,.08,.53,.53,.43,dark);
     box(X+s*1.2,D,.45,.09,.53,.54,oak);
     box(X+s*.45,D,.94,.32,.47,.04,stone)
    }
    const D=Z+s*L*.27;
    box(X,D,.94,.05,.05,.54,gold);
    if(t==='lab'){box(X,D,1.08,.087,.96,.57,ink);box(X+.052,D,1.12,.025,.86,.47,[.34,.61,.8])}
    else{box(X,D,1.36,.34,.67,.09,lit);box(X,D,1.45,.39,.72,.16,green)}
   }
  }
 }
 planStacks();
 for(let n=0;n<smlTiers.length;n++){
  const y=.04+n*2.78,trim=[.66,.615,.50];
  slab(-14.8,53,24.8,17,y,[.708,.695,.634]);slab(-14.8,53,24.8,17,y+2.74,[.76,.724,.638]);
  if(n){
   for(const x of [-14.74,9.94])box(x,61.5,y,.12,17,2.78,stone);
   for(const d of [53.06,69.94])box(-2.4,d,y,24.8,.12,2.78,stone);
  }
  for(const s of [-1,1]){
   const x=2+s*2.68;
   box(x,56,y,.47,3,2.62,trim);
   for(const k of [-1,1])box(x-s*.25,56+k*.58,y,.07,1.12,2.24,[.41,.4,.365]);
   box(x-s*.29,56,y+2.26,.08,2.43,.12,lit);
   smlSign(P,32+n,x-s*.305,56,y+1.67,true,s,2.29)
  }
 }
 buildNightArchive(box,P,slab,book);
}
function smlMap(){
 if(inBass)return bassMap();
 const i=smlHere();if(i<0)return;
 const [x,d]=smlXY(player.x,player.z);
 if(smlTier){
  let plan='<svg viewBox="-14.8 0 24.8 17" width="100%" style="background:#163b59;border-radius:8px">';
  for(const [u,v,a,b] of stackObstacles())plan+='<rect x="'+(u-a)+'" y="'+(70-v-b)+'" width="'+(a*2)+'" height="'+(b*2)+'" fill="'+(v===56&&Math.abs(u-2)<3?'#ffda81':'#a18769')+'"/>';
  panel('sml','Sterling · Stacks '+smlTiers[smlTier],plan+'<circle cx="'+x+'" cy="'+(70-d)+'" r=".44" stroke="white" stroke-width=".13" fill="#ff735d"/></svg><p>'+(smlTier===nightTier?'Three manuscripts lie open in the archive.':'Call numbers '+smlRanges[smlTier])+'</p><p>Gold marks the elevators. Press F between them and choose floor 1 to return to the Nave.</p>');
  return
 }
 let svg='<svg viewBox="-46 -90 105 102" width="100%" style="max-height:48vh;background:#071b30;border-radius:12px">';
 for(const [j,[name,a,b,c,e,t]] of smlRooms.entries()){
  svg+='<rect x="'+a+'" y="'+(-e)+'" width="'+(c-a)+'" height="'+(e-b)+'" fill="'+(j===i?'#906032':t==='court'?'#285745':'#163b59')+'" stroke="#b9c8da" stroke-width=".45"/>';
  svg+='<text x="'+((a+c)/2)+'" y="'+(1-(b+e)/2)+'" text-anchor="middle" fill="white" font-size="2.75">'+(j+1)+'</text>'
 }
 for(const [u,v,w,h] of [...smlProps,...smlStackProps])svg+='<rect x="'+(u-w)+'" y="'+(-v-h)+'" width="'+w*2+'" height="'+h*2+'" fill="#87a9ba" opacity=".35"/>';
 for(const u of [-5.25,5.25])for(let d=8;d<=40;d+=8)svg+='<circle cx="'+u+'" cy="'+(-d)+'" r=".82" fill="#f2e4c8"/>';
 for(const {vertical,line,l,r} of smlGaps)if(r-l<6)svg+='<rect x="'+(vertical?line-.65:l)+'" y="'+(vertical?-r:-line-.65)+'" width="'+(vertical?1.3:r-l)+'" height="'+(vertical?r-l:1.3)+'" fill="#ffda81"/>';
 svg+='<g fill="#d2b485" stroke="#e8d9c3" stroke-width=".08"><rect x="21" y="-59.35" width="8" height="3.1" fill="#174064"/>';
 for(let j=0;j<23;j++)svg+='<rect x="'+(21+j*.348)+'" y="-59.35" width=".1" height="3.1"/>';
 svg+='<path d="M10 -49.6H21V-66H10Z" fill="none" stroke-dasharray=".8 .6" stroke-width=".35"/></g>';
 svg+='<circle cx="-11.3" cy="-8.2" r="2.2" fill="#ffcf74"/><text x="-11.3" y="-7.25" text-anchor="middle" font-size="2.5">B</text>';
 svg+='<circle cx="'+x+'" cy="'+(-d)+'" r="1.53" stroke="white" stroke-width=".45" fill="#ff735d"/></svg>';
 panel('sml','Sterling · '+(smlTier?'Stacks '+smlTiers[smlTier]:'Floor 1'),svg+'<p>● You are in '+smlRooms[i][0]+'. Gold marks passages. High Street is at the bottom. B marks the spiral stair down to Wright Reading Room and Bass.</p><div class="smlList">'+smlRooms.map(([n],j)=>'<div>'+(j+1)+' · '+n+'</div>').join('')+'</div><p>Gilmore’s staircase is striped. The dashed outline marks the mezzanine. Stack elevators are just inside room 9. Choose 1 to return to the Nave.</p>')
}
$('smlPlan').onclick=smlMap;


// One texture sheet per eight wayfinding panels.
function smlSigns(page){
 const c=document.createElement('canvas');c.width=c.height=512;
 const ctx=c.getContext('2d');ctx.fillStyle='#112636';ctx.fillRect(0,0,512,512);
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(let k=0;k<8;k++){
  const i=page*8+k,y=k*64;
  const label=i===7?'Stack elevators':i<32?smlRooms[i][0]:i<47?'Floor '+smlTiers[i-32]+'   ·   '+smlRanges[i-32]:'Elevators';
  ctx.strokeStyle='#dfbd78';ctx.lineWidth=2;ctx.strokeRect(6,y+5,500,54);
  ctx.font='bold 31px Georgia';ctx.fillStyle='#fae6be';ctx.fillText(label,256,y+33,474)
 }
 return ctx.getImageData(0,0,512,512)
}
function smlSign(P,i,x,d,h,v,s,w){
 const V=(a,b)=>vertex(P(x+(v?0:s*a*w),d-(v?s*a*w:0),h+.43*b),.5+a,((i%8)+.98-.96*b)/8,57+Math.floor(i/8),white);
 V(-.5,0);V(.5,0);V(.5,1);V(.5,1);V(-.5,1);V(-.5,0)
}


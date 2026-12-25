// The York gateway has two architectural faces. Court elevation based on
// https://alumni.yale.edu/sites/default/files/inline-images/Davenport-_-Courtesy-of-Davenport-College_0.jpg
// and https://davenport.yale.edu/about/photos-davenport-college . Estimated dimensions.
function davenportStyle(o){
 if(o.name!=='Davenport College'||!o.campus||o.min)return;
 const {p,h}=o,y=buildingPad(p).pad;
 group(...center(p));
 const pearl=[.973,.942,.845],shadeStone=[.754,.709,.627],blue=[.147,.206,.236],gold=[1,.754,.303],slate=[.266,.295,.331],red=[.99,.92,.89],green=[.113,.203,.173];
 // Glazed sash rails and cast shadows match the material 26 window spacing
 // on each wall segment, restarting at each gate opening.
 for(const ring of [p,...o.holes||[]]){
  const reverse=(ring.reduce((sum,a,i)=>{const b=ring[(i+1)%ring.length];return sum+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===p);
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],l=dist(a,b);
   if(l<5.5||dcEdge(a,b))continue;
   const classic=collegeMaterial(o,ring,i)===26;
   for(const [u,v,open] of wallRuns(a,b,l)){
    if(open||dist(u,v)<5.5)continue;
    const f=reverse?landmarkFace(v,u,y):landmarkFace(u,v,y),n=Math.round(f.len/3.65),w=f.len/n;
    const row=Math.max(1,Math.round(h/4.15)),r=h/row;
    for(let j=0;j<n;j++){
     const x=(j+.5)*w,[X,,Z]=f.pt(x,0,.12);
     if(collegeTunnels.some(g=>dist([X,Z],g.front)<4.9||dist([X,Z],g.end)<4.9))continue;
     if(!classic){
      // York Street sandstone label moulds, stepped coping and narrow merlons.
      for(let k=0;k<row;k++){
       const base=k*r;
       f.block(x,base+r*.826,w*.759,.127,-.01,.198,shadeStone);
       for(const s of [-1,1])f.face(x+s*w*.358,base+r*.772,.141,.277,.149,13,shadeStone)
      }
      f.block(x,h+.06,.95,.57,-.34,.62,shadeStone,15);
      f.block(x,h+.63,1.07,.113,-.39,.72,pearl);
      continue
     }
     for(let k=0;k<row;k++){
      const base=k*r;
      f.face(x,base+r*.142,w*.465,.119,.015,13,[.338,.205,.15]);
      f.block(x,base+r*.17,w*.459,.129,-.007,.158,pearl);
      f.face(x,base+r*.503,.34*w,.073,.032,13,pearl);
      f.face(x,base+r*.833,.428*w,.114,.038,13,pearl);
      if(k===0)for(const sign of [-1,1]){
       const t=x+sign*.273*w;
       f.face(t,base+r*.19,w*.138,r*.655,.042,13,green);
       for(const z of [.205,.505,.817])f.face(t,base+r*z,w*.136,.084,.054,13,[.184,.278,.23])
      }
     }
     if(ring!==p&&f.len>11)for(let s=-1;s<=1;s++)f.face(x+w*.31*s,h-.411,.162,.231,.296,13,pearl)
    }
   }
  }
 }
 const gate=collegeGates.find(g=>g.name.startsWith('Davenport')&&dist(g.front,center([p[0],p[1]]))<16);
 if(!gate)return;
 // Align the court pediment with the tunnel exit, and set the lantern on
 // the ridge half-way between both portals. No projections at walking level.
 const {pos,hi,lo}=gate,T=(hi+lo)/2,F=landmarkFace(pos(hi,6),pos(hi,-6),y);
 const pt=(x,v,z)=>F.pt(x+6,v,z),B=(x,b,w,v,z,d,c,t=13)=>F.block(x+6,b,w,v,z,d,c,t);
 const face=(x,b,w,v,z,c,t=13)=>F.face(x+6,b,w,v,z,t,c);
 B(0,5.94,11.1,h-3.56,-.77,1.43,red,40);
 for(const k of [6.12,9.14,12.64,14.68])B(0,k,11.33,.135,.58,.34,k===9.14?shadeStone:pearl);
 function sash(x,b,w,v,z){
  B(x,b,w,v,z,.091,pearl);
  face(x,b+.115,w-.23,v-.23,z+.105,blue);
  for(const i of [-1,1])face(x+i*(w-.2)/6,b+.1,.047,v-.2,z+.126,pearl);
  for(let i=1;i<6;i++)face(x,b+.1+(v-.2)*i/6,w-.2,i===3?.089:.044,z+.129,pearl);
  B(x,b-.096,w+.19,.12,z,.24,pearl);
  B(x,b+v,w+.32,.143,z,.22,pearl)
 }
 for(const x of [-3.52,0,3.52])for(const b of [6.47,9.7]){
  sash(x,b,1.54,2.32,.706);
  for(const i of [-1,1])face(x+i*1.147,b,.614,2.34,.742,green)
 }
 // White ogee dormers either side of the centered brick pavilion.
 for(const sign of [-1,1])for(let j=0;j<4;j++){
  const x=sign*(7.3+j*3.5),q=pt(x,0,-1.54);
  if(!inside([q[0],q[2]],p)||o.holes.some(r=>inside([q[0],q[2]],r)))continue;
  B(x,h+.07,1.66,1.96,-2.5,2.74,pearl);
  sash(x,h+.21,1.28,1.49,.248);
  const arc=(i,z)=>pt(x+.89*Math.cos(i*PI/12),h+2.03+.734*Math.sin(i*PI/12),z);
  for(let i=0;i<12;i++){
   const node=pt(x,h+2.03,.295);
   quad(node,arc(i,.295),arc(i+1,.295),node,13,pearl);
   quad(arc(i,.295),arc(i,-3.97),arc(i+1,-3.97),arc(i+1,.295),13,slate)
  }
 }
 const g=h+2.38;
 quad(pt(-5.54,g,.664),pt(5.54,g,.664),pt(0,g+2.19,.664),pt(0,g+2.19,.664),40,red,4,1);
 for(const i of [-1,1]){
  quad(pt(5.72*i,g,.81),pt(0,g+2.18,.81),pt(0,g+2.47,.81),pt(5.72*i,g+.281,.81),13,pearl);
  quad(pt(5.72*i,g+.281,.81),pt(0,g+2.47,.81),pt(0,g+2.47,-4.6),pt(5.72*i,g+.281,-4.6),13,slate)
 }
 const circ=(j,r)=>pt(r*Math.sin(j*PI/12),g+.79+r*Math.cos(j*PI/12),.915);
 for(let i=0;i<24;i++){
  quad(circ(i,.57),circ(i,.74),circ(i+1,.74),circ(i+1,.57),13,pearl);
  quad(circ(i,.57),circ(i+1,.57),circ(0,0),circ(0,0),13,blue)
 }
 for(const j of [-1,0,1])face(j*.253,g+.32,.041,.94,.936,pearl);
 const axis=pos(T),angle=Math.atan2(gate.dz,gate.dx);
 const deck=(z,w,v,c)=>cube(axis[0],y+z,axis[1],w,w,v,13,c,angle);
 deck(h,5.34,4.51,slate);
 deck(h+3.95,5.42,.14,shadeStone);deck(h+4.34,5.53,.18,pearl);
 for(let k of [-1,1])for(let j=-4;j<=4;j++){
  const q=pos(T+k*2.67,j*.57);
  cube(q[0],y+h+.12,q[1],.093,.071,3.83,13,shade(slate,1.34),angle)
 }
 // Octagonal, two-stage openwork lantern and gilded weathervane.
 const P=(i,r,b)=>point(pos(T+r*Math.cos(i*PI/4),r*Math.sin(i*PI/4)),y+h+b);
 function course(a,b,r,s,c){
  for(let i=0;i<8;i++)quad(P(i,r,a),P(i+1,r,a),P(i+1,s,b),P(i,s,b),13,shade(c,.88+.165*Math.cos(i*.785)))
 }
 for(const [b,r,v] of [[4.5,2.34,3.98],[8.48,1.58,3.48]]){
  course(b,b+.26,r+.24,r+.24,pearl);course(b+.23,b+v,r,r,pearl);
  course(b+v-.37,b+v-.22,r,r+.24,shadeStone);
  course(b+v-.22,b+v,r+.24,r+.24,pearl);
  for(let i=0;i<8;i++){
   const a=P(i+1,r,b),d=P(i,r,b),f=landmarkFace([a[0],a[2]],[d[0],d[2]],a[1]),w=f.len;
   f.face(w/2,.52,w*.54,v-1.55,.03,13,blue);
   for(let j=0;j<7;j++)f.face(w/2,.62+(v-1.75)*j/7,w*.54,.044,.063,13,shadeStone);
   f.block(.119,.31,.205,v-.66,-.011,.173,pearl);
   for(let j=0;j<8;j++){
    const arc=(k,t)=>f.pt(w*.5+t*Math.cos(k*PI/8),v-1.04+t*Math.sin(k*PI/8),.054);
    quad(arc(j,w*.273),arc(j+1,w*.273),arc(0,0),arc(0,0),13,blue)
   }
   f.block(.06,v,.124,.56,-.07,.14,pearl)
  }
 }
 course(8.48,8.49,2.59,1.66,pearl);
 for(let i=0;i<6;i++)course(11.96+.26*i,12.22+.26*i,1.81*Math.cos(i*PI/12),1.81*Math.cos((i+1)*PI/12),gold);
 deck(h+13.51,.125,2.15,gold);
 const X=(x,z)=>point(pos(T,x),y+h+z);
 quad(X(-1.34,14.73),X(.94,14.73),X(.94,14.81),X(-1.34,14.81),13,gold);
 quad(X(-1.41,14.38),X(-.61,14.61),X(-.61,14.96),X(-1.41,15.19),13,gold);
 quad(X(.84,14.43),X(1.48,14.78),X(.84,15.1),X(.84,15.1),13,gold)
}

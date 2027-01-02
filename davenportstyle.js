// The York gateway has two architectural faces. Court elevation based on
// https://alumni.yale.edu/sites/default/files/inline-images/Davenport-_-Courtesy-of-Davenport-College_0.jpg
// and https://davenport.yale.edu/about/photos-davenport-college . Estimated dimensions.
function davenportStyle(o){
 if(o.name!=='Davenport College'||!o.campus||o.min)return;
 const {p,h}=o,y=buildingPad(p).pad;
 group(...center(p));
 const pearl=[.965,.955,.915],shadeStone=[.754,.709,.627],blue=[.147,.206,.236],gold=[1,.754,.303],slate=[.266,.295,.331],red=[.99,.92,.89],green=[.113,.203,.173];
 // Glazed sash rails and cast shadows match the material 26 window spacing
 // on each wall segment, restarting at each gate opening.
 for(const ring of [p,...o.holes||[]]){
  const reverse=(ring.reduce((sum,a,i)=>{const b=ring[(i+1)%ring.length];return sum+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===p);
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],l=dist(a,b);
   if(l<5.5||dcEdge(a,b)||yorkEdge(o,ring,i))continue;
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
     // No window, sill or shutters where brickdetail.js puts an entry.
     for(let k=dcDoorAt(X,Z,w)==='none'?0:1;k<row;k++){
      const base=k*r;
      f.face(x,base+r*.142,w*.465,.119,.015,13,[.338,.205,.15]);
      f.block(x,base+r*.17,w*.459,.129,-.007,.158,pearl);
      f.face(x,base+r*.503,.34*w,.073,.032,13,pearl);
      f.face(x,base+r*.833,.428*w,.114,.038,13,pearl);
      dcSash(f,x,base,r,w);
      // White shutters at ground level and dark green above.
      if(k===0)for(const sign of [-1,1]){
       const t=x+sign*.273*w;
       f.face(t,base+r*.19,w*.138,r*.655,.046,13,[.93,.93,.9]);
       for(let z=.23;z<.82;z+=.062)f.face(t,base+r*z,w*.112,.05,.058,13,[.74,.75,.73])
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
 const g=h+2.38,brown=[.56,.41,.33],baize=[.13,.19,.17];
 // Attic story: one sash between two small round windows.
 sash(0,12.86,1.4,1.68,.706);
 for(const i of [-1,1])for(let k=0;k<12;k++){
  const c=(j,q,z)=>pt(i*3.1+q*Math.sin(j*PI/6),13.75+q*Math.cos(j*PI/6),z);
  quad(c(k,.36,.72),c(k,.53,.72),c(k+1,.53,.72),c(k+1,.36,.72),13,pearl);quad(c(k,.36,.7),c(k+1,.36,.7),c(0,0,.7),c(0,0,.7),13,blue)
 }
 // The gable sweeps up from low shoulders to a rounded head.
 const rise=x=>{const a=Math.abs(x);return a>4.5?.5:a>2.1?.5+1.25*(1-Math.sin((a-2.1)/2.4*PI/2)):1.75+.8*Math.sqrt(1-(a/2.1)**2)};
 for(let k=0;k<44;k++){
  const a=-5.54+k*11.08/44,b=a+11.08/44,u=g+rise(a),v=g+rise(b);
  quad(pt(a,g,.664),pt(b,g,.664),pt(b,v,.664),pt(a,u,.664),40,red,.1,1);
  quad(pt(a,u-.13,.82),pt(b,v-.13,.82),pt(b,v+.12,.82),pt(a,u+.12,.82),13,pearl);
  quad(pt(a,u+.12,.82),pt(b,v+.12,.82),pt(b,v+.12,-1.1),pt(a,u+.12,-1.1),13,pearl);
  quad(pt(a,u-.13,.82),pt(a,u-.13,.66),pt(b,v-.13,.66),pt(b,v-.13,.82),13,shadeStone);
  quad(pt(b,g-.4,-1.1),pt(a,g-.4,-1.1),pt(a,u+.12,-1.1),pt(b,v+.12,-1.1),13,shade(slate,.9))
 }
 for(const i of [-1,1]){
  // Scrolls where the shoulders begin, and an urn on each end.
  for(let k=0;k<9;k++){const c=(j,q)=>pt(i*4.35+q*Math.cos(j*PI/4.5),g+.92+q*Math.sin(j*PI/4.5),.84);quad(c(k,.17),c(k,.34),c(k+1,.34),c(k+1,.17),13,pearl)}
  B(i*5.15,g+.6,.5,.34,.05,.5,pearl);F.finial(i*5.15+6,g+.92,.3,.3,.85)
 }
 // Carved stone cartouche around an oval light.
 const ring=(j,q,z)=>pt(q*Math.sin(j*PI/12),g+1.22+q*.88*Math.cos(j*PI/12),z);
 for(let k=0;k<24;k++){
  quad(ring(k,.56,.80),ring(k,.98+.09*(k%3),.74),ring(k+1,.98+.09*((k+1)%3),.74),ring(k+1,.56,.80),13,shade(pearl,.84+.12*(k%2)));
  quad(ring(k,.44,.84),ring(k,.60,.84),ring(k+1,.60,.84),ring(k+1,.44,.84),13,pearl);quad(ring(k,.45,.79),ring(k+1,.45,.79),ring(0,0,.79),ring(0,0,.79),13,blue)
 }
 for(const j of [-1,0,1]){face(j*.2,g+.86,.035,.72,.80,pearl);face(0,g+1.2+j*.22,.86,.035,.80,pearl)}
 // Brownstone ground floor with a blind arch either side of the gateway.
 for(const i of [-1,1]){
  const X0=2.92,X1=5.55,mid=(X0+X1)/2,R=.92,spring=2.75,Z=.62;
  B(i*(X0+(mid-R-X0)/2),-.6,mid-R-X0,6.5,-.02,Z+.02,brown);B(i*(X1-(X1-mid-R)/2),-.6,X1-mid-R,6.5,-.02,Z+.02,brown);
  const top=5.9;for(let k=0;k<12;k++){
   const a=k*PI/12,b=(k+1)*PI/12,q=(t,z)=>pt(i*mid+R*Math.cos(t),spring+R*Math.sin(t),z),e=t=>pt(i*mid+R*Math.cos(t),top,Z);
   quad(q(a,Z),q(b,Z),e(b),e(a),13,brown);quad(q(a,Z),q(b,Z),q(b,.12),q(a,.12),13,shade(brown,.7));
   const w=t=>pt(i*mid+(R+.2)*Math.cos(t),spring+(R+.2)*Math.sin(t),Z+.03);quad(q(a,Z+.03),w(a),w(b),q(b,Z+.03),13,shade(brown,k%2?1.16:1.06))
  }
  face(i*mid,-.6,2*R,3.35+R,.13,[.36,.17,.12]);B(i*mid,.32,1.5,.09,.14,.42,[.42,.26,.15]);
  for(const k of [-1,1])B(i*mid+k*.6,-.4,.09,.74,.2,.3,baize);
  for(let k=1;k<6;k++)face(i*(X0+.01+(mid-R-X0)/2),k*1.0-.05,mid-R-X0,.03,Z+.012,shade(brown,.62));
  B(i*mid,5.72,X1-X0+.1,.2,Z-.1,.24,shade(brown,1.2))
 }
 // Stone window and curved balcony over the arch.
 for(const i of [-1,1]){B(i*1.02,6.4,.26,2.75,.6,.34,pearl);B(i*1.02,9.1,.38,.2,.6,.42,pearl)}
 for(let k=0;k<12;k++){const c=(t,q)=>pt(q*Math.cos(t*PI/12),9.28+q*.62*Math.sin(t*PI/12),.98);quad(c(k,.86),c(k,1.22),c(k+1,1.22),c(k+1,.86),13,pearl);quad(c(k,1.22),c(k+1,1.22),pt(1.22*Math.cos((k+1)*PI/12),9.28+.756*Math.sin((k+1)*PI/12),.6),pt(1.22*Math.cos(k*PI/12),9.28+.756*Math.sin(k*PI/12),.6),13,shadeStone)}
 const bow=(k,q=0)=>{const t=-1+k/6;return [t*1.45,.72+(.95+q)*Math.sqrt(Math.max(0,1-t*t*.82))]};
 for(let k=0;k<12;k++){
  const [a,u]=bow(k),[b,v]=bow(k+1);
  for(const [y0,y1] of [[6.0,6.24],[7.0,7.14]]){
   quad(pt(a,y0,u),pt(b,y0,v),pt(b,y1,v),pt(a,y1,u),13,pearl);quad(pt(a,y1,.6),pt(a,y1,u),pt(b,y1,v),pt(b,y1,.6),13,y1<6.5?shadeStone:pearl);quad(pt(a,y0,.6),pt(a,y0,u),pt(b,y0,v),pt(b,y0,.6),13,shade(shadeStone,.7))
  }
  for(const t of [.25,.75]){const x=a+(b-a)*t,z=u+(v-u)*t;B(x,6.24,.085,.76,z-.1,.085,pearl)}
 }
 for(const i of [-1,1])B(i*.85,5.55,.24,.5,.55,.75,shadeStone);
 // ---- Tower: slate plinth, a balustrade, two square stages with round-headed openings,
 // corner urns and a small gilded dome.
 const axis=pos(T),angle=Math.atan2(gate.dz,gate.dx);
 const deck=(z,w,v,c)=>cube(axis[0],y+z,axis[1],w,w,v,13,c,angle);
 deck(h,5.5,4.4,slate);for(let k=1;k<9;k++)deck(h+k*.48,5.53,.03,shade(slate,.72));
 deck(h+4.4,5.75,.16,pearl);deck(h+4.56,5.95,.2,pearl);
 const sides=(r,f)=>{for(let i=0;i<4;i++){const c=k=>{const t=(k+.5)*PI/2;return pos(T+r*Math.SQRT2*Math.cos(t),r*Math.SQRT2*Math.sin(t))};f(landmarkFace(c(i+1),c(i),y+h),2*r)}};
 sides(2.75,(f,w)=>{
  f.block(w/2,4.76,w,.13,-.16,.2,pearl);f.block(w/2,5.62,w,.13,-.17,.22,pearl);
  for(let k=1;k<13;k++)f.block(k*w/13,4.89,.12,.74,-.13,.12,pearl);
  for(const x of [0,w])f.block(x,4.76,.42,1.12,-.24,.42,pearl)
 });
 for(const [b,r,v,a,sill,spring] of [[4.76,1.95,5.0,.72,1.35,2.75],[10.2,1.24,3.0,.44,.55,1.55]]){
  deck(h+b,2*r,v,pearl);
  sides(r,(f,w)=>{
   const c=w/2,arch=(k,q,z)=>f.pt(c+q*Math.cos(k*PI/12),b+spring+q*Math.sin(k*PI/12),z);
   f.face(c,b+sill,2*a,spring-sill,.03,13,blue);
   for(let k=0;k<12;k++){quad(arch(k,a,.03),arch(k+1,a,.03),arch(0,0,.03),arch(0,0,.03),13,blue);quad(arch(k,a,.1),arch(k,a+.17,.1),arch(k+1,a+.17,.1),arch(k+1,a,.1),13,shade(pearl,1.03))}
   for(const i of [-1,1]){
    f.block(c+i*(a+.085),b+sill,.17,spring-sill,0,.1,pearl);
    // Quoins on each corner.
    const n=Math.round(v/.42);for(let k=0;k<n;k++)f.block(c+i*(r-(k%2?.17:.23)),b+k*v/n+.03,k%2?.36:.48,v/n-.06,0,.07,shade(pearl,.95))
   }
   for(const x of [-1,0,1])f.face(c+x*a*.5,b+sill,.045,spring-sill+a*(x?.8:.96),.05,13,pearl);
   for(let k=0;k<6;k++)f.face(c,b+sill+k*(spring-sill)/5,2*a,.045,.052,13,pearl);
   f.block(c,b+sill-.14,2*a+.5,.14,0,.18,pearl);f.block(c,b+spring+a+.02,.22,.4,.05,.12,pearl)
  });
  deck(h+b+v,2*r+.35,.14,shade(pearl,.93));deck(h+b+v+.14,2*r+.62,.2,pearl);deck(h+b+v+.34,2*r+.2,.1,pearl);
  sides(r+.08,(f,w)=>f.finial(0,b+v+.42,0,.2,.8))
 }
 const P=(i,q,b)=>point(pos(T+q*Math.cos(i*PI/8),q*Math.sin(i*PI/8)),y+h+b);
 function course(a,b,q,t,c){for(let i=0;i<16;i++)quad(P(i,q,a),P(i+1,q,a),P(i+1,t,b),P(i,t,b),13,shade(c,.86+.2*Math.cos(i*.3927)))}
 course(13.62,13.95,1.12,1.12,pearl);
 // A gilded cap that sweeps in to a ball.
 const cap=t=>.16+1.06*(1-t)**2.1;
 for(let i=0;i<8;i++)course(13.95+1.2*i/8,13.95+1.2*(i+1)/8,cap(i/8),cap((i+1)/8),gold);
 for(let i=0;i<4;i++)course(15.1+.4*i/4,15.1+.4*(i+1)/4,.06+.2*Math.sin(i*PI/4),.06+.2*Math.sin((i+1)*PI/4),gold);deck(h+15.1,.1,2.0,gold);
 const X=(x,z)=>point(pos(T,x),y+h+z);
 quad(X(-1.34,16.23),X(.94,16.23),X(.94,16.31),X(-1.34,16.31),13,gold);
 quad(X(-1.41,15.88),X(-.61,16.11),X(-.61,16.46),X(-1.41,16.69),13,gold);
 quad(X(.84,15.93),X(1.48,16.28),X(.84,16.6),X(.84,16.6),13,gold)
}

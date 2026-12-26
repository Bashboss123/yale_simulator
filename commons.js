// Commons, Carrère and Hastings, 1901, as restored for the Schwarzman Center.
// Layout from Yale's visitor plans at schwarzman.yale.edu, finishes from the photographs at
// architecturalrecord.com and bdcnetwork.com: orange brick between leaded windows,
// carved oak screens under a painted arch at both ends, iron ring chandeliers and
// a pale terrazzo floor with small oak tables.
const cmnBrick=[.93,.63,.44],cmnClay=[.72,.44,.24],cmnOak=[.50,.255,.115],cmnDark=[.27,.13,.062],cmnIron=[.13,.10,.08],
 cmnGlow=[2,1.62,.98],cmnDoorBays=[25.45,44.35,63.25];
function commonsRoom(h,{P,box,flat,panel,end,beam}){
 const {start:A,end:B,mid:M,w:W,blocks}=h,L=M-W,R=M+W,H=17.58,bays=10,span=(B-A)/bays;
 // A carved boss: a low cone on an oval outline reads as modelled relief.
 const boss=(d,s,k,y,rx,ry,out,c,n=10)=>{
  const at=j=>P(d+rx*Math.cos(2*PI*j/n),s,y+ry*Math.sin(2*PI*j/n)),top=P(d,s-k*out,y+ry*.12);
  for(let j=0;j<n;j++)quad(at(j),at(j+1),top,top,13,shade(c,.82+.36*Math.max(0,Math.sin(2*PI*(j+.5)/n))+.1*Math.cos(2*PI*j/n)))
 };
 // The same boss on an end wall, where the wall runs along s.
 const knob=(d,e,s,y,rx,ry,out,c,n=10)=>{
  const at=j=>P(d,s+rx*Math.cos(2*PI*j/n),y+ry*Math.sin(2*PI*j/n)),top=P(d+e*out,s,y+ry*.12);
  for(let j=0;j<n;j++)quad(at(j),at(j+1),top,top,13,shade(c,.82+.36*Math.max(0,Math.sin(2*PI*(j+.5)/n))+.1*Math.cos(2*PI*j/n)))
 };
 // Terrazzo in large grey fields with darker strips along the aisle and at every bay.
 flat(A,B,L,R,.002,[.60,.565,.51]);
 for(const [s,w] of [[M-2.35,.2],[M+2.15,.2],[L+.95,.16],[R-1.1,.16],[M-6.35,.1],[M+6.25,.1]])flat(A,B,s,s+w,.008,[.36,.33,.30]);
 for(let j=0;j<=bays;j++){const d=clamp(A+j*span,A+.1,B-.1);quad(P(d-.09,L,.007),P(d+.09,L,.007),P(d+.09,R,.007),P(d-.09,R,.007),13,[.36,.33,.30])}
 for(const k of [-1,1]){
  const s=M+k*W,cuts=k===1?[]:annexDoors;
  let prev=A;
  for(const gap of [...cuts,B+1.46]){
   const stop=gap-1.46,n=Math.max(1,Math.round((stop-prev)/1.05)),w=(stop-prev)/n;
   // Oak wainscot: stiles, sunk fields, a plate rail and a moulded cap.
   panel(prev,stop,s-k*.09,0,3.02,cmnOak);panel(prev,stop,s-k*.13,0,.24,shade(cmnOak,.72));
   for(let j=0;j<n;j++){
    const d=prev+(j+.5)*w;
    for(const [y,v] of [[.38,1.02],[1.56,1.02]]){
     panel(d-w*.38,d+w*.38,s-k*.1,y,v,shade(cmnOak,.62));panel(d-w*.31,d+w*.31,s-k*.115,y+.08,v-.16,shade(cmnOak,1.08))
    }
   }
   box((prev+stop)/2,s-k*.17,2.72,stop-prev,.24,.09,shade(cmnOak,1.12));box((prev+stop)/2,s-k*.2,2.95,stop-prev,.34,.13,shade(cmnOak,1.2));
   prev=gap+1.46
  }
  // Brick runs unbroken above the panelling.
  for(let j=0;j<bays;j++)panel(A+j*span,A+(j+1)*span,s,3,H-3+.2,cmnBrick,16,span/1.9,(H-3)/1.7);
  // Moulded clay courses under the windows and below the roof.
  for(const [y,v,o,c] of [[4.02,.34,.1,cmnClay],[4.36,.1,.16,shade(cmnClay,1.2)],[11.62,.5,.12,cmnClay],[12.12,.16,.3,shade(cmnClay,1.22)]])
   for(let j=0;j<bays;j++)box(A+(j+.5)*span,s-k*o/2,y,span,o,v,c);
  for(let d=A+.35;d<B;d+=.7){boss(d,s-k*.1,k,4.19,.2,.11,.07,shade(cmnClay,1.25),6);boss(d,s-k*.12,k,11.87,.24,.17,.09,shade(cmnClay,1.25),6)}
  for(let j=0;j<=bays;j++){
   const d=clamp(A+j*span,A+.8,B-.8),o=.36;
   // Broad brick pier with a framed trophy.
   for(const [y0,y1] of [[4.46,11.62]]){
    panel(d-.95,d+.95,s-k*o,y0,y1-y0,shade(cmnBrick,1.06),16,1,(y1-y0)/1.7);
    for(const e of [-1,1])quad(P(d+e*.95,s,y0),P(d+e*.95,s-k*o,y0),P(d+e*.95,s-k*o,y1),P(d+e*.95,s,y1),16,shade(cmnBrick,.86),.2,(y1-y0)/1.7)
   }
   const f=s-k*(o+.01);
   for(const [y,v] of [[7.9,.09],[10.71,.09]])box(d,f,y,1.36,.1,v,cmnClay);
   for(const e of [-1,1])box(d+e*.64,f,7.9,.09,.1,2.85,cmnClay);
   boss(d,f,k,9.25,.36,.56,.24,shade(cmnClay,1.12),12);boss(d,f,k,10.12,.2,.26,.2,cmnClay,8);boss(d,f,k,8.4,.16,.3,.14,cmnClay,8);
   for(const e of [-1,1]){boss(d+e*.36,f,k,9.72,.17,.3,.13,cmnClay,7);boss(d+e*.33,f,k,8.76,.18,.26,.13,cmnClay,7)}
   box(d,s-k*.24,11.5,2.1,.52,.14,shade(cmnClay,1.2));
   // Scrolled oak bracket under each truss.
   for(const [u,y,v] of [[.32,10.75,.9],[.62,11.3,.8],[.98,11.72,.5]])box(d,s-k*u,y,.42,.5,v,shade(cmnDark,1.15+u*.3))
  }
  for(let j=0;j<bays;j++){
   const d=A+(j+.5)*span,r=1.12,y=4.72,v=6.55,f=s-k*.05,frame=[.17,.12,.085];
   // Pale leaded glass: one large light in front, small quarries drawn with thin leads.
   panel(d-r,d+r,f,y,v,[1.02,1.05,.95]);
   for(let q=1;q<9;q++)panel(d-r+q*r/4.5-.009,d-r+q*r/4.5+.009,f-k*.015,y,v,[.36,.36,.31]);
   for(let q=1;q<15;q++)panel(d-r,d+r,f-k*.015,y+q*v/15,.018,[.36,.36,.31]);
   for(let q=0;q<7;q++)panel(d-r+((q*4)%9)*r/4.5,d-r+((q*4)%9+1)*r/4.5,f-k*.01,y+((q*7+j)%15)*v/15,v/15,q%2?[.86,.93,.80]:[1.1,1,.76]);
   for(const e of [-1,1]){box(d+e*(r+.09),s-k*.12,y-.12,.2,.26,v+.24,frame);box(d+e*r*.34,s-k*.09,y,.07,.12,v,frame)}
   for(const t of [0,.36,.72,1])box(d,s-k*.1,y+v*t-.05,2*r,.16,.1,frame);
   box(d,s-k*.16,y-.26,2*r+.7,.36,.15,shade(cmnClay,1.15));box(d,s-k*.12,y+v+.1,2*r+.5,.26,.24,cmnClay);
   // Pairs of small globes stand on the panelling.
   if(!(k<0&&cuts.some(q=>Math.abs(q-d)<2.2)))for(const e of [-1,1]){
    const x=d+e*1.9;if(k<0&&cuts.some(q=>Math.abs(q-x)<1.7))continue;
    box(x,s-k*.3,2.42,.05,.3,.05,cmnIron);for(const u of [-.24,0,.24])smlTurned(P,x+u,s-k*.44,6,[[2.42,.03],[2.47,.07,cmnIron],[2.5,.05,cmnGlow],[2.58,.09,cmnGlow],[2.66,.05,cmnGlow],[2.67,0,cmnGlow]]);box(x,s-k*.44,2.4,.6,.03,.03,cmnIron)
   }
  }
  // Pedimented oak doorcases: open ones to the servery, closed ones toward the plaza.
  for(const d of k<0?annexDoors:cmnDoorBays){
   const r=1.49,f=s-k*.2;
   for(const e of [-1,1])box(d+e*r,f,0,.3,.5,3.18,cmnOak);
   if(k<0){panel(d-1.46,d+1.46,s,3.02,.2,cmnOak)}
   else{
    panel(d-r,d+r,s-k*.14,0,3.18,cmnDark);
    for(const e of [-1,1]){
     for(const [y,v] of [[.2,.8],[1.12,1.8]])panel(d+e*.72-.52,d+e*.72+.52,s-k*.17,y,v,shade(cmnOak,1.1));
     panel(d+e*.72-.36,d+e*.72+.36,s-k*.19,1.3,1.44,[.20,.25,.25]);box(d+e*.14,s-k*.24,1.02,.05,.06,.34,[.80,.60,.28])
    }
   }
   box(d,f,3.18,3.7,.62,.2,shade(cmnOak,1.18));box(d,f,3.38,3.95,.76,.1,shade(cmnOak,1.3));
   for(const [z,c] of [[f-k*.3,shade(cmnOak,.8)]])quad(P(d-1.9,z,3.48),P(d+1.9,z,3.48),P(d,z,4.32),P(d,z,4.32),13,c);
   for(const e of [-1,1]){const a=P(d+e*2,f,3.48),b=P(d,f,4.42),q=(D,S,Y)=>P(D,S,Y);
    quad(q(d+e*2,f-k*.4,3.48),q(d,f-k*.4,4.36),q(d,f-k*.4,4.5),q(d+e*2,f-k*.4,3.62),13,shade(cmnOak,1.25));
    quad(q(d+e*2,f-k*.4,3.62),q(d,f-k*.4,4.5),q(d,s,4.5),q(d+e*2,s,3.62),13,shade(cmnOak,1.4))}
   boss(d,f-k*.31,k,3.82,.2,.18,.1,shade(cmnOak,1.3),8)
  }
 }
 // Open timber roof. Chestnut brown trusses, a lattice of struts, and boards between purlins.
 for(let j=0;j<=bays;j++){
  const d=clamp(A+j*span,A+.3,B-.3);
  box(d,M,12.2,.42,2*W-.3,.42,cmnDark);box(d,M,13.7,.34,2*W*.7,.26,shade(cmnDark,1.2));box(d,M,12.4,.36,.4,5,cmnDark);
  for(const k of [-1,1]){
   beam(d,M+k*W,12.3,M,17.2,.46,.44,cmnDark);
   beam(d,M+k*.2,12.5,M+k*4.1,15.4,.24,.26,shade(cmnDark,1.25));beam(d,M+k*4.1,12.5,M+k*7.9,13.7,.24,.24,shade(cmnDark,1.25));
   box(d,M+k*4.1,12.6,.26,.26,2.85,cmnDark);box(d,M+k*7.9,12.6,.26,.26,1.25,cmnDark);
   beam(d,M+k*(W-.2),10.9,M+k*(W-2.3),12.3,.3,.34,shade(cmnDark,1.2))
  }
 }
 for(const k of [-1,1]){
  const V=(d,t)=>P(d,M+k*W*t,17.59-t*5.17);
  for(let i=0;i<14;i++)for(let j=0;j<bays;j++)quad(V(A+j*span,i/14),V(A+(j+1)*span,i/14),V(A+(j+1)*span,(i+1)/14),V(A+j*span,(i+1)/14),13,shade([.33,.165,.08],i%2?.86:1.08));
  for(let i=1;i<=6;i++)box((A+B)/2,M+k*W*i/6.4,17.3-i/6.4*5.17,B-A,.2,.24,shade(cmnDark,.95));
  for(let j=0;j<bays*4;j++){const d=A+(j+.5)*span/4;beam(d,M+k*W,12.36,M,17.4,.1,.12,shade(cmnDark,1.3))}
 }
 // Gable ends: brick, a gilded arch, and a carved oak screen that carries a balcony.
 for(const [D,e,open] of [[A,1,true],[B,-1,false]]){
  const d=q=>D+e*q,wall=(l,r,y,v)=>end(D,l,r,y,v,cmnBrick,16,(r-l)/1.9,v/1.7);
  if(open){wall(L,-2.24,-.15,H+.3);wall(2.24,R,-.15,H+.3);wall(-2.25,2.25,4,H-3.9)}else wall(L,R,-.1,H+.2);
  const cy=6.35,arc=(j,r,q)=>P(d(q),M+r*Math.cos(j*PI/28),cy+r*Math.sin(j*PI/28));
  for(let j=0;j<28;j++){
   const l=.84+.22*Math.sin(j*PI/28);
   quad(arc(j,4.7,.06),arc(j+1,4.7,.06),arc(j,0,.06),arc(j,0,.06),13,shade([1.16,.76,.36],l+.1));
   for(const [r0,r1,q,c] of [[4.7,4.95,.16,[.58,.42,.2]],[4.95,5.75,.12,[1.1,.88,.5]],[5.75,5.95,.2,[.58,.42,.2]],[5.95,6.3,.1,shade(cmnBrick,.8)]])quad(arc(j,r0,q),arc(j+1,r0,q),arc(j+1,r1,q),arc(j,r1,q),13,shade(c,l));
   // Painted flowers and lozenges around the arch.
   const t=(j+.5)*PI/28,s=M+5.35*Math.cos(t),y=cy+5.35*Math.sin(t);
   if(j%2)knob(d(.13),e,s,y,.17,.26,.02,[.24,.36,.22],4);else knob(d(.13),e,s,y,.16,.16,.02,[.62,.27,.12],6)
  }
  const top=4.25,front=d(.42),n=8,w=2*W/n,skip=(s,r)=>open&&Math.abs(s)<2.24+r;
  // Screen carcass, left clear at the entrance.
  for(const [l,r] of open?[[L,-2.3],[2.3,R]]:[[L,R]]){
   box(d(.2),(l+r)/2,0,.4,r-l,top,cmnDark);blocks.push([d(.3),(l+r)/2,.6,r-l]);
   box(d(.24),(l+r)/2,0,.5,r-l,.26,[.52,.26,.21])
  }
  const posts=open?[-14.95,-11.85,-8.75,-5.65,-2.55,2.55,5.65]:[-15.4,-12.6,-9.8,-7,-4.2,-1.4,1.4,4.2];
  for(const s of posts){
   // A bearded figure bends under each bracket on a tapering pedestal.
   box(front,s,0,.34,.5,.34,[.58,.30,.25]);
   for(let j=0;j<4;j++)box(front,s,.34+j*.42,.26+j*.012,.3+j*.035,.42,shade(cmnOak,j%2?1.08:1));
   smlTurned((x,z,y)=>P(x,z,y),d(.5),s,8,[[2.02,.2],[2.2,.27,cmnOak],[2.45,.23,shade(cmnOak,1.1)],[2.8,.3,shade(cmnOak,1.15)],[3.05,.24,cmnOak],[3.12,.1,cmnOak]]);
   smlTurned((x,z,y)=>P(x,z,y),d(.58),s,7,[[3.1,.09],[3.2,.15,shade(cmnOak,1.15)],[3.36,.16,shade(cmnOak,1.2)],[3.48,.1,cmnDark],[3.5,0,cmnDark]]);
   for(const k of [-1,1]){beam(d(.56),s+k*.24,2.92,s+k*.4,3.3,.15,.15,shade(cmnOak,1.12));beam(d(.56),s+k*.4,3.28,s+k*.16,3.68,.13,.13,shade(cmnOak,1.12))}
   box(d(.5),s,3.62,.5,.62,.2,shade(cmnOak,1.15));for(const k of [-1,1])box(d(.62),s+k*.18,3.82,.44,.14,.42,cmnOak)
  }
  for(let j=1;j<posts.length;j++){
   const l=posts[j-1]+.3,r=posts[j]-.3,m=(l+r)/2,v=r-l;if(open&&Math.abs(m)<1)continue;
   // Double doors with turned bars over glass, and a garland above.
   for(const k of [-1,1]){
    const x=m+k*v/4,q=v/4-.05;
    end(d(.41),x-q,x+q,.1,2.75,shade(cmnOak,1.1));end(d(.42),x-q+.12,x+q-.12,.82,1.8,[.62,.40,.16]);end(d(.42),x-q+.12,x+q-.12,.24,.44,shade(cmnOak,.7));
    for(let t=0;t<5;t++)box(d(.45),x-q+.2+t*(2*q-.4)/4,.84,.05,.045,1.76,cmnDark);box(d(.5),x,1.02,.07,2*q-.2,.05,cmnIron)
   }
   end(d(.41),l,r,2.95,.62,shade(cmnOak,.72));knob(d(.42),e,m,3.24,.26,.24,.16,shade(cmnOak,1.15),9);
   for(const k of [-1,1])for(let t=1;t<4;t++)knob(d(.42),e,m+k*(.18+t*v*.12),3.3-.09*Math.sin(t*PI/4)*2,.15,.12,.1,shade(cmnOak,1.05),7)
  }
  // Entablature with dentils, then the balcony front and its pierced panels.
  for(const [y,v,o,c] of [[top,.3,.62,1],[top+.3,.12,.78,1.2],[top+.42,.22,.66,.9],[top+.64,.12,.95,1.3],[top+.76,.98,.55,.95],[top+1.74,.14,.78,1.3]])box(d(o/2),M,y,o,2*W,v,shade(cmnOak,c));
  for(let s=L+.12;s<R;s+=.3)box(d(.72),s,top+.5,.14,.15,.13,shade(cmnOak,1.2));
  for(let j=0;j<11;j++){
   const s=L+(j+.5)*2*W/11,v=2*W/11;
   end(d(.56),s-v*.34,s+v*.34,top+.9,.7,shade(cmnDark,.8));for(const t of [-1,0,1])knob(d(.57),e,s+t*v*.21,top+1.25,.23,.25,.13,shade(cmnOak,t?1:1.2),8);
   box(d(.6),s+v/2,top+.8,.14,.3,.9,shade(cmnOak,1.12))
  }
  box(d(.7),M,3.98,.1,2*W-1,.05,cmnIron);for(let s=L+1;s<R;s+=1.5)smlTurned(P,d(.8),s,6,[[3.86,.04],[3.9,.08,cmnGlow],[3.98,.08,cmnGlow],[4,.03,cmnGlow]]);
  // The clock stands on the balcony rail.
  const K=(j,r,q)=>P(d(q),M+r*Math.sin(j*PI/16),7.02+r*Math.cos(j*PI/16));
  for(let j=0;j<32;j++){quad(K(j,.62,.86),K(j+1,.62,.86),K(j,0,.86),K(j,0,.86),13,[1.05,1.03,.95]);quad(K(j,.62,.9),K(j+1,.62,.9),K(j+1,.86,.84),K(j,.86,.84),13,shade(cmnOak,1.1));quad(K(j,.86,.84),K(j+1,.86,.84),K(j+1,.86,.4),K(j,.86,.4),13,cmnOak)}
  for(let j=0;j<12;j++){const t=j*PI/6,p=(r,u)=>P(d(.875),M+r*Math.sin(t)+u*Math.cos(t),7.02+r*Math.cos(t)-u*Math.sin(t));quad(p(.44,-.022),p(.44,.022),p(.56,.022),p(.56,-.022),13,cmnIron)}
  box(d(.62),M,6.1,.5,1.9,.16,shade(cmnOak,1.2));for(const k of [-1,1])knob(d(.8),e,M+k*.98,6.45,.24,.3,.16,cmnOak,8)
 }
 // Eight ring chandeliers in two ranks: candle globes round an iron crown.
 for(const d of [25.45,38.05,56.95,69.55])for(const k of [-1,1]){
  const s=M+k*4.9,iron=cmnIron,ring=(r,y,v,n)=>smlTurned(P,d,s,n,[[y,r-.07],[y,r,iron],[y+v,r,[.24,.17,.11]],[y+v,r-.07,iron]]);
  smlTurned(P,d,s,8,[[6.2,0],[6.32,.12,iron],[6.5,.06,iron],[6.85,.16,[.24,.17,.11]],[7.2,.34,iron],[7.35,.12,iron],[7.9,.2,[.24,.17,.11]],[8.25,.07,iron],[9.1,.14,[.24,.17,.11]],[9.4,.04,iron],[15,.03,iron]]);
  ring(1.5,6.6,.2,24);ring(.72,8.5,.12,14);
  for(let j=0;j<20;j++){const a=2*PI*j/20,x=d+1.5*Math.cos(a),z=s+1.5*Math.sin(a);smlTurned(P,x,z,5,[[6.38,.02],[6.43,.085,cmnGlow],[6.53,.085,cmnGlow],[6.6,.03,cmnGlow]])}
  for(let j=0;j<8;j++){const a=2*PI*j/8;smlTurned(P,d+.72*Math.cos(a),s+.72*Math.sin(a),5,[[8.62,.03],[8.66,.07,cmnGlow],[8.76,.06,cmnGlow],[8.8,0,cmnGlow]])}
  for(let j=0;j<6;j++){
   const a=2*PI*j/6,p=(r,y,u)=>P(d+r*Math.cos(a)-u*Math.sin(a),s+r*Math.sin(a)+u*Math.cos(a),y);
   for(const [r0,y0,r1,y1] of [[1.5,6.8,1.02,7.5],[1.02,7.5,.72,8.5],[.72,8.6,.06,9.5]])quad(p(r0,y0,-.025),p(r0,y0,.025),p(r1,y1,.025),p(r1,y1,-.025),13,[.26,.18,.11]);
   quad(p(.12,7.25,-.03),p(.12,7.25,.03),p(1.46,6.72,.03),p(1.46,6.72,-.03),13,[.24,.17,.11])
  }
 }
 // Small oak tables in clusters. The chairs keep the seats that dining.js offers.
 const oak=[.80,.50,.25],pale=[.86,.57,.31];
 for(const d of [24,34,44,54,64,74])for(const off of [-8.4,-4.1,4.1,8.4]){
  const s=M+off,tan=[.74,.46,.24],navy=[.075,.10,.19],cloth=(d/10+off|0)%3===0?navy:tan;
  blocks.push([d,s,6.9,2.96]);
  for(const [x,l] of [[-2.36,1.92],[0,2.62],[2.36,1.92]]){
   box(d+x,s,.79,l,1.22,.082,oak);box(d+x,s,.7,l-.14,1.08,.09,shade(oak,.8));
   for(const e of [-1,1]){box(d+x+e*(l/2-.2),s,.05,.09,.72,.66,shade(oak,.88));box(d+x+e*(l/2-.2),s,0,.12,.9,.06,shade(oak,.7))}
  }
  for(const k of [-1,1])for(let i=-3;i<=3;i++){
   const x=d+i*.94,t=s+k*1.1;
   box(x,t,.415,.5,.48,.05,pale);box(x,t,.465,.44,.42,.045,cloth);
   box(x,t+k*.235,.56,.42,.05,.38,cloth);box(x,t+k*.25,.93,.5,.06,.05,pale);
   for(const j of [-1,1]){box(x+j*.22,t+k*.235,0,.045,.05,.95,pale);box(x+j*.22,t-k*.2,0,.045,.045,.42,pale)}
  }
  if((d+off*10|0)%4===0){box(d+.1,s,.872,.09,.09,.16,[.93,.93,.9]);box(d-.12,s,.872,.13,.07,.11,cmnIron)}
 }
}
// Where the two clock faces are, while the camera is in or near the room.
function commonsClocks(){
 const h=halls.find(o=>!o.music);if(!h||!hallAt(cam[0],cam[2]))return null;
 return [[h.start+.89,1],[h.end-.89,-1]].map(([d,e])=>{const [x,z]=h.pos(d,h.mid);return {x,z,y:h.floor(17)+7.02,nx:e*h.dx,nz:e*h.dz}})
}

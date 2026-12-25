// References: Yale Library gatesdetail.crop_.jpg, web.library.yale.edu/sites/default/files/mssa405.jpg,
// Yale Alumni Magazine Daily Snap, "No reservation required". All artwork generated locally.
function northArt(){
 const c=document.createElement('canvas');c.width=c.height=512;
 const g=c.getContext('2d'),fill=(x,y,w,h,C)=>{g.fillStyle=C;g.fillRect(x,y,w,h)};
 fill(0,0,512,256,'#ede2c8');
 g.fillStyle='#413630';g.font='bold 30px Georgia';g.textAlign='center';g.fillText('Yale Daily News',256,37);
 fill(14,47,484,2,'#332c2a');g.font='bold 16px Georgia';g.fillText('New Haven    /    Campus Edition',256,67);
 for(let i=0;i<5;i++)for(let j=0;j<28;j++){
  fill(15+98*i,78+6*j,j%8===7?57:85-(j*i%6),3,'#78746a')
 }
 fill(110,79,187,94,'#a8a99d');
 for(let j=0;j<12;j++)fill(110+15*j,118-j%4*6,13,55+j%4*6,'#5f615e');
 fill(187,91,28,82,'#454036');fill(188,88,4,12,'#454036');fill(211,88,4,12,'#454036');
 fill(0,256,512,256,'#9e5334');
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  g.save();g.translate(32+64*i,288+64*j);
  for(let n=0;n<6;n++){
   g.rotate(Math.PI/3);g.fillStyle='#e8bd78';g.beginPath();g.ellipse(0,16,5,10,0,0,2*Math.PI);g.fill();
   fill(-1,0,2,31,'#f2d8a0')
  }
  g.restore()
 }
 return g.getImageData(0,0,512,512)
}
function northReading(i,a,b,c,d,t,B,P,slab,stop,book){
 // Increasing v points into the room, with a clear central aisle and free thresholds.
 const press=i===4,gates=i===14,archive=i===15,R=(press?d-b:c-a)/2,L=press?c-a:d-b;
 const xy=(u,v)=>press?[a+v,(b+d)/2-u]:[(a+c)/2-u,d-v];
 const obj=(u,v,h,w,l,H,C,id=13)=>B(...xy(u,v),h,press?l:w,press?w:l,H,C,id);
 const pt=(u,v,h)=>P(...xy(u,v),h);
 const obstacle=(u,v,w,l)=>stop(...xy(u,v),press?l:w,press?w:l);
 const ink=[.083,.096,.097],brass=[.73,.52,.24],stone=[.78,.71,.59],oak=[.465,.265,.133],dark=[.26,.141,.082],lamp=[1.67,1.45,.94],whiteOak=[.71,.503,.31];
 const swatch=(A,B,C,D,row)=>{
  const put=(p,U,V)=>vertex(p,.01+.98*U,row*.5+.01+.48*V,67,white);
  put(A,0,0);put(B,1,0);put(C,1,1);put(A,0,0);put(C,1,1);put(D,0,1)
 };
 const beam=(p,q,w,C)=>{
  const [x,y,z]=p,[u,v,r]=q,dx=u-x,dz=r-z,n=Math.hypot(dx,dz)||1;
  const side=([x,y,z],s,h)=>[x+s*dz/n*w,y+h,z-s*dx/n*w];
  quad(side(p,-1,0),side(q,-1,0),side(q,1,0),side(p,1,0),13,C);
  for(const s of [-1,1])quad(side(p,s,0),side(q,s,0),side(q,s,w*2),side(p,s,w*2),13,shade(C,.8))
 };
 slab(a,b,c-a,d-b,.064,archive?[.412,.278,.194]:gates?[.343,.353,.33]:[.412,.325,.244]);
 slab(a+.28,b+.28,c-a-.56,d-b-.56,.072,gates?[.45,.414,.35]:archive?[.66,.55,.41]:[.416,.349,.276]);
 slab(a,b,c-a,d-b,9.44,press?oak:stone);
 if(gates){
  // Painted webbing and radial ribs on a star-shaped vault.
  for(let j=0;j<16;j++){
   const end=k=>{const s=Math.sin(k*Math.PI/8),r=Math.cos(k*Math.PI/8),q=Math.max(Math.abs(s),Math.abs(r));return [R*s/q,L/2+L*.5*r/q]};
   const arc=(k,f)=>{const [x,z]=end(k);return pt(x*f,L/2+(z-L/2)*f,9.24-3.5*f*f)};
   for(let k=0;k<6;k++){
    const l=k/6,r=(k+1)/6;
    swatch(arc(j,l),arc(j+1,l),arc(j+1,r),arc(j,r),1);
    beam(arc(j,l),arc(j,r),.093,stone)
   }
   beam(arc(j,j%2?.36:.64),arc(j+1,j%2?.64:.36),.067,stone)
  }
  obj(0,L/2,8.83,.73,.73,.42,brass)
 }
 const count=gates?2:6,span=L/count;
 for(let j=0;j<count;j++){
  const v=(j+.5)*span;
  if(archive){
   // Moulded plaster beams form deep square coffers.
   const plaster=[.86,.81,.71];
   for(const z of [j*span+.16,v])for(const [w,h,H] of [[.46,8.86,.58],[.7,9.26,.18]])obj(0,z,h,R*2,w,H,plaster);
   for(const u of [-R+.2,-1.55,1.55,R-.2])for(const [w,h,H] of [[.4,8.94,.5],[.62,9.28,.16]])obj(u,v,h,w,span,H,plaster);
   for(const s of [-1,1])for(const e of [-1,1])obj(s*1.55,j*span+.16+e*.3,8.62,.3,.26,.34,stone);
   // White glass lanterns hang in two rows.
   for(const s of [-1,1]){
    const X=s*2.09,at=(x,z,h)=>pt(X+x,v+z,h);
    obj(X,v,5.32,.035,.035,3.6,ink);
    smlTurned(at,0,0,12,[[4.42,.02],[4.44,.36,lamp],[4.62,.43,lamp]]);
    smlTurned(at,0,0,12,[[4.62,.47],[4.68,.47,ink],[5.06,.4,[1.6,1.52,1.3]],[5.12,.44,ink],[5.18,.1,ink],[5.4,.03,ink]]);
    for(let k=0;k<6;k++)smlTurned(at,.45*Math.cos(k*PI/3),.45*Math.sin(k*PI/3),4,[[4.6,.018],[5.12,.018,ink]])
   }
  }
  if(press){
   for(const s of [-1,1]){
    const u=s*2.97;
    obj(u,v,4.32,.036,.036,3.62,ink);
    for(let k=0;k<5;k++){
     const x=u+.39*Math.cos(k*2*PI/5),z=v+.39*Math.sin(k*2*PI/5);
     beam(pt(u,v,4.38),pt(x,z,4.38),.033,brass);
     obj(x,z,4.43,.23,.23,.32,lamp)
    }
   }
   obj(0,v,7.85,R*2,.28,.56,dark);
   for(const u of [-3,-1,1,3])obj(u,v,8.4,.15,span,.27,oak)
  }
  for(const s of [-1,1]){
   const U=s*(R-.23);
   if(!gates){
    obj(U,v,.08,.19,span,3.17,dark);
    book(...xy(s*(R-.42),v),.12,press?span-.25:.43,press?.43:span-.25,dark);
    obstacle(s*(R-.42),v,.45,span-.25);
    obj(U,v,2.29,.63,span,.18,oak)
   }
   if(archive){
    obj(s*(R-.57),v,3.21,1.16,span,.26,oak);
    book(...xy(U,v),3.49,.46,span-.18,oak);
    for(const y of [3.51,4.46])obj(s*(R-1.1),v,y,.06,span,.08,ink);
    for(let h=0;h<13;h++)obj(s*(R-1.1),v-span/2+h*span/13,3.5,.046,.045,.97,ink)
   }
   if((gates||archive?s<0:s>0)){
    const h=gates?1.24:2.65,H=gates?3.77:4.91;
    obj(U,v,h,.3,span*.75,H,stone);
    obj(U-s*.175,v,h+.19,.09,span*.66,H-.38,[1.45,1.5,1.67],18);
    for(const q of [-1,0,1])obj(U-s*.27,v+q*span*.163,h,.11,.077,H,stone);
    obj(U-s*.24,v,h+.6*H,.21,span*.7,.1,stone)
   }
   if(archive){
    // Pilasters rise to carved brackets under the beams.
    obj(U,j*span+.16,.11,.5,.28,8.4,stone);obj(U-s*.1,j*span+.16,8.3,.66,.4,.6,stone)
   }
  }
  if(gates){
   const z=gates?v:span*(j+1);
   obj(0,z,4.02,.044,.044,4.92,ink);
   for(let k=0;k<8;k++){
    const arm=h=>pt(.64*Math.cos(h*Math.PI/4),z+.64*Math.sin(h*Math.PI/4),4.12);
    beam(arm(k),arm(k+1),.055,brass);
    if(k%2===0)beam(pt(0,z,4.12),arm(k),.04,ink);
    obj(.64*Math.cos(k*Math.PI/4),z+.64*Math.sin(k*Math.PI/4),4.22,.146,.146,.39,lamp)
   }
  }
 }
 // Periodicals on twin long oak runs. Archive readers have individual stations.
 for(const s of [-1,1]){
  const u=s*(gates?1.55:2.09),rows=gates?1:archive?4:3;
  for(let j=0;j<rows;j++){
   const z=gates?L/2:archive?5.45+j*5.03:5.2+j*7.57,l=gates?4.52:archive?3.49:6.35;
   const wood=gates?whiteOak:oak;
   obj(u,z,.81,1.32,l,.11,wood);
   obstacle(u,z,2.34,l);
   for(const q of [-1,1])obj(u,z+q*(l/2-.24),.08,1,.17,.73,dark);
   const n=gates?4:archive?2:4;
   for(let k=0;k<n;k++){
    const v=z-l/2+(k+.5)*l/n;
    if(!gates){
     obj(u,v,.92,.19,.22,.05,brass);obj(u,v,.97,.037,.037,.36,brass);
     obj(u,v,1.32,.24,.42,.084,lamp);
     if(press){
      const shade=(x,z,h)=>pt(u+x*(1-.46*h),v+z*(1-.46*h),1.355+h*.26);
      for(const side of [-1,1]){
       const C=[.09,.265,.176];
       quad(shade(.2*side,-.33,0),shade(.2*side,.33,0),shade(.2*side,.33,1),shade(.2*side,-.33,1),13,C);
       quad(shade(-.2,.33*side,0),shade(.2,.33*side,0),shade(.2,.33*side,1),shade(-.2,.33*side,1),13,C)
      }
      obj(u,v,1.61,.225,.36,.024,brass)
     }else obj(u,v,1.4,.29,.45,.12,ink)
    }
    for(const q of [-1,1]){
     smlChair((x,z,h,w,l,H,C)=>obj(u+q*(.93+x),v+z,h,w,l,H,C),.07,.43,gates?ink:wood,gates?ink:[.12,.15,.13]);
     if((k*3+j*5+q+s*2+9)%5<2){const w=pt(u+q*.95,v,.06);castAt(w,pt(u,v,.06),['read','write','type','read'][(j+k+(q>0?1:0)+(s>0?2:0))%4],{sit:.45,table:.87,when:inRoom(i)});continue}
     if(press&&q===s)swatch(pt(u+.08*q,v-.38,.934),pt(u+.08*q,v+.38,.934),pt(u+.63*q,v+.38,.934),pt(u+.63*q,v-.38,.934),0);
     else if(k%2===0){
      obj(u+q*.355,v,.927,.47,.58,.026,[.77,.61,.385]);
      obj(u+q*.366,v,.957,.426,.55,.015,[.958,.862,.7])
     }
    }
   }
  }
 }
 if(press){
  for(const s of [-1,1]){
   const u=s*2.94;
   for(let j=0;j<6;j++)obj(u,L-.17,.15+j*.379,2.35,.31,.062,dark);
   for(let j=0;j<12;j++)obj(u-1.1+j*.2,L-.15,.22,.155,.23,1.74,j%2?oak:dark)
  }
 }
 if(archive){
  // Twin tall arches fill the end wall, each with a pair of leaded lights.
  for(const s of [-1,1]){
   const U=s*2.05,z=L-.1,at=(u,e,h)=>pt(U+u,z-e,h),y=(u,w,h)=>h+1.9*smlPoint(u/w);
   for(let j=0;j<12;j++){
    const l=-1+j/6,r=l+1/6,w=1.5;
    quad(at(l*w,.05,.08),at(r*w,.05,.08),at(r*w,.05,y(r*w,w,5.1)),at(l*w,.05,y(l*w,w,5.1)),13,dark);
    for(const [o,e,C] of [[0,.24,stone],[.17,.14,shade(stone,.86)]]){
     const f=(t,k,q=e)=>at(t*(w+o+k),q,y(t*w,w,5.1)+o+k);
     quad(f(l,0),f(r,0),f(r,.17),f(l,.17),13,C);quad(f(l,0),f(r,0),f(r,0,.05),f(l,0,.05),13,shade(C,.75))
    }
   }
   for(const q of [-1,1]){
    obj(U+q*1.6,z-.13,.08,.22,.26,5.1,stone);
    for(const [h,H] of [[1.5,1.9],[4.2,1.7]]){
     const g=(u,v)=>at(q*.62+u,.09,h+v);
     for(let j=0;j<6;j++){const l=-.42+j*.14,r=l+.14,t=u=>H+.5*smlPoint(u/.42);quad(g(l,0),g(r,0),g(r,t(r)),g(l,t(l)),44,[1.2,1.25,1.3],.33,1.2)}
    }
   }
   obj(U,z-.12,.08,.16,.16,6.7,oak);for(const h of [1.2,3.8])obj(U,z-.12,h,3,.14,.16,oak)
  }
  obj(2,1.98,.09,2.51,1.19,.99,oak);obstacle(2,1.98,2.51,1.19);
  obj(2,1.98,1.09,2.63,1.3,.11,whiteOak);
  obj(2,2.1,1.19,.08,.079,.32,ink);obj(2,2.1,1.47,.72,.072,.43,ink)
 }
 if(gates){
  obj(-.01,.22,1.32,3.65,.15,2.17,ink);
  obj(-.01,.31,1.41,3.45,.04,1.99,[.745,.81,.84]);
  for(const s of [-1,1])obj(s*3.91,L-.22,.07,.35,.4,5.86,stone)
 }
}

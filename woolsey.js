// Woolsey Hall, Carrère and Hastings, 1901. Worked out from Sasha's two photographs, with
// the views by the contributors to commons.wikimedia.org/wiki/Category:Woolsey_Hall for the
// vault and the galleries. d runs from the doors toward the organ, s across the hall.
const wsHalf=9,wsSpring=14.6,wsRise=5.8,wsArch=45.6,wsBack=52,wsAisle=4.85,wsBalcony=4.35,wsPiers=[20.2,26.2,32.2,38.2,44.2];
const wsEdge=s=>44.9+.011*s*s,wsStairs=2.24,wsStage=1.165;
// The floor of the hall climbs to the stage by two short flights at the heads of the aisles.
function woolseyLevel(d,s){
 const e=wsEdge(s),r=Math.abs(s);
 if(r<8.95&&d>=e)return wsStage;
 return Math.abs(r-wsAisle)<.7&&d>e-wsStairs?Math.ceil((d-e+wsStairs)*7/wsStairs)*wsStage/7:0
}
function woolseyPass(d,s){
 const e=wsEdge(s),r=Math.abs(s),u=Math.abs(r-wsAisle);
 if(r>8.66)return d<44.9&&!(r<9.04&&d>44.3);
 if(d>wsArch)return d<wsBack-.35&&r<7.6-(d-wsArch)*1.5/(wsBack-wsArch)-.34;
 if(d>=e)return true;
 if(u<.7)return u<.6||d<e-wsStairs-.1;
 return d<e-.32&&!(u<.95&&d>e-wsStairs-.1)
}
function woolseyRoom(h,{P,box}){
 const {start:A,end:B,w:W,blocks}=h,T=wsStage;
 const mauve=[.655,.56,.475],rose=[.60,.455,.38],cream=[.93,.86,.70],ivory=[1.02,.96,.82],gilt=[.79,.62,.32],bright=[1.03,.85,.48],deep=[.46,.32,.14],
  shadow=[.055,.045,.042],wood=[.15,.068,.042],rail=[.235,.115,.065],blue=[.29,.375,.39],sky=[.50,.60,.585],orange=[.86,.58,.24],lampGlow=[2,1.78,1.3],day=[1.62,1.66,1.6],pipe=[.84,.72,.47],stone=[.56,.50,.43];
 const F=(a,b,c,d,col)=>quad(a,b,c,d,13,col);
 const slab=(a,b,l,r,y,c)=>{const n=Math.ceil((b-a)/4);for(let i=0;i<n;i++){const x=a+i*(b-a)/n,z=x+(b-a)/n;F(P(x,l,y),P(z,l,y),P(z,r,y),P(x,r,y),c)}};
 const side=(a,b,s,y,v,c)=>{const n=Math.ceil((b-a)/6);for(let i=0;i<n;i++){const x=a+i*(b-a)/n,z=x+(b-a)/n;F(P(x,s,y),P(z,s,y),P(z,s,y+v),P(x,s,y+v),c)}};
 const across=(d,l,r,y,v,c)=>F(P(d,l,y),P(d,r,y),P(d,r,y+v),P(d,l,y+v),c);
 // Moulded relief: a low cone on an oval outline. q maps local across, up and out.
 const boss=(q,x,y,rx,ry,out,c,n=7)=>{const top=q(x,y+ry*.1,out);for(let j=0;j<n;j++){const at=k=>q(x+rx*Math.cos(2*PI*k/n),y+ry*Math.sin(2*PI*k/n),0);F(at(j),at(j+1),top,top,shade(c,.78+.42*Math.max(0,Math.sin(2*PI*(j+.5)/n))))}};
 // Swept gold line between points of any curve.
 const line=(p,c)=>{for(let i=1;i<p.length;i++)F(p[i-1][0],p[i][0],p[i][1],p[i-1][1],c)};

 // ---- Floor: dark strips of cork and oak, runners in the two aisles ----
 slab(A,wsArch,-W,W,.002,[.30,.235,.18]);
 for(let j=0;j<44;j++)slab(A,wsArch,-W+j*2*W/44,-W+j*2*W/44+.02,.006,[.21,.16,.12]);
 for(const k of [-1,1])for(let j=0;j<20;j++)slab(21.2+j*1.05,22+j*1.05,k*wsAisle-.62,k*wsAisle+.62,.01,j%2?[.17,.145,.135]:[.25,.20,.165]);

 // ---- Side walls, piers, galleries ----
 const pane=(d,s,k,y,r,v,c=day)=>{
  // A round-headed window with a cream frame and thin bars.
  const o=s-k*.05,arc=(j,q,e=0)=>P(d+q*Math.cos(j*PI/14),o-k*e,y+v+q*Math.sin(j*PI/14));
  F(P(d-r,o,y),P(d+r,o,y),P(d+r,o,y+v),P(d-r,o,y+v),c);
  for(let j=0;j<14;j++){F(arc(j,r),arc(j+1,r),P(d,o,y+v),P(d,o,y+v),shade(c,1.04));F(arc(j,r,.04),arc(j+1,r,.04),arc(j+1,r+.2,.04),arc(j,r+.2,.04),shade(cream,.86+.16*Math.sin((j+.5)*PI/14)));F(arc(j,r+.2,.07),arc(j+1,r+.2,.07),arc(j+1,r+.29,.07),arc(j,r+.29,.07),gilt)}
  for(const e of [-1,1])box(d+e*(r+.1),o-k*.04,y,.2,.12,v,cream);
  box(d,o-k*.08,y-.16,2*r+.7,.3,.16,ivory);
  const bar=[.62,.60,.54];
  for(const t of [-.6,-.2,.2,.6])box(d+t*r,o-k*.02,y,.045,.05,v+r*Math.sqrt(1-t*t)-.02,bar);
  for(let t=0;t<=v+.01;t+=v/4)box(d,o-k*.02,y+t-.02,2*r,.05,.05,bar)
 };
 for(const k of [-1,1]){
  const w=k*W,wall=(x,y,e=0)=>P(x,w-k*e,y);
  side(A,wsArch,w,-.1,4.5,shade(cream,.9));side(A,wsArch,w-k*.03,0,.34,shade(cream,.72));side(A,wsArch,w-k*.05,1.12,.09,ivory);side(A,wsArch,w,4.4,9,mauve);
  side(A,wsArch,w-k*.04,8.9,.12,shade(gilt,.85));side(A,wsArch,w-k*.05,12.4,.7,shade(mauve,1.12));side(A,wsArch,w-k*.08,12.36,.09,gilt);
  for(let i=0;i<5;i++){
   const d=23.2+i*6;if(i===4)break;
   // Under the balcony: plain cream wall with a tall window in each bay.
   side(d-.62,d+.62,w-k*.04,1.36,2.2,shade(day,.82));for(const e of [-1,1])box(d+e*.72,w-k*.06,1.26,.2,.14,2.42,ivory);box(d,w-k*.06,3.56,1.64,.16,.18,ivory);box(d,w-k*.09,1.2,1.7,.26,.12,ivory);box(d,w-k*.05,1.36,.06,.08,2.2,cream);box(d,w-k*.05,2.4,1.24,.08,.06,cream);
   for(const e of [-1,1]){const x=d+e*1.98;side(x-.7,x+.7,w-k*.03,1.4,2.3,shade(cream,1.04));side(x-.62,x+.62,w-k*.04,1.48,2.14,shade(cream,.92))}
   if(i<3)pane(d,w,k,6.3,1.3,3.2);
   else{
    // The gallery door nearest the stage has a painted lunette over it.
    side(d-.62,d+.62,w-k*.05,4.6,2.5,[.33,.47,.56]);for(const e of [-1,1])box(d+e*.76,w-k*.1,4.5,.26,.24,2.9,ivory);box(d,w-k*.14,7.3,2.1,.36,.22,ivory);box(d,w-k*.12,7.55,1.7,.3,.3,shade(gilt,.95));
    for(let j=0;j<16;j++){const q=(t,r,e)=>wall(d+r*Math.cos(t*PI/16),8+r*1.15*Math.sin(t*PI/16),e);F(q(j,1.45,.04),q(j+1,1.45,.04),wall(d,8,.04),wall(d,8,.04),j%2?[.56,.68,.66]:[.50,.63,.63]);F(q(j,1.45,.07),q(j+1,1.45,.07),q(j+1,1.62,.07),q(j,1.62,.07),gilt)}
    const Q=(x,y,o)=>P(d+x,w-k*(.06+o),8.75+y);boss(Q,0,0,.46,.46,.02,[.24,.35,.44],14);boss(Q,0,.02,.3,.3,.05,[.78,.62,.42],10);for(const e of [-1,1])for(let j=0;j<4;j++)boss(Q,e*(.62+j*.16),-.35+j*.12,.13,.2,.03,[.36,.50,.40],5)
   }
   for(const e of [-1,1]){const x=d+e*2.25;side(x-.5,x+.5,w-k*.03,5.2,3.4,shade(gilt,.7));side(x-.45,x+.45,w-k*.04,5.26,3.28,shade(mauve,1.1))}
  }
  // Square piers carry the balcony, round columns stand on them and carry the vault.
  for(const d of wsPiers){
   const s=k*9.6;
   box(d,s,0,.98,.98,.36,shade(cream,.86));box(d,s,.36,.84,.84,3.5,cream);box(d,s,3.86,.96,.96,.12,ivory);box(d,s,3.98,1.1,1.1,.2,cream);box(d,s,4.18,1.24,1.24,.2,ivory);
   for(const e of [-1,1]){side(d-.3,d+.3,s-e*.43,.6,3,shade(cream,1.08));across(d+e*.43,s-.3,s+.3,.6,3,shade(cream,1.08))}
   blocks.push([d,s,.98,.98]);
   box(d,s,4.4,1.16,1.16,1.1,ivory);box(d,s,5.5,1.28,1.28,.13,ivory);
   smlTurned(P,d,s,20,[[5.63,.58],[5.75,.6,ivory],[5.84,.52,ivory],[5.93,.55,ivory],[6.02,.47,ivory],[7.8,.47,ivory],[9.8,.45,ivory],[11.8,.405,ivory],[11.86,.44,gilt],[11.95,.43,ivory],[12.12,.5,shade(ivory,.92)]]);
   for(const e of [-1,1])for(const f of [-1,1]){
    // Volutes turned toward the hall and the gallery.
    const Q=(x,y,o)=>P(d+x,s+f*(.44+o),12.2+y);boss(Q,e*.46,0,.2,.2,.07,ivory,10);boss(Q,e*.46,0,.07,.07,.1,gilt,6)
   }
   box(d,s,12.12,.84,.86,.2,ivory);boss((x,y,o)=>P(d+x,s-k*(.46+o),12.42+y),0,0,.2,.14,.12,gilt,7);
   box(d,s,12.34,1.14,1.06,.16,ivory)
  }
  // Entablature: architrave, a mauve frieze, dentils and a gilded cornice.
  const run=(y,v,s0,s1,c)=>{const m=(A+wsArch)/2;for(const x of [-1,0,1])box(m+x*(wsArch-A)/3,k*(s0+s1)/2,y,(wsArch-A)/3+.01,Math.abs(s1-s0),v,c)};
  run(12.5,.34,9.1,10.12,cream);run(12.84,.08,9.02,10.2,gilt);run(12.92,.62,9.14,10.1,mauve);run(13.54,.1,9,10.2,gilt);run(13.64,.24,9.02,10.2,cream);run(13.88,.2,8.84,10.2,shade(cream,1.06));run(14.08,.1,8.72,10.2,gilt);run(14.18,.42,9,10.1,shade(mauve,.95));
  for(let d=A+.2;d<wsArch;d+=.36)box(d,k*8.96,13.66,.18,.16,.19,ivory);
  for(let d=A+.5;d<wsArch-.3;d+=1.2){const Q=(x,y,o)=>P(d+x,k*(9.13-o),13.23+y);boss(Q,0,0,.2,.2,.07,gilt,8);for(const e of [-1,1])boss(Q,e*.38,0,.15,.1,.05,shade(gilt,.92),6)}
  // Coffered gallery ceiling.
  slab(A,wsArch,k*10,w,13.05,shade(mauve,.82));
  for(const d of [A+.2,...wsPiers,...[23.2,29.2,35.2,41.2]])box(d,k*11.8,12.7,.42,3.6,.36,shade(cream,.86));for(const s of [11.1,12.3])run(12.82,.22,s,s+.16,shade(cream,.8));
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){const d=21.7+i*3,s=k*(10.55+j*1.22);F(P(d-1,s-.36,13.02),P(d+1,s-.36,13.02),P(d+1,s+.36,13.02),P(d-1,s+.36,13.02),shade(gilt,.72));F(P(d-.88,s-.26,13),P(d+.88,s-.26,13),P(d+.88,s+.26,13),P(d-.88,s+.26,13),shade(blue,.8))}
  // Balcony: a cream front with sunk panels over a coved soffit, and three rows of seats.
  slab(A,wsArch,k*8.8,w,wsBalcony-.05,shade(ivory,.94));
  run(4.3,.16,8.6,9.1,ivory);run(4.46,.98,8.74,8.9,cream);run(5.44,.1,8.62,9,ivory);run(5.54,.07,8.7,8.94,rail);run(4.52,.05,8.7,8.8,gilt);
  for(let d=23.9;d<wsArch-.6;d+=1.42){side(d-.6,d+.6,k*8.73,4.64,.7,shade(cream,.74));side(d-.54,d+.54,k*8.72,4.7,.58,ivory);box(d+.71,k*8.72,4.56,.1,.07,.86,shade(ivory,1.03))}
  for(let j=0;j<3;j++){box((A+wsArch)/2,k*(11.05+j*.95),4.4,wsArch-A,.95,.14+j*.3,shade(wood,1.5));woolseyBench(P,box,A+.5,wsArch-.8,k*(10.95+j*.95),4.54+j*.3,k,wood,rail)}
  // Shallow opal lamps under the balcony.
  for(let d=23.2;d<45;d+=6)for(const s of [11.2]){const q=(j,r,y)=>P(d+r*Math.cos(j*PI/8),k*s+r*Math.sin(j*PI/8),y);for(let j=0;j<16;j++){F(q(j,.42,4.2),q(j+1,.42,4.2),q(j+1,.24,4.08),q(j,.24,4.08),lampGlow);F(q(j,.24,4.08),q(j+1,.24,4.08),P(d,k*s,4.05),P(d,k*s,4.05),lampGlow);F(q(j,.48,4.29),q(j+1,.48,4.29),q(j+1,.42,4.2),q(j,.42,4.2),gilt)}}
 }

 // ---- Painted vault with three-sided vaulted recesses over the upper windows ----
 const main=s=>wsSpring+wsRise*Math.sqrt(Math.max(0,1-(s/wsHalf)**2)),V=(d,s,q=0)=>P(d,s,main(s)-q);
 const bays=[23.2,29.2,35.2,41.2],R=2.5,reach=x=>5.5+3.5*Math.min(1,Math.abs(x)/R)**1.5,head=x=>wsSpring+2.6*Math.sqrt(Math.max(0,1-(x/R)**2));
 const lit=s=>.86+.2*Math.cos(s/wsHalf*1.4);
 const skin=(d0,d1,g0,g1,k)=>{for(let i=0;i<8;i++){const s=(d,g,t)=>V(d,k*g*Math.sin(t*PI/16)/1);F(s(d0,g0,i),s(d1,g1,i),s(d1,g1,i+1),s(d0,g0,i+1),shade(mauve,lit(g0*Math.sin((i+.5)*PI/16))))}};
 for(const k of [-1,1]){
  let last=A;
  for(const c of [...bays,null]){
   const stop=c===null?wsArch:c-R;const n=Math.ceil((stop-last)/2);for(let i=0;i<n;i++)skin(last+(stop-last)*i/n,last+(stop-last)*(i+1)/n,wsHalf,wsHalf,k);
   if(c===null)break;last=c+R;
   for(let i=0;i<12;i++){
    const x0=-R+i*R/6,x1=x0+R/6,g0=reach(x0),g1=reach(x1);skin(c+x0,c+x1,g0,g1,k);
    // The recess rises from the arch over the window to the groin.
    const a=P(c+x0,k*wsHalf,head(x0)),b=P(c+x1,k*wsHalf,head(x1)),e=V(c+x1,k*g1),f=V(c+x0,k*g0);F(a,b,e,f,shade(mauve,.8+.17*Math.abs(i-5.5)/6));
    // Gilded groin.
    const m=(x,g,o)=>V(c+x,k*(g-o),.05);F(m(x0,g0,0),m(x1,g1,0),m(x1,g1,.24),m(x0,g0,.24),i%2?gilt:bright);F(m(x0,g0,.3),m(x1,g1,.3),m(x1,g1,.36),m(x0,g0,.36),shade(cream,1.02));
    F(P(c+x0,k*(wsHalf+.02),wsSpring-.1),P(c+x1,k*(wsHalf+.02),wsSpring-.1),b,a,shade(mauve,.9))
   }
   // Half-round window behind the cornice.
   const o=k*(wsHalf-.02),q=(j,r)=>P(c+r*Math.cos(j*PI/16),k*(wsHalf-(r>1.9?.06:.02)),wsSpring+.12+r*Math.sin(j*PI/16));
   for(let j=0;j<16;j++){F(q(j,1.88),q(j+1,1.88),P(c,o,wsSpring+.12),P(c,o,wsSpring+.12),shade(day,.94));F(q(j,1.9),q(j+1,1.9),q(j+1,2.06),q(j,2.06),bright)}
   for(const t of [-1.2,-.6,0,.6,1.2])box(c+t,k*(wsHalf-.07),wsSpring+.1,.05,.06,Math.sqrt(1.88**2-t*t),shade(cream,.7));for(const t of [.62,1.24])box(c,k*(wsHalf-.07),wsSpring+t,2*Math.sqrt(1.88**2-t*t),.06,.05,shade(cream,.7));
   // Round blue medallion in the recess, over the window.
   for(let j=0;j<14;j++){const z=(r,t)=>{const x=r*Math.cos(t*PI/7),u=.55+r*.8*Math.sin(t*PI/7)/1.6;const g=reach(x),y0=head(x),y1=main(g),v=clamp(u,0,1);return P(c+x,k*(wsHalf+(g-wsHalf)*v),y0+(y1-y0)*v-.05)};F(z(.5,j),z(.5,j+1),z(0,j),z(0,j),j%3?blue:shade(blue,1.25));F(z(.5,j),z(.5,j+1),z(.62,j+1),z(.62,j),gilt)}
  }
 }
 // Flat ornament laid on the curve of the vault.
 const strip=(d0,s0,d1,s1,w,q,c)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(s1-s0),Math.abs(d1-d0)/3)/.9)),l=Math.hypot(d1-d0,s1-s0),a=-(s1-s0)/l*w/2,b=(d1-d0)/l*w/2;for(let i=0;i<n;i++){const f=t=>[d0+(d1-d0)*t/n,s0+(s1-s0)*t/n],[x,y]=f(i),[u,v]=f(i+1);F(V(x-a,y-b,q),V(u-a,v-b,q),V(u+a,v+b,q),V(x+a,y+b,q),c)}};
 const field=(d0,d1,s0,s1,q,c)=>{const n=Math.max(1,Math.ceil((s1-s0)/.8));for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n;F(V(d0,a,q),V(d1,a,q),V(d1,b,q),V(d0,b,q),c)}};
 const oval=(d,s,rd,rs,q,paint)=>{const n=28,m=4;for(let j=0;j<n;j++)for(let i=0;i<m;i++){const at=(t,r)=>V(d+rd*r*Math.cos(2*PI*t/n),s+rs*r*Math.sin(2*PI*t/n),q);F(at(j,i/m),at(j+1,i/m),at(j+1,(i+1)/m),at(j,(i+1)/m),paint(j,i))}};
 const hoop=(d,s,rd,rs,w,q,c)=>{const n=32;for(let j=0;j<n;j++){const at=(t,e)=>V(d+(rd+e)*Math.cos(2*PI*t/n),s+(rs+e)*Math.sin(2*PI*t/n),q);F(at(j,0),at(j+1,0),at(j+1,w),at(j,w),j%2?c:shade(c,1.14))}};
 const nail=(d,s,r,out,c,n=6)=>{const top=V(d,s,out+.06);for(let j=0;j<n;j++){const at=t=>V(d+r*Math.cos(2*PI*t/n),s+r*Math.sin(2*PI*t/n),.05);F(at(j),at(j+1),top,top,shade(c,.8+.35*(j/n)))}};
 for(const d of [A+.3,...wsPiers.slice(0,4),wsArch-.5]){
  // Broad gilded rib over every pair of columns.
  for(let i=0;i<22;i++){const f=t=>8.99*Math.sin((t/22-.5)*PI),a=f(i),b=f(i+1);for(const [x,w,q,c] of [[0,.62,.04,shade(cream,.88)],[-.36,.1,.1,gilt],[.36,.1,.1,gilt]])F(V(d+x-w/2,a,q),V(d+x+w/2,a,q),V(d+x+w/2,b,q),V(d+x-w/2,b,q),c)}
  for(let j=-20;j<=20;j++)nail(d,8.8*Math.sin(j*PI/42),.15,.07,j%3?gilt:bright)
 }
 for(const [i,c] of [23.2,29.2,35.2,41.2].entries()){
  const big=i%2===1,d0=c-2.45,d1=c+2.45;
  for(const k of [-1,1]){
   field(c-2.4,c-1.5,k>0?3.5:-4.9,k>0?4.9:-3.5,.03,orange);field(c+1.5,c+2.4,k>0?3.5:-4.9,k>0?4.9:-3.5,.03,orange);
   for(const e of [-1,1]){const x=c+e*1.95;for(const [a,b] of [[-.45,3.5],[.45,3.5]])strip(x+a,k*3.5,x+a,k*4.9,.08,.06,gilt);strip(x-.45,k*3.5,x+.45,k*3.5,.08,.06,gilt);strip(x-.45,k*4.9,x+.45,k*4.9,.08,.06,gilt);nail(x,k*4.2,.3,.1,bright,8);
    for(let q=-3;q<=3;q++){strip(x+q*.12,k*3.7,x+q*.12,k*4.7,.02,.05,deep)}}
  }
  // Stepped frame around the middle of the bay.
  const step=[[-2.45,2.1],[-1.9,2.1],[-1.9,2.75],[1.9,2.75],[1.9,2.1],[2.45,2.1]];
  for(const k of [-1,1])for(let j=1;j<step.length;j++){const [a,b]=step[j-1],[u,v]=step[j];for(const [o,w,q,col] of [[0,.3,.05,blue],[.2,.09,.08,gilt],[-.2,.09,.08,gilt]])strip(c+a-Math.sign(a)*o*(a===u?1:0),k*(b+(b===v?o:0)),c+u-Math.sign(u)*o*(a===u?1:0),k*(v+(b===v?o:0)),w,q,col)}
  for(const k of [-1,1])for(let q=0;q<9;q++)nail(c-1.7+q*.425,k*2.75,.1,.05,bright,5);
  if(big){
   // Painted sky.
   field(c-1.86,c+1.86,-2.5,2.5,.02,orange);
   oval(c,0,1.75,2.2,.05,(j,r)=>{const x=(r+.5)*Math.cos(j*PI/14),y=(r+.5)*Math.sin(j*PI/14),t=.5+.3*Math.sin(x*1.3+y*.6)+.2*Math.sin(y*1.9-x*.7);return sky.map((v,i)=>blend(v,[.76,.68,.60][i],clamp(t,0,1)))});hoop(c,0,1.75,2.2,.16,.09,gilt);
   for(const e of [-1,1])for(const k of [-1,1]){nail(c+e*1.55,k*2.05,.26,.12,bright,8);nail(c+e*1.7,k*1.6,.13,.07,gilt)}
  }else{
   // Blue oval with a frieze of gilded figures, between lattice panels.
   oval(c,0,.72,2.05,.05,()=>blue);hoop(c,0,.72,2.05,.14,.09,gilt);
   for(let q=-6;q<=6;q++){nail(c+.05*(q%2),q*.27,.13,.06,shade(orange,.95));nail(c-.18,q*.27,.08,.06,shade(orange,1.1),5)}
   for(const e of [-1,1])for(const k of [-1,1]){const a=c+e*1.35;field(a-.34,a+.34,k>0?.9:-2.1,k>0?2.1:-.9,.05,shade(rose,.45));for(let q=0;q<5;q++){strip(a-.34,k*(.9+q*.3),a+.34,k*Math.min(2.1,1.2+q*.3),.035,.07,gilt);strip(a+.34,k*(.9+q*.3),a-.34,k*Math.min(2.1,1.2+q*.3),.035,.07,gilt)}}
   for(const e of [-1,1]){nail(c+e*1.15,0,.38,.2,bright,9);nail(c+e*1.15,.45,.18,.1,gilt);nail(c+e*1.15,-.45,.18,.1,gilt)}
  }
 }

 // ---- Rear wall, deep balcony and the small upper balcony ----
 for(const [l,r,y,v] of [[-W,-2.24,-.15,4.55],[2.24,W,-.15,4.55]])across(A,l,r,y,v,shade(cream,.9));
 for(const [l,r] of [[-W,-6],[-6,0],[0,6],[6,W]])across(A,l,r,4,8.4,shade(mauve,.97)),across(A,l,r,12.4,8.4,shade(mauve,.97));
 for(const s of [-2.33,2.33])box(A+.1,s,0,.42,.29,4.05,cream);box(A+.1,0,3.98,.46,5.01,.3,ivory);
 for(const k of [-1,1])for(const s of [3.7,6.2,11.4]){across(A+.03,k*s-.9,k*s+.9,.5,3.1,ivory);across(A+.04,k*s-.8,k*s+.8,.6,2.9,shade(cream,.95))}
 slab(A,23.3,-8.8,8.8,wsBalcony-.06,shade(ivory,.94));
 const front=(d,y)=>{box(d,0,y,.42,17.4,.16,ivory);box(d,0,y+.16,.16,17.4,.98,cream);box(d,0,y+1.14,.36,17.4,.1,ivory);box(d,0,y+1.24,.24,17.4,.07,rail);box(d+.08,0,y+.22,.05,17.4,.05,gilt);for(let i=-6;i<6;i++){const s=(i+.5)*1.44;across(d+.09,s-.6,s+.6,y+.34,.7,shade(cream,.74));across(d+.1,s-.54,s+.54,y+.4,.58,ivory)}};
 front(23.3,4.3);
 for(let j=0;j<5;j++){const d=22.3-j*.95,y=4.4+j*.32;box(d,0,4.4,.95,17.4,y-4.4+.14,shade(wood,1.5));for(const [a,b] of [[-8.4,-5.3],[-4.3,4.3],[5.3,8.4]])woolseyRow(P,box,x=>d,a,b,y+.14,wood,rail)}
 for(const s of [-6,0,6])for(const d of [20.4])smlTurned(P,d,s,14,[[4.29,.46],[4.2,.42,lampGlow],[4.08,.24,lampGlow],[4.05,0,lampGlow]]);
 slab(A,21,-9,9,10.2,shade(ivory,.92));front(21,10.2);
 for(let j=0;j<2;j++)woolseyRow(P,box,()=>20-j*.95,-8.3,8.3,10.3+j*.34,wood,rail);
 for(const s of [-6.4,-3.2,0,3.2,6.4]){for(let j=0;j<14;j++){const q=(t,r,o)=>P(A+o,s+r*Math.cos(t*PI/14),14+r*Math.sin(t*PI/14));F(q(j,1.1,.05),q(j+1,1.1,.05),P(A+.05,s,14),P(A+.05,s,14),shade(gilt,.7));F(q(j,1.1,.09),q(j+1,1.1,.09),q(j+1,1.26,.09),q(j,1.26,.09),gilt)}across(A+.05,s-1.1,s+1.1,11.3,2.7,shade(mauve,1.14));for(const e of [-1,1])box(A+.1,s+e*1.5,11.2,.2,.3,3.9,ivory)}

 // ---- The great arch: gilded garland, rose splay with latticed panels ----
 const curve=(half,spring,rise,base,jamb,turn)=>{const p=[];for(let i=0;i<jamb;i++)p.push([-half,base+(spring-base)*i/jamb]);for(let i=0;i<=turn;i++){const t=PI-PI*i/turn;p.push([half*Math.cos(t),spring+rise*Math.sin(t)])}for(let i=jamb-1;i>=0;i--)p.push([half,base+(spring-base)*i/jamb]);return p};
 const J=10,N=26,base=5,O=curve(7.6,11.6,6.5,base,J,N),I=curve(6.1,12.2,3.7,base,J,N),G=curve(8.7,11.6,7.55,base,J,N),last=O.length-1;
 const on=([s,y],d)=>P(d,s,y),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 for(let i=0;i<last;i++){
  const m=G[i],n=G[i+1],k=m[0]+n[0]<0?-1:1,x=Math.abs(m[0]+n[0])/2;
  if(i>=J&&i<last-J)F(on(m,wsArch),on(n,wsArch),P(wsArch,n[0],20.7),P(wsArch,m[0],20.7),shade(mauve,.95));else F(P(wsArch,k*8.7,m[1]),P(wsArch,k*8.7,n[1]),P(wsArch,k*W,n[1]),P(wsArch,k*W,m[1]),shade(mauve,.95));
  for(const [a,b,o,c] of [[0,.16,.14,gilt],[.16,.3,.06,deep],[.3,.72,.1,shade(gilt,.8)],[.72,.86,.06,deep],[.86,1,.16,bright]]){const q=(j,t)=>on(mix(O[j],G[j],t),wsArch-o);F(q(i,a),q(i+1,a),q(i+1,b),q(i,b),shade(c,.88+.14*Math.sin(i/last*PI)))}
  // Solid backing and edges, so that nothing shows past the mouldings.
  F(on(O[i],wsArch-.02),on(O[i+1],wsArch-.02),on(G[i+1],wsArch-.02),on(G[i],wsArch-.02),shade(gilt,.7));
  for(const [C,o] of [[O,.14],[G,.16]])F(on(C[i],wsArch+.02),on(C[i+1],wsArch+.02),on(C[i+1],wsArch-o),on(C[i],wsArch-o),shade(gilt,.9));
  // Garland of fruit and leaves.
  for(const f of [.25,.75]){const a=mix(mix(O[i],G[i],.51),mix(O[i+1],G[i+1],.51),f),Q=(u,v,o)=>P(wsArch-.1-o,a[0]+u,a[1]+v);boss(Q,0,0,.23,.23,.2,(i+f*4)%3<1?bright:gilt,7);for(const e of [-1,1])boss(Q,e*(i<J||i>=last-J?.24:.1),e*(i<J||i>=last-J?.05:.24),.13,.13,.1,shade(gilt,.8),5)}
 }
 for(const k of [-1,1]){F(P(wsArch,k*8.7,11),P(wsArch,k*W,11),P(wsArch,k*W,20.7),P(wsArch,k*8.7,20.7),shade(mauve,.95));
  // Below the arch the walls are cream, with a panelled door in each splay.
  F(P(wsArch,k*7.6,-.1),P(wsArch,k*W,-.1),P(wsArch,k*W,5),P(wsArch,k*7.6,5),cream);
  const q=(t,y,o=0)=>P(wsArch+(wsBack-wsArch)*t,k*(7.6-1.5*t-o),y);
  F(q(0,0),q(1,0),q(1,4.7),q(0,4.7),cream);for(const [y,v,o,c] of [[T,.3,.06,shade(cream,.8)],[4.3,.14,.08,ivory],[4.44,.42,.16,shade(mauve,1.05)],[4.86,.14,.24,shade(mauve,1.2)]]){F(q(0,y,o),q(1,y,o),q(1,y+v,o),q(0,y+v,o),c);F(q(0,y+v,o),q(1,y+v,o),q(1,y+v),q(0,y+v),c);F(q(-.004,y,o),q(-.004,y,-.1),q(-.004,y+v,-.1),q(-.004,y+v,o),c)}
  F(q(.36,T,.05),q(.62,T,.05),q(.62,3.72,.05),q(.36,3.72,.05),ivory);F(q(.38,T,.07),q(.6,T,.07),q(.6,3.6,.07),q(.38,3.6,.07),shade(cream,.9));for(const [a,b] of [[.395,.48],[.5,.585]])for(const [y,v] of [[1.4,.8],[2.35,1.1]])F(q(a,y,.09),q(b,y,.09),q(b,y+v,.09),q(a,y+v,.09),shade(cream,1.08));boss((u,v,o)=>q(.505+u*.1,2.15+v,.09+o),0,0,.1,.05,.06,gilt,6);
  // Urn on a scrolled block where the garland starts to turn.
  const U=(u,v,o)=>P(wsArch-.3-o,k*8.15+u,11.6+v);boss(U,0,0,.34,.44,.3,bright,10);boss(U,0,.55,.2,.2,.24,gilt,8);boss(U,0,-.55,.42,.16,.24,gilt,8);box(wsArch-.2,k*8.15,10.7,.5,.95,.3,gilt);box(wsArch-.2,k*8.15,5,.5,1.2,.34,ivory)
 }
 const depth=t=>wsArch+(wsBack-wsArch)*t,S=(i,t,o=0)=>{const j=Math.floor(i),f=i-j,a=mix(O[j],O[Math.min(last,j+1)],f),b=mix(I[j],I[Math.min(last,j+1)],f),c=mix(a,b,t),l=Math.hypot(c[0],c[1]-9.5);return P(depth(t),c[0]*(1-o/l),c[1]-(c[1]-9.5)*o/l)};
 for(let i=0;i<last;i++)for(const [a,b,c] of [[0,.1,shade(rose,1.12)],[.1,.86,rose],[.86,.93,shade(rose,1.22)],[.93,1,gilt]]){const up=i>=J&&i<last-J?Math.sin((i+.5-J)/N*PI):0;F(S(i,a),S(i+1,a),S(i+1,b),S(i,b),shade(c,1.03-.2*up))}
 for(let i=0;i<last;i+=2){
  // One panel for every two steps: sunk dark lattice in a gold frame.
  const l=i+.36,r=i+1.64,a=.24,b=.72,q=.03;
  F(S(l,a,q),S(r,a,q),S(r,b,q),S(l,b,q),[.17,.095,.07]);
  const X=(u,v)=>S(l+(r-l)*u,a+(b-a)*v,.07),bar=(u0,v0,u1,v1,w,c)=>{const L=Math.hypot(u1-u0,v1-v0),x=-(v1-v0)/L*w,y=(u1-u0)/L*w;F(X(u0-x,v0-y),X(u1-x,v1-y),X(u1+x,v1+y),X(u0+x,v0+y),c)};
  for(let j=-3;j<4;j++){const f=(e)=>{let u0=j/4,v0=0,u1=j/4+1,v1=1;if(u0<0){v0=-u0;u0=0}if(u1>1){v1-=u1-1;u1=1}bar(e?1-u0:u0,v0,e?1-u1:u1,v1,.022,[.62,.42,.24])};f(0);f(1)}
  for(const [u0,v0,u1,v1] of [[0,0,1,0],[0,1,1,1],[0,0,0,1],[1,0,1,1]])bar(u0,v0,u1,v1,.05,gilt);
  const Y=(u,v)=>S(l-.12+(r-l+.24)*u,a-.05+(b-a+.1)*v,.03);for(const [u0,v0,u1,v1] of [[0,0,1,0],[0,1,1,1]])F(Y(u0,v0),Y(u1,v1),Y(u1,v1+.03),Y(u0,v0+.03),shade(rose,1.35))
 }
 // Cartouche with scrolls at the crown of the arch.
 {const Q=(u,v,o)=>P(wsArch-.2-o,u,18.65+v);boss(Q,0,0,.8,.75,.5,bright,14);boss(Q,0,.05,.44,.46,.68,shade(cream,1.05),12);for(const e of [-1,1]){boss(Q,e*.95,.35,.36,.42,.4,gilt,9);boss(Q,e*1.12,-.35,.28,.34,.34,bright,8);boss(Q,e*.42,-.75,.32,.26,.3,gilt,8);boss(Q,e*1.6,.05,.3,.2,.2,gilt,7)}boss(Q,0,.85,.38,.3,.42,gilt,9)}

 // ---- Stage ----
 const boards=[.20,.165,.14],e0=s=>wsEdge(s);
 for(let i=-18;i<18;i++){
  const a=i*.5,b=a+.5,m=Math.abs(a+.25);
  F(P(e0(a),a,T),P(e0(b),b,T),P(wsBack,b,T),P(wsBack,a,T),shade(boards,i%2?1.06:.96));
  F(P(e0(a),a,0),P(e0(b),b,0),P(e0(b),b,T),P(e0(a),a,T),cream);
  if(Math.abs(m-wsAisle)<.7)continue;
  for(const [y,v,o,c] of [[0,.16,.05,shade(cream,.78)],[T-.12,.12,.08,ivory]]){F(P(e0(a)-o,a,y),P(e0(b)-o,b,y),P(e0(b)-o,b,y+v),P(e0(a)-o,a,y+v),c);F(P(e0(a)-o,a,y+v),P(e0(b)-o,b,y+v),P(e0(b),b,y+v),P(e0(a),a,y+v),c)}
  if(i%4)F(P(e0(a)-.02,a+.04,.28),P(e0(b)-.02,b-.04,.28),P(e0(b)-.02,b-.04,.94),P(e0(a)-.02,a+.04,.94),shade(ivory,.97));else box(e0(a+.25)-.05,a+.25,.16,.16,.42,.9,ivory)
 }
 for(const k of [-1,1]){
  const s=k*wsAisle,e=wsEdge(s);
  for(let j=0;j<7;j++){const d=e-wsStairs+(j+.5)*wsStairs/7;box(d,s,0,wsStairs/7+.002,1.32,(j+1)*T/7,shade(cream,j%2?.74:.8));box(d-wsStairs/14+.03,s,(j+1)*T/7-.02,.05,1.33,.03,[.32,.26,.2])}
  for(const f of [-1,1]){
   const x=s+f*.77;box(e-wsStairs/2,x,0,wsStairs,.18,.24,cream);
   // White tube handrails with a rounded top.
   const p=t=>[e-wsStairs-.2+t*(wsStairs+.7),.98+T*clamp((t*(wsStairs+.7)-.2)/wsStairs,0,1)],tube=[1.05,1.02,.95];
   for(let j=0;j<8;j++){const [a,b]=p(j/8),[u,v]=p((j+1)/8);F(P(a,x-.025,b),P(u,x-.025,v),P(u,x+.025,v),P(a,x+.025,b),tube);F(P(a,x-.025,b-.05),P(u,x-.025,v-.05),P(u,x-.025,v),P(a,x-.025,b),tube);F(P(a,x+.025,b-.05),P(u,x+.025,v-.05),P(u,x+.025,v),P(a,x+.025,b),shade(tube,.8))}
   for(const t of [0,.5,1]){const [a,b]=p(t);box(a,x,t===1?T:0,.045,.045,b-(t===1?T:0),tube)}
  }
 }
 // The organ console stands at the middle of the stage front.
 box(43.98,0,0,.78,1.9,.98,rail);box(44.12,0,.98,.5,1.9,.42,rail);box(43.86,0,1.4,.9,1.96,.05,shade(rail,1.3));
 for(let j=0;j<4;j++){box(43.72+j*.13,0,.86+j*.075,.13,1.1,.03,ivory);for(let i=0;i<20;i++)if(i%7!==2&&i%7!==6)box(43.76+j*.13,-.52+i*.055,.89+j*.075,.08,.022,.012,shadow)}
 for(const k of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(43.82+j*.1,k*(.66+i*.06),.99+j*.09,.03,.03,.03,[1.05,1,.9]);
 box(44.02,0,1.45,.03,.66,.36,ivory);box(43.2,0,.5,.34,1.3,.06,rail);for(const k of [-1,1])box(43.2,k*.56,0,.3,.07,.5,rail);blocks.push([43.75,0,1.4,2]);

 // ---- Stage back: patterned wall, Greek key and the gilded organ case ----
 const back=wsBack;
 across(back,-6.1,6.1,T-.1,3.7,[.45,.39,.24]);
 for(let i=0;i<21;i++)for(let j=0;j<6;j++){
  const s=-5.85+i*.585,y=T+.34+j*.585,q=(r,t)=>P(back-.02,s+r*Math.cos(t*PI/4),y+r*Math.sin(t*PI/4)),z=j%2===i%2?[.68,.58,.35]:[.24,.31,.28];
  for(let t=0;t<8;t++)F(q(.27,t),q(.27,t+1),q(.21,t+1),q(.21,t),[.70,.60,.36]);for(let t=0;t<8;t+=2)F(q(.16,t),q(.07,t+1),q(0,0),q(.07,t-1),z);F(P(back-.02,s+.23,y+.29),P(back-.02,s+.29,y+.23),P(back-.02,s+.35,y+.29),P(back-.02,s+.29,y+.35),[.24,.31,.28])
 }
 across(back-.06,-6.1,6.1,4.48,.5,shade(gilt,.8));for(const y of [4.5,4.92])box(back-.08,0,y,.1,12.2,.05,bright);
 for(let i=0;i<22;i++){const s=-6.05+i*.55,z=(a,b,y,v)=>across(back-.08,s+a,s+b,4.56+y,v,[.15,.12,.09]);z(.02,.09,0,.32);z(.02,.47,.27,.055);z(.4,.47,.1,.2);z(.2,.47,.09,.05);z(.2,.27,.09,.12);z(.09,.55,0,.045)}
 across(55.4,-6.3,6.3,4.9,11.5,shadow);for(const k of [-1,1])F(P(back,k*6.12,4.9),P(55.4,k*6.12,4.9),P(55.4,k*6.12,16),P(back,k*6.12,16),shadow);F(P(back,-6.2,15.95),P(55.4,-6.2,15.95),P(55.4,6.2,15.95),P(back,6.2,15.95),shadow);
 // Speaking pipes: a foot cone, a lipped mouth and a long shaft.
 const speak=(d,s,y,v,r,c,plain=false)=>{smlTurned(P,d,s,8,plain?[[y,r],[y+v,r,c],[y+v,r*.6,shade(c,.3)]]:[[y,.02],[y+.62,r,c],[y+v,r,c],[y+v,r*.6,shade(c,.3)]]);if(!plain){across(d-r*1.02,s-r*.52,s+r*.52,y+.66,.09,shadow);if(v>2)for(let j=0;j<v/.34-3;j++)F(P(d-r*1.03,s-r*.5,y+1.05+j*.34),P(d-r*1.03,s,y+.93+j*.34),P(d-r*1.03,s+r*.5,y+1.05+j*.34),P(d-r*1.03,s,y+1.17+j*.34),j%2?[.32,.42,.36]:deep)}};
 const f0=back-.35,fc=back-1.05;
 // Gilded shelf on carved brackets, higher and bolder under the middle bay.
 box(back-.2,0,4.98,.9,12.2,.32,gilt);box(back-.26,0,5.3,1.02,12.2,.1,bright);
 box(fc+.35,0,4.98,1.3,5.7,.42,gilt);box(fc+.32,0,5.4,1.46,5.9,.12,bright);box(fc+.45,0,4.72,1.1,5.3,.26,shade(gilt,.85));
 for(let s=-2.3;s<=2.31;s+=.46)box(fc+.4,s,4.52,.9,.2,.24,s%1?gilt:bright);
 for(const k of [-1,1]){const Q=(u,v,o)=>P(fc+.3-o,k*1.62+u,4+v);box(fc+.62,k*1.62,3.5,.8,.44,1.24,gilt);boss(Q,0,.4,.27,.3,.24,bright,9);boss(Q,0,-.24,.22,.26,.14,gilt,8);for(let j=0;j<4;j++)boss(Q,0,.12-j*.13,.2,.07,.12,bright,6)}
 box(back-.3,0,3.42,.5,2.5,1.1,shade(gilt,.72));across(back-.56,-1.12,1.12,3.52,.9,shade(gilt,1.05));for(let j=0;j<4;j++)across(back-.57,-.8+j*.06,.8-j*.06,4.22-j*.17,.035,deep);
 for(const k of [-1,1]){
  // Flat side bays with eleven pipes, a gold belt and carved pilasters.
  for(let i=0;i<11;i++){const s=k*(3.22+i*.262),t=Math.abs(i-5);speak(f0+.12,s,5.42,2.75+t*.16,.105,pipe);smlTurned(P,f0+.34,s,6,[[8.75,.1],[9.75,.1,shade(pipe,.95)],[9.75,.05,shadow]])}
  box(f0+.18,k*4.55,8.62,.2,2.95,.24,bright);for(let j=0;j<9;j++)boss((u,v,o)=>P(f0+.06-o,k*(3.3+j*.31)+u,8.74+v),0,0,.09,.08,.05,gilt,5);
  for(const s of [6])box(f0+.1,k*s,5.4,.4,.26,4.5,gilt);
  // Rounded cluster beside the middle bay.
  for(let i=0;i<5;i++){const t=i/4*1.35,s=k*(2.02+.82*Math.sin(t)),d=fc+.72-.66*Math.cos(t);smlTurned(P,d,s,7,[[5.5,.03],[6,.1,pipe],[9.7,.1,pipe],[9.7,.05,shadow]]);for(const y of [6.35,8.7]){smlTurned(P,d,s,7,[[y,.125],[y+.16,.125,bright]])}}
  // Tall pilaster with a leafy head.
  box(fc+.02,k*1.62,5.5,.46,.62,4.1,gilt);across(fc-.22,k*1.62-.2,k*1.62+.2,5.95,3.3,bright);box(fc,k*1.62,5.5,.56,.74,.3,bright);box(fc,k*1.62,9.6,.6,.8,.14,bright);
  const Q=(u,v,o)=>P(fc-.26-o,k*1.62+u,9.38+v);for(const e of [-1,1])boss(Q,e*.3,.05,.17,.17,.12,bright,8);boss(Q,0,-.1,.2,.24,.14,gilt,8);
  // Side entablature.
  for(const [y,v,o,c] of [[9.86,.16,.3,bright],[10.02,.3,.2,gilt],[10.32,.34,.22,shade(blue,.9)],[10.66,.12,.36,gilt],[10.78,.16,.5,bright]])box(f0+.3-o/2,k*4.6,y,.5+o,3.4,v,c);
  for(let j=0;j<8;j++){const x=k*(3.2+j*.4);boss((u,v,o)=>P(f0-.05-o,x+u,10.49+v),0,0,.13,.1,.04,j%2?gilt:orange,6)}
  for(let j=0;j<6;j++)box(f0+.1,k*(3.15+j*.55),10.94,.2,.16,.34,j%2?gilt:bright);box(f0+.1,k*4.6,11.2,.3,3.2,.14,gilt);
  // Upper ranks behind, tallest toward the wall of the arch and the center.
  for(let i=0;i<13;i++)speak(back+1.1,k*(2.95+i*.245),11.2,1.5+2.1*Math.sin((1-i/14)*PI*.62)**1.2,.1,shade(pipe,.82),true)
 }
 // Middle bay: nine tall pipes under carved drapery.
 for(let i=-4;i<=4;i++)speak(fc+.14,i*.278,5.52,3.35-Math.abs(i)*.1+(i%2?0:.1),.12,pipe);
 for(let i=0;i<=12;i++){const t=i/12*2-1,Q=(u,v,o)=>P(fc-.12-o,t*1.24+u,9.36-.5*(1-Math.abs(Math.sin(t*PI)))*(Math.abs(t)>.5?1:.55)+v);boss(Q,0,0,.16,.17,.12,i%2?bright:gilt,6)}
 for(const [y,v,o,c] of [[9.86,.16,.3,bright],[10.02,.34,.2,gilt],[10.36,.36,.24,shade(blue,.95)],[10.72,.14,.42,gilt],[10.86,.2,.62,bright]]){box(fc+.45-o/2,0,y,.9+o,5.3+o,v,c)}
 for(let j=-6;j<=6;j++){box(fc-.12,j*.38,10.74,.14,.18,.1,ivory);boss((u,w,o)=>P(fc-.13-o,j*.4+u,10.54+w),0,0,.14,.1,.04,j%2?gilt:orange,6)}
 // Broken scroll pediment around a round shield.
 for(const k of [-1,1]){
  const p=t=>[k*(2.7-1.75*t),11.06+1.1*t*t*(1.6-.6*t)],D=fc-.1;
  for(let j=0;j<10;j++){const [a,b]=p(j/10),[u,v]=p((j+1)/10);F(P(D,a,b),P(D,u,v),P(D,u,v+.32),P(D,a,b+.32),gilt);F(P(D-.06,a,b+.22),P(D-.06,u,v+.22),P(D-.06,u,v+.36),P(D-.06,a,b+.36),bright);F(P(D-.06,a,b+.36),P(D-.06,u,v+.36),P(D+.6,u,v+.36),P(D+.6,a,b+.36),shade(bright,1.1));F(P(D+.02,a,11.05),P(D+.02,u,11.05),P(D+.02,u,v),P(D+.02,a,b),shade(gilt,.78))}
  const Q=(u,v,o)=>P(D-.06-o,k*.95+u,12.32+v);boss(Q,0,0,.36,.36,.16,bright,12);boss(Q,0,0,.16,.16,.24,gilt,8);boss(Q,k*1.1,-.75,.22,.24,.18,bright,8);boss(Q,-k*.12,-.55,.2,.28,.16,gilt,8)
 }
 {const Q=(u,v,o)=>P(fc-.14-o,u,12.35+v);for(let j=0;j<18;j++){const a=2*PI*j/18;boss(Q,.62*Math.cos(a),.66*Math.sin(a),.14,.14,.14,j%2?bright:gilt,6)}boss(Q,0,0,.56,.6,.05,[.16,.27,.38],18);boss((u,v,o)=>Q(u,v,o+.06),0,0,.36,.38,.02,ivory,14);for(const e of [-1,1])across(fc-.26,e*.15-.13,e*.15+.13,12.24,.26,[.16,.27,.38]);boss(Q,0,.84,.24,.2,.2,bright,8)}
 // The tall middle rank rises behind the pediment.
 for(let i=-9;i<=9;i++)speak(back+.55,i*.262,11.05,4.15-Math.abs(i)*.2-(Math.abs(i)>6?.5:0),.118,shade(pipe,.9),true);
 box(back+.5,0,11,.5,5.2,.3,shade(gilt,.8));

 // ---- Risers, piano, cone lamps and lanterns ----
 for(let j=0;j<3;j++){const d=back-2.15+j*.72;box(d,0,T,.72,8.6,.2+j*.2,[.13,.125,.12]);for(let s=-4.3;s<=4.31;s+=1.72)box(d-.33,s,T,.03,.04,.2+j*.2,[.5,.5,.5])}
 for(const k of [-1,1]){for(const y of [.9,1.35,1.75])box(back-1.45,k*4.34,T+y,2.1,.035,.035,shadow);for(const d of [-2.45,-1.45,-.45])box(back+d,k*4.34,T,.04,.04,1.8,shadow)}
 blocks.push([back-1.2,0,2.7,8.8]);
 woolseyPiano(P,box,47.5,1.3,T);blocks.push([47.55,1.45,1.7,2.9]);
 for(const [d,s,y] of [[47.4,-4.6,7.3],[48.4,-2.5,6.7],[47.2,0,7.5],[48.4,2.5,6.7],[47.4,4.6,7.3]]){smlTurned(P,d,s,12,[[y,.32],[y+.72,.06,[1.02,.96,.84]],[y+.8,.03,cream]]);smlTurned(P,d,s,12,[[y+.02,0],[y+.02,.3,lampGlow]]);box(d,s,y+.78,.02,.02,16.4-y-Math.abs(s)*.2,shade(deep,.6))}
 for(const d of [27.2,36.2,43.2])for(const k of [-1,1]){
  const s=k*5,y=12.7,top=main(5);
  // Opal cylinder in a wide pierced gold ring, hung by a chain of small links.
  smlTurned(P,d,s,10,[[y-.62,.03],[y-.5,.2,gilt],[y-.4,.24,bright],[y+.62,.24,lampGlow],[y+.7,.29,gilt],[y+.85,.16,bright],[y+1.05,.05,gilt]]);
  for(let j=0;j<6;j++){const a=j*PI/3;box(d+.25*Math.cos(a),s+.25*Math.sin(a),y-.42,.03,.03,1.08,deep)}
  smlTurned(P,d,s,24,[[y+.02,.56],[y-.06,.64,gilt],[y-.02,.76,bright],[y+.18,.78,gilt],[y+.22,.7,bright],[y+.12,.56,gilt]]);
  for(let j=0;j<12;j++){const a=j*PI/6;boss((u,v,o)=>P(d+(.78+o)*Math.cos(a)-u*Math.sin(a),s+(.78+o)*Math.sin(a)+u*Math.cos(a),y+.09+v),0,0,.09,.08,.05,bright,5)}
  for(let j=0;j<4;j++){const a=j*PI/2+.4,q=(r,z,u)=>P(d+r*Math.cos(a)-u*Math.sin(a),s+r*Math.sin(a)+u*Math.cos(a),z);F(q(.7,y+.2,-.015),q(.7,y+.2,.015),q(.08,y+2.1,.015),q(.08,y+2.1,-.015),gilt);F(q(.24,y,-.02),q(.24,y,.02),q(.66,y,.02),q(.66,y,-.02),gilt)}
  for(let j=0;j<(top-y-2)/.28;j++)box(d,s,y+2+j*.28,.05,.05,.2,j%2?gilt:deep);smlTurned(P,d,s,8,[[top-.3,.06],[top-.16,.24,gilt],[top-.02,.3,bright]])
 }

 woolseyRehearsal(h);

 // ---- Curved rows of dark wooden seats ----
 for(let j=0;j<19;j++){
  const d0=22.3+j*1.02,bend=s=>d0+.012*s*s;
  for(const [a,b] of [[-8.5,-5.72],[-3.98,3.98],[5.72,8.5]]){
   woolseyRow(P,box,bend,a,b,0,wood,rail);
   for(let t=0;t<4;t++){const u=a+(b-a)*(t+.5)/4;blocks.push([bend(u)-.05,u,.62,(b-a)/4+.02])}
  }
  for(const k of [-1,1])if(!wsPiers.some(p=>Math.abs(d0+.9-p)<.1)){const a=k>0?10.5:-13.1;woolseyRow(P,box,()=>d0+.9,a,a+2.6,0,wood,rail);blocks.push([d0+.85,k*11.8,.62,2.62])}
 }
}
// A student choir rehearses on the risers for a few friends in the seats.
function woolseyRehearsal(h){
 const Y=h.floor(17),here=()=>!!hallAt(player.x,player.z)?.music,common={reach:46,near:9,when:here},black=[.07,.07,.08];
 const put=(d,s,td,ts,y,job,o)=>{const [x,z]=h.pos(d,s),[u,v]=h.pos(td,ts);castMember(x,z,Math.atan2(u-x,z-v),job,{...common,y:Y+y,...o})};
 for(let j=0;j<3;j++)for(let i=0;i<5-j%2;i++)put(wsBack-2.2+j*.72,(i-(4-j%2)/2)*1.42,48.7-3,-1.6*.6,wsStage+.2+j*.2,'sing',{coat:black});
 put(48.7,-1.9,52,-.3,wsStage,'conduct',{coat:black,woman:1});h.blocks.push([48.7,-1.9,.5,.5]);
 put(47.5,-.5,47.5,3,wsStage,'play',{coat:black,sit:.5,table:.78,woman:0});
 for(const [j,s] of [[4,-2.5],[4,-1.95],[7,1.4],[9,-7],[9,-6.45],[11,2.5],[13,-.9],[13,7.3]]){const d=22.3+j*1.02+.012*s*s;put(d,s,50,s*.6,0,'listen',{sit:.46})}
}
// One row between s=a and s=b. Backs are bent plywood with a rounded, slightly waved top.
function woolseyRow(P,box,bend,a,b,y,wood,rail){
 const n=Math.round((b-a)/.56),w=(b-a)/n,F=(p,q,r,t,c)=>quad(p,q,r,t,13,c);
 for(let i=0;i<n;i++){
  const s=a+(i+.5)*w,l=s-w/2,r=s+w/2,c=shade(wood,.9+.2*((i*7+(a*3|0))%5+5)%5/5),L=bend(l)-.28,R=bend(r)-.28,M=bend(s)-.28,at=(d,z,h)=>P(d,z,y+h);
  // Seat, back leaning away from the stage, and the polished top rail.
  F(at(L+.06,l+.03,.44),at(R+.06,r-.03,.44),at(R+.5,r-.03,.47),at(L+.5,l+.03,.47),shade(c,1.5));F(at(L+.5,l+.03,.4),at(R+.5,r-.03,.4),at(R+.5,r-.03,.47),at(L+.5,l+.03,.47),shade(c,1.15));
  for(const [g,h,p,q] of [[l,s,L,M],[s,r,M,R]]){const e=g===l?0:.022,f=.022-e;
   F(at(p,g,.36),at(q,h,.36),at(q-.09,h,.9+f),at(p-.09,g,.9+e),shade(c,1.3));F(at(p-.03,g,.36),at(q-.03,h,.36),at(q-.13,h,.9+f),at(p-.13,g,.9+e),c);
   F(at(p-.14,g,.89+e),at(q-.14,h,.89+f),at(q-.07,h,.93+f),at(p-.07,g,.93+e),shade(rail,1.45));F(at(p-.145,g,.84+e),at(q-.145,h,.84+f),at(q-.14,h,.9+f),at(p-.14,g,.9+e),rail)}
  box(L+.18,l,y,.4,.05,.6,shade(wood,.7));box(L+.14,l,y+.6,.5,.06,.04,shade(rail,1.1))
 }
 box(bend(b)-.1,b,y,.4,.05,.64,shade(wood,.7));box(bend(b)-.14,b,y+.62,.5,.06,.04,shade(rail,1.1))
}
// The same seats along the side balconies, facing across the hall.
function woolseyBench(P,box,a,b,s,y,k,wood,rail){
 const n=Math.round((b-a)/1.12),w=(b-a)/n,F=(p,q,r,t,c)=>quad(p,q,r,t,13,c);
 for(let i=0;i<n;i++){const l=a+i*w+.02,r=l+w-.04,c=shade(wood,.92+.16*(i%3)/2),at=(d,u,h)=>P(d,s+k*u,y+h);
  F(at(l,-.42,.44),at(r,-.42,.44),at(r,0,.42),at(l,0,.42),shade(c,1.5));F(at(l,0,.3),at(r,0,.3),at(r,.1,.9),at(l,.1,.9),shade(c,1.3));F(at(l,.04,.3),at(r,.04,.3),at(r,.14,.9),at(l,.14,.9),c);F(at(l,.06,.92),at(r,.06,.92),at(r,.15,.9),at(l,.15,.9),shade(rail,1.4));box(l,s-k*.12,y,.05,.46,.6,shade(wood,.7))}
}
// Concert grand with the lid propped open; the keys face the left of the stage.
function woolseyPiano(P,box,d,s,y){
 const ink=[.05,.048,.05],gloss=[.12,.115,.12],F=(p,q,r,t,c)=>quad(p,q,r,t,13,c);
 const rim=[[-.76,-1.1],[.76,-1.1],[.76,.35],[.6,.85],[.28,1.2],[-.1,1.5],[-.5,1.52],[-.76,1.25]],V=([a,b],h)=>P(d-a,s+b,y+h),n=rim.length;
 for(let i=0;i<n;i++){const a=rim[i],b=rim[(i+1)%n];F(V(a,.68),V(b,.68),V(b,1.02),V(a,1.02),i%2?gloss:ink);F(V(a,.96),V(b,.96),V([0,.2],.96),V([0,.2],.96),[.62,.44,.17]);F(V(a,.68),V(b,.68),V([0,.2],.68),V([0,.2],.68),ink)
  const up=([u,v])=>P(d-u*.98,s+v,y+1.04+(u+.76)*.62);F(up(a),up(b),up([0,.2]),up([0,.2]),gloss)}
 box(d,s-1.16,y+.66,1.5,.34,.08,ink);box(d,s-1.18,y+.74,1.24,.16,.03,[1.05,1.03,.96]);for(let i=0;i<28;i++)if(i%7!==2&&i%7!==6)box(d-.6+i*.0435,s-1.13,y+.77,.02,.09,.014,ink);
 box(d,s-.98,y+.74,1.5,.06,.24,ink);box(d,s-.86,y+1.02,.8,.03,.26,ink);
 for(const [a,b] of [[-.62,-.95],[.62,-.95],[-.3,1.1]]){box(d-a,s+b,y+.08,.11,.11,.6,ink);box(d-a,s+b,y,.07,.07,.08,[.7,.5,.2])}
 box(d-.66,s+.1,y+1,.03,.03,.86,ink);box(d,s-.9,y+.1,.3,.1,.56,ink);
 box(d,s-1.78,y+.42,.86,.36,.08,ink);for(const a of [-.36,.36])box(d+a,s-1.78,y,.05,.28,.42,ink)
}

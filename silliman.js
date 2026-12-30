// The west end of Silliman's courtyard. The terrace inside the College Street gate stands
// about 0.9 m above the lawn, behind a brick wall, and six stone steps lead down between brick
// piers. Levels and places follow the state's 2023 height survey and aerial photograph, the
// materials follow four photographs of the courtyard. Places are in Silliman's own directions
// (see rescoFrame): u runs from College Street to Temple Street, v from Grove to Wall.
const sillAxis=.1,sillSpan=[-60,-37,52,42];
// Lawn levels in metres, every 12 m along u from -30 and every 8 m along v from -34.
const sillLawn=[
 [9.30,8.84,8.72,8.62,8.66,8.72,8.76],[9.30,8.97,8.71,8.63,8.60,8.72,8.70],[9.08,8.82,8.72,8.60,8.55,8.64,8.67],[9.05,8.87,8.74,8.69,8.60,8.60,8.60],
 [9.10,8.96,8.86,8.79,8.74,8.66,8.58],[9.10,8.91,8.80,8.80,8.69,8.70,8.60],[9.10,8.86,8.78,8.83,8.76,8.71,8.62],[9.10,8.97,8.90,8.87,8.79,8.73,8.67]
];
// Retaining walls: each point is [u, v, top].
const sillWalls=[
 [[-32.9,-12.4,10.5],[-32.9,-2.5,10.5]],
 [[-32.9,2.7,10.5],[-32.9,22.3,10.48],[-29.2,22.3,10.46],[-29.2,30,10.4]],
 [[-26.3,22.6,9.5],[-26.3,28.2,10.24],[-14.4,28.2,10.2]],
 [[-11.2,28.2,10.2],[6.1,28.2,10.18]],
 [[8.9,28.2,10.18],[18.8,28.2,10.1]],
 [[20.6,28.8,9.66],[20.6,22.8,9.66],[28.1,22.8,9.66]],
 [[30.9,22.8,9.66],[37.8,22.8,9.66],[37.8,28,9.66]]
];
// Steps: foot, top, width, count.
const sillSteps=[
 [[-31.25,sillAxis],[-33.05,sillAxis],4.2,6],[[-12.8,26.8],[-12.8,28.35],2.6,5],[[7.5,26.8],[7.5,28.35],2.2,5],[[29.5,22.1],[29.5,23.05],2.2,3]
];
const sillEdges=sillWalls.flatMap(l=>l.slice(1).map((b,i)=>{const a=l[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,b,L,du:(b[0]-a[0])/L,dv:(b[1]-a[1])/L}}));
let sillHere=null;
const sillFrame=()=>sillHere||(sillHere=rescoFrame('sm'));
function sillLocal(x,z,m=0){
 if(!campusActive||Math.abs(x-336)>90+m||Math.abs(z-30)>90+m)return null;
 const p=sillFrame().local([x,z]);return p[0]>sillSpan[0]-m&&p[0]<sillSpan[2]+m&&p[1]>sillSpan[1]-m&&p[1]<sillSpan[3]+m?p:null
}
function sillLevel(u,v){
 const a=clamp((u+30)/12,0,5.999),b=clamp((v+34)/8,0,6.999),i=Math.floor(a),j=Math.floor(b),s=a-i,t=b-j;
 const lawn=blend(blend(sillLawn[j][i],sillLawn[j][i+1],s),blend(sillLawn[j+1][i],sillLawn[j+1][i+1],s),t);
 const terrace=10+.14*smoothGrade(clamp((-46-u)/10,0,1))-.3*smoothGrade(clamp((u+44)/24,0,1))*smoothGrade(clamp((v-20)/8,0,1));
 // North of the terrace the dining hall stands on the slope between the two levels.
 if(v< -12.4)return u< -32.9?blend(lawn,terrace,smoothGrade(clamp((-34-u)/9,0,1))):lawn;
 if(u< -32.9||v>22.3&&u< -29.2||v>30&&u< -26.3)return terrace;
 // The sloping path beside the wall.
 if(u< -26.3&&v>22.3)return blend(lawn,terrace,(v-22.3)/7.7);
 const rise=blend(lawn,Math.min(terrace,9.62),smoothGrade(clamp((v-23.5)/7,0,1)));
 // The raised garden of the Head of College's house.
 if(u>20.6)return u<37.8&&v>22.8?9.28:blend(lawn,9.2,smoothGrade(clamp((v-22)/8,0,1)));
 return blend(v>28.2?terrace:lawn,rise,smoothGrade(clamp((u-14)/5.5,0,1)))
}
// What the survey adds to the coarser map-wide ground.
function sillRise(x,z){
 const p=sillLocal(x,z);if(!p)return 0;
 const [u,v]=p,[a,b,c,d]=sillSpan,edge=smoothGrade(clamp(Math.min((u-a)/3,(c-u)/6,(v-b)/4,(d-v)/5),0,1));
 return edge&&(sillLevel(u,v)-bareGround(x,z))*edge
}
// Fine terrain where a wall hides the step in the ground.
function sillRefine(x,z,s){
 const p=sillLocal(x,z,s*.71);if(!p)return false;
 return s>2.6||s>.2&&sillEdges.some(({a,L,du,dv})=>{const i=p[0]-a[0],j=p[1]-a[1],t=i*du+j*dv,r=Math.abs(j*du-i*dv);return t> -s*.71-.1&&t<L+s*.71+.1&&r<s*.71+.06})
}
function sillWall(x,z){
 const p=sillLocal(x,z);if(!p)return 0;
 for(const {a,b,L,du,dv} of sillEdges){
  const i=p[0]-a[0],j=p[1]-a[1],t=i*du+j*dv;
  if(t> -.36&&t<L+.36&&Math.abs(j*du-i*dv)<.36)return Math.max(.42,a[2]+(b[2]-a[2])*clamp(t/L,0,1)+.12-ground(x,z))
 }
 return 0
}
function planSillSteps(add){
 sillHere=null;if(!campusActive||!buildings.some(b=>b.name==='Silliman College'))return;
 for(const [a,b,w,n] of sillSteps){const low=sillLevel(...a),top=sillLevel(b[0]<a[0]?b[0]-.02:b[0],b[1]+(b[1]>a[1]?.02:0));add('Silliman steps',sillFrame().at(...a),sillFrame().at(...b),w,n,low,top-low,true,true).tight=.4}
}
// The map's paths move onto the gate's axis and the sloping path, and the two ranges south
// of the tower, which the map leaves without a name, join the rest of the college.
// Walks the map draws wrong or leaves without a mark at the other colleges.
function layColleges(){
 const near=(o,k,a,b)=>{const F=rescoFrame(k),e=[o.p[0],o.p.at(-1)].map(F.local),d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.6;return d(e[0],a)&&d(e[1],b)};
 for(const o of [...lines])if(o.campus&&o.w<5){
  // Franklin: two walks from Prospect Street pass under the western ranges.
  for(const [a,b,s,t] of [[[-42,-26.7],[-63.1,-7.4],[-43.4,-25.4],[-50.6,-18.8]],[[-11,4.1],[-30.2,22.3],[-12.6,5.6],[-18.8,11.5]]])if(near(o,'bf',a,b)){
   const F=rescoFrame('bf'),S=F.at(...s),T=F.at(...t);lines.push({...o,p:[o.p[0],S]},{...o,p:[S,T],under:true});o.p=[T,o.p.at(-1)]
  }
  // Trumbull: the walk from Rose Walk passes under the east range into the stone court.
  if(near(o,'tc',[31,-12.6],[70.8,-12.9])){const F=rescoFrame('tc'),S=F.at(48.6,-12.7),T=F.at(53,-12.75);lines.push({...o,p:[o.p[0],S]},{...o,p:[S,T],under:true});o.p=[T,o.p.at(-1)]}
  if(near(o,'td',[-8,55.9],[-8,51.1])){const F=rescoFrame('td');o.p=[F.at(-18,56),F.at(-18,51)]}
  if(near(o,'pm',[-1.1,-27.3],[2,-19.2]))o.p=[o.p[0],rescoFrame('pm').at(-.8,-19.2)];
 }
 for(let i=lines.length;i--;)if(near(lines[i],'je',[22,54.1],[22.1,57.6])||near(lines[i],'je',[22,52.5],[22,54.1])||near(lines[i],'pm',[-83,-18.7],[-79.6,-12.9]))lines.splice(i,1)
}
function laySilliman(){
 const F=rescoFrame('sm'),moves=[[-57.3,2.3,-57.3,.1],[-72.9,2.8,-72.9,.1],[-76.4,2.8,-76.4,.1],[8,1.1,8,.1],[-50.9,2.2,-50.9,.1],[-53.4,2.3,-53.4,.1],[-42.1,1.9,-42.1,.1],[-34.6,1.8,-34.8,.1],[-27,22.1,-27.7,21.6],[-26.8,30.7,-27.7,31],[7.5,22.8,7.5,22.4],[7.1,30.5,7.5,30.7]];
 for(const o of lines)if(o.campus&&o.w<3)o.p=o.p.map(q=>{const [u,v]=F.local(q);if(u< -80||u>50||Math.abs(v)>40)return q;const m=moves.find(m=>Math.hypot(m[0]-u,m[1]-v)<.25);return m?F.at(m[2],m[3]):q});
 for(const o of buildings)if(o.campus&&!o.name&&[[-60,28],[-31,45]].some(p=>inside(F.at(...p),o.p)))o.name='Silliman College'
}
// Stepped battlements with pointed panels, as on the four turrets and between them.
function sillCrown(f,x0,x1,h,[id,col,size],trim,tall=2.5){
 const L=x1-x0,corner=L<5.2,foot=tall*.42,m=(x0+x1)/2;
 f.box(m,h-.34,L+.12,.3,0,.2,trim);f.box(m,h,L,foot,-.42,.42,col,id);
 const merlon=(x,w,top)=>{
  f.box(x,h+foot,w,(top-foot)*.6,-.42,.42,col,id);f.box(x,h+foot+(top-foot)*.6,w*.6,(top-foot)*.4,-.42,.42,col,id);
  f.box(x,h+top,w*.6+.12,.12,-.48,.56,trim);for(const s of [-1,1])f.box(x+s*w*.41,h+foot+(top-foot)*.6,w*.2,.1,-.48,.54,trim);
  // A pointed panel framed by slim ribs.
  const r=w*.3,y=h+top-1.05;for(const s of [-1,0,1])f.box(x+s*r,h+.12,.1,y-h-.12+(s?0:.7),0,.1,trim);
  for(const s of [-1,1]){const p=(t,q)=>f.pt(x+s*r*(1-t),y+.86*Math.pow(t,1.5)+q,.1);for(let i=0;i<4;i++)quad(p(i/4,0),p((i+1)/4,0),p((i+1)/4,.13),p(i/4,.13),13,shade(trim,f.light))}
 };
 if(corner){for(const s of [-1,1])merlon(m+s*(L/2-.66),1.32,tall);merlon(m,.72,tall*.72)}
 else{const n=Math.max(1,Math.round((L-.9)/3));for(let i=0;i<n;i++)merlon(m+(i-(n-1)/2)*3,2.1,tall);for(const s of [-1,1])f.box(m+s*(L/2-.25),h+foot,.5,.5,-.42,.42,col,id)}
}
function drawSilliman(){
 const F=rescoFrame('sm'),brick=[108,[.98,.62,.50],2.6],cap=[.84,.82,.77],P=(u,v,y)=>{const [x,z]=F.at(u,v);return [x,y,z]};
 // A run of wall between two points, with a coping that overhangs both faces.
 function run([u,v,h],[a,b,k]){
  const L=Math.hypot(a-u,b-v),n=Math.max(1,Math.round(L/4)),nu=-(b-v)/L,nv=(a-u)/L,at=(t,r,y)=>P(u+(a-u)*t+nu*r,v+(b-v)*t+nv*r,y),top=t=>h+(k-h)*t;
  group(...F.at((u+a)/2,(v+b)/2));
  for(let i=0;i<n;i++){
   const s=i/n,e=(i+1)/n,low=8.3,face=(r,y0,y1,c,m)=>quad(at(s,r,y0(s)),at(e,r,y0(e)),at(e,r,y1(e)),at(s,r,y1(s)),m[0],shade(m[1],c),L/n/m[2],(y1(s)-y0(s))/m[2]),flat=(r,q,y,c)=>quad(at(s,r,y(s)),at(e,r,y(e)),at(e,q,y(e)),at(s,q,y(s)),13,shade(cap,c)),stone=[13,cap,1];
   for(const r of [-.25,.25]){face(r,()=>low,top,r<0?.94:1.04,brick);face(r*1.32,top,t=>top(t)+.12,.95,stone);flat(r,r*1.32,top,.55)}
   flat(-.33,.33,t=>top(t)+.12,1.08)
  }
  for(const [t,s] of [[0,-1],[1,1]]){const y=top(t);quad(at(t,-.25,8.3),at(t,.25,8.3),at(t,.25,y),at(t,-.25,y),brick[0],shade(brick[1],.9),.5/2.6,(y-8.3)/2.6);quad(at(t+s*.07/L,-.33,y),at(t+s*.07/L,.33,y),at(t+s*.07/L,.33,y+.12),at(t+s*.07/L,-.33,y+.12),13,shade(cap,.9))}
 }
 for(const l of sillWalls)for(let i=1;i<l.length;i++)run(l[i-1],l[i]);
 // Square brick piers with a stone cap where a wall meets the steps.
 for(const [u,v,h,w=.62] of sillPiers){
  const r=w/2,q=(a,b,y)=>P(u+a,v+b,y);group(...F.at(u,v));
  const block=(r,y0,y1,[id,col,s])=>{for(const [a,b,c,d,k] of [[-r,-r,r,-r,.92],[r,-r,r,r,1.05],[r,r,-r,r,1],[-r,r,-r,-r,.8]])quad(q(a,b,y0),q(c,d,y0),q(c,d,y1),q(a,b,y1),id,shade(col,k),2*r/s,(y1-y0)/s);quad(q(-r,-r,y1),q(r,-r,y1),q(r,r,y1),q(-r,r,y1),id===13?13:id,shade(col,1.1),2*r/s,2*r/s)};
  block(r,8.3,h,brick);block(r+.07,h,h+.16,[13,cap,1])
 }
}
const sillPiers=sillSteps.flatMap(([a,b,w],i)=>{const h=[10.72,10.4,10.4,9.86][i],r=w/2+.32;return i?[[b[0]-r,b[1]-.15,h],[b[0]+r,b[1]-.15,h]]:[[b[0]+.15,b[1]-r,h],[b[0]+.15,b[1]+r,h]]});

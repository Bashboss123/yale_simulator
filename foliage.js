// Bushes, hedges, ground cover and ivy, made of the same leafy twigs as the trees. Every twig
// is a flat card that takes its light from the whole plant, so a bush is round and soft.
// The place on the twig sheet is packed in one number (see the vertex shader in gl.js).
const looseLeaf=117.6;
// p: where the twig starts, way: along it, out: away from the plant, both of length 1.
function leafTwig(p,way,out,roll,long,wide,col,cell){
 let x=way[1]*out[2]-way[2]*out[1],y=way[2]*out[0]-way[0]*out[2],z=way[0]*out[1]-way[1]*out[0],l=Math.hypot(x,y,z);
 if(l<.02){x=way[2];y=0;z=-way[0];l=Math.hypot(x,z)||1}
 const c=Math.cos(roll)*wide/l,s=Math.sin(roll)*wide;
 x=x*c+out[0]*s;y=y*c+out[1]*s;z=z*c+out[2]*s;
 const U=cell%2*.5,V=(cell>>1)*.5,k=packColor(col),q=[];
 for(const [e,f] of [[-1,0],[1,0],[1,1],[-1,1]])q.push([p[0]+way[0]*long*f+x*e,p[1]+way[1]*long*f+y*e,p[2]+way[2]*long*f+z*e,Math.floor((U+(e>0?.492:.008))*4095)*4096+Math.floor((V+(f?.008:.492))*4095)]);
 for(const i of [0,1,2,2,3,0]){const v=q[i];batch.push(v[0],v[1],v[2],k,v[3],looseLeaf,out[0],out[1],out[2])}
}
const leafRandom=seed=>{let k=0;return ()=>{const v=Math.sin(seed*17.31+ ++k*12.9898)*43758.5453;return v-Math.floor(v)}};
const unit3=v=>{const l=Math.hypot(...v)||1;return v.map(k=>k/l)};
// The leaves of a bush brighten a little: the sheet they are cut from is darker than paint.
const leafTone=(c,k)=>[(c[0]*.86+c[1]*.1)*k,c[1]*k*1.16,c[2]*k*.9];
// A bush of radius r and height h around u,d. P turns plan coordinates into the campus.
function leafyBush(P,u,d,y,r,h,seed,col){
 const rand=leafRandom(seed),o=P(u,d,y),ex=unit3(P(u+1,d,y).map((v,i)=>v-o[i])),ey=unit3(P(u,d+1,y).map((v,i)=>v-o[i]));
 const at=(a,b,k)=>{const w=r*k*Math.cos(b),q=[a,b];return [0,1,2].map(i=>o[i]+(ex[i]*Math.cos(q[0])+ey[i]*Math.sin(q[0]))*w+(i===1?h*k*Math.sin(b)*.96+.02:0))};
 // Lumps, so that no two bushes have the same outline.
 const f=rand()*6.28,lump=(a,b)=>1+.11*Math.sin(2*a+f)+.08*Math.sin(3*a-f*2+b*4);
 // Dark wood and shade inside.
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){
  const q=(i,j)=>{const a=2*PI*i/7,b=[-.05,.5,1.02,PI/2][j];return at(a,b,.7*lump(a,b))};
  quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),13,shade(col,.3+.07*j))
 }
 const size=clamp(.3+.16*r,.26,.52),n=Math.round(clamp((2*r*h+1.2*r*r)*PI/(size*size*.36),24,150));
 for(let i=0;i<n;i++){
  // Spread evenly from the top to just under the widest part.
  const t=(i+.5)/n,b=Math.asin(clamp(1-t*1.06,-.06,1)),a=i*2.39996+.5*rand(),k=lump(a,b)*(.8+.1*rand()),p=at(a,b,k);
  const c=Math.cos(b)/r,s=Math.sin(b)/h,out=unit3([0,1,2].map(g=>(ex[g]*Math.cos(a)+ey[g]*Math.sin(a))*c+(g===1?s:0)));
  const turn=rand()*6.28,side=unit3([out[1]*Math.sin(turn)-out[2]*Math.cos(turn)*.6,Math.cos(turn)*.7+.35,out[2]*Math.sin(turn)+out[0]*Math.cos(turn)*.6]),rise=.12+.42*rand()*(i%4?1:1.7);
  const way=unit3([0,1,2].map(g=>side[g]+out[g]*rise));
  const long=size*(.85+.35*rand());for(let g=0;g<3;g++)p[g]-=way[g]*long*.42;
  leafTwig(p,way,out,(rand()-.5)*.8,long,size*.46,leafTone(col,(.66+.52*(1-t))*(.84+.32*rand())),[0,1,3][i%3])
 }
}
// Leaves over a flat piece a,b,c,d that faces out. way is where the twigs point.
function leafyPatch(a,b,c,d,out,col,o={}){
 const rand=leafRandom(o.seed??a[0]*3.1+a[2]*7.7+a[1]),size=o.size||.34,L=(Math.hypot(...a.map((v,i)=>v-b[i]))+Math.hypot(...d.map((v,i)=>v-c[i])))/2,W=(Math.hypot(...a.map((v,i)=>v-d[i]))+Math.hypot(...b.map((v,i)=>v-c[i])))/2;
 const m=Math.max(1,Math.round(L/(size*(o.gap||.6)))),n=Math.max(1,Math.round(W/(size*(o.gap||.6))));
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  const s=(i+.2+.6*rand())/m,t=(j+.2+.6*rand())/n;if(o.skip?.(s,t,rand()))continue;
  const p=[0,1,2].map(g=>blend(blend(a[g],b[g],s),blend(d[g],c[g],s),t)),turn=rand()*6.28,w=o.way||[0,0,0],e=unit3([out[1]+out[2],-out[0]+out[2]*.3,-out[0]-out[1]*.3+.01]),f=[out[1]*e[2]-out[2]*e[1],out[2]*e[0]-out[0]*e[2],out[0]*e[1]-out[1]*e[0]],rise=(o.rise??.35)*(.5+rand());
  leafTwig(p,unit3([0,1,2].map(g=>e[g]*Math.cos(turn)+f[g]*Math.sin(turn)+w[g]+out[g]*rise)),out,(rand()-.5)*.8,size*(.85+.35*rand()),size*.44,leafTone(col,.72+.5*rand()),o.cells?o.cells[(i+j)%o.cells.length]:[0,1,3][(i*2+j)%3])
 }
}

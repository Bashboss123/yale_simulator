// Stonework for the colleges: stepped buttresses, battlements, cross gables with
// coping and kneelers, roof dormers and grouped chimneys. The forms follow photographs
// of Branford, Saybrook, Trumbull, Berkeley and the two Prospect Street colleges.
// f is a landmarkFace: x along the wall, h up from the pad, z out from the wall.
// M is the plain masonry of the wall, as [tile, tint]. Tile 14.85 is the stone of tile 15
// with the rough-cut faces that the shader gives the windowed college walls.
function collegeStone(mat,o){const c=o.fabric.tint||white;return mat===36?[40,c]:mat===26?[16,c]:[14.85,shade(c,.8)]}
function collegeButtress(f,x,h,M,trim,{w=.74,d=.7,top=h-.25}={}){
 const [id,col]=M,stage=[[-.5,top*.34,w,d],[top*.34,top*.72,w*.88,d*.62],[top*.72,top,w*.76,d*.34]];
 for(const [i,[a,b,p,q]] of stage.entries()){
  const l=x-p/2,r=x+p/2,v=(b-a)/4;
  f.face(x,a,p,b-a,q,id,col,p/4,v);
  for(const s of [l,r])quad(f.pt(s,a,0),f.pt(s,a,q),f.pt(s,b,q),f.pt(s,b,0),id,shade(col,s===l?.62:.82),q/4,v);
  // Sloping weathering above each stage, with a small lip.
  const n=stage[i+1],z=n?n[3]:.02,k=b+(q-z)*1.25,e=.05;
  quad(f.pt(l-e,b,q+e),f.pt(r+e,b,q+e),f.pt(r+e,k,z),f.pt(l-e,k,z),13,shade(trim,1.04));
  quad(f.pt(l-e,b-.12,q+e),f.pt(r+e,b-.12,q+e),f.pt(r+e,b,q+e),f.pt(l-e,b,q+e),13,shade(trim,.86));
  for(const s of [l-e,r+e])quad(f.pt(s,b-.12,0),f.pt(s,b-.12,q+e),f.pt(s,b,q+e),f.pt(s,k,z),13,shade(trim,.7))
 }
}
// A solid parapet with raised merlons. skip(x) leaves room for gables.
function collegeBattlement(f,L,h,M,trim,skip){
 const [id,col]=M,n=Math.max(3,Math.round(L/1.9)),step=L/n,part=(l,r,a,b)=>{
  const w=r-l;f.face((l+r)/2,a,w,b-a,.16,id,col,w/4,(b-a)/4);
  quad(f.pt(l,a,-.26),f.pt(r,a,-.26),f.pt(r,b,-.26),f.pt(l,b,-.26),id,shade(col,.72),w/4,(b-a)/4);
  quad(f.pt(l-.05,b+.1,.24),f.pt(r+.05,b+.1,.24),f.pt(r+.05,b+.1,-.34),f.pt(l-.05,b+.1,-.34),13,shade(trim,1.08));
  f.face((l+r)/2,b-.03,w+.1,.13,.24,13,trim)
 };
 for(let i=0;i<n;i++){
  const a=i*step,m=a+step*.56;if(skip(a+step/2))continue;
  part(a,m,h,h+.95);part(m,a+step,h,h+.42);
  for(const s of [a,m])quad(f.pt(s,h+.4,.16),f.pt(s,h+.4,-.26),f.pt(s,h+.95,-.26),f.pt(s,h+.95,.16),id,shade(col,.7),.1,.14)
 }
}
// A leaded window of several lights in a pale splayed frame.
function collegeLight(f,x,h,w,v,z,trim,lights=2){
 const e=.2;
 for(const s of [-1,1]){
  f.face(x+s*(w+e)/2,h-.04,e,v+.04+e,z+.03,13,trim);
  const a=x+s*w/2;quad(f.pt(a,h,z+.03),f.pt(a,h,z-.16),f.pt(a,h+v,z-.16),f.pt(a,h+v,z+.03),13,shade(trim,s<0?.6:.78))
 }
 f.face(x,h+v,w+.02,e,z+.03,13,trim);
 quad(f.pt(x-w/2,h+v,z+.03),f.pt(x+w/2,h+v,z+.03),f.pt(x+w/2,h+v,z-.16),f.pt(x-w/2,h+v,z-.16),13,shade(trim,.42));
 f.block(x,h-.16,w+2*e+.12,.14,z-.16,.3,trim);
 const g=w/lights;
 for(let i=0;i<lights;i++){
  const l=x-w/2+i*g,U=hallPanes++%29,V=hallPanes*7%13,c=[[l,h,U,V+1],[l+g,h,U+1,V+1],[l+g,h+v,U+1,V],[l,h+v,U,V]];
  for(const j of [0,1,2,0,2,3])vertex(f.pt(c[j][0],c[j][1],z-.15),c[j][2],c[j][3],44,[4,3,Math.max(3,Math.round(v/.3))]);
  if(i)f.face(l,h,.11,v,z-.07,13,trim)
 }
}
// A gable that rises from the wall, with a slate roof running back into the main one.
// g is its height and back the depth at which its ridge meets the main slope.
function collegeGable(f,x,h,g,back,M,slate,slateId,trim){
 const [id,col]=M,w=g*1.72,l=x-w/2,r=x+w/2,z=.1,p=h+g,c=shade(col,f.light);
 const tri=(a,b,t,k,v,q,u0)=>{vertex(a,u0,1,id,k);vertex(b,u0+q,1,id,k);vertex(t,u0+q/2,1-v,id,k)};
 tri(f.pt(l,h,z),f.pt(r,h,z),f.pt(x,p,z),c,g/4,w/4,0);
 for(const s of [-1,1]){
  const e=x+s*w/2,o=.12;
  quad(f.pt(e,h+.02,z-.1),f.pt(x,p-.05,z-.1),f.pt(x,p-.05,-back),f.pt(e,h+.02,-.1),slateId,shade(slate,s<0?.92:1.08),back/5,1.1);
  // Coping stands clear of the roof and returns onto a kneeler at the eaves.
  const A=[e+s*o,h-.05],B=[x,p+.24];
  quad(f.pt(A[0],A[1],z+.09),f.pt(B[0],B[1]-.34,z+.09),f.pt(B[0],B[1],z+.09),f.pt(A[0],A[1]+.34,z+.09),13,shade(trim,f.light));
  quad(f.pt(A[0],A[1]+.34,z+.09),f.pt(B[0],B[1],z+.09),f.pt(B[0],B[1],z-.3),f.pt(A[0],A[1]+.34,z-.3),13,shade(trim,1.08));
  quad(f.pt(A[0],A[1],z),f.pt(B[0],B[1]-.34,z),f.pt(B[0],B[1]-.34,z+.09),f.pt(A[0],A[1],z+.09),13,shade(trim,.5));
  f.block(e+s*.1,h-.5,.5,.72,-.2,.52,trim);f.block(e+s*.06,h-.78,.34,.28,-.1,.3,shade(trim,.9))
 }
 f.block(x,p+.18,.3,.3,-.2,.42,trim);f.finial(x,p+.45,.02,.24,.85);
 if(g>2.6)collegeLight(f,x,h+g*.13,Math.min(2.1,w*.32),g*.42,z+.17,trim,3)
}
// A small gabled dormer standing on the slope. rise is the pitch of the main roof.
function collegeDormer(f,x,h,rise,slate,slateId,trim,wide=1.5){
 const z=-1.05,H=h+1.05*rise,v=1.45,top=H+v,r=.95,back=Math.min(4,(v+r)/rise+1.05),W=wide/2,o=.16;
 const c=shade(trim,f.light*.96);
 for(const s of [-1,1]){
  f.face(x+s*(W-.13),H-.2,.26,v+.2,z,13,trim);
  quad(f.pt(x+s*W,H-.2,z),f.pt(x+s*W,H+v*.1,-(v*.1/rise+1.05)),f.pt(x+s*W,top,-(v/rise+1.05)),f.pt(x+s*W,top,z),slateId,shade(slate,.8),.4,.4);
  const e=x+s*(W+o),y=top-o*r/W;
  quad(f.pt(e,y,z+.18),f.pt(x,top+r,z+.18),f.pt(x,top+r,-back),f.pt(e,y,-(v/rise+1.2)),slateId,shade(slate,s<0?.95:1.12),.5,.35);
  quad(f.pt(e,y-.15,z+.19),f.pt(x,top+r-.17,z+.19),f.pt(x,top+r+.02,z+.19),f.pt(e,y+.02,z+.19),13,c)
 }
 for(const q of [f.pt(x-W,top,z),f.pt(x+W,top,z),f.pt(x,top+r,z)])vertex(q,.5,.5,13,c);
 f.face(x,H-.2,wide-.5,.3,z,13,trim);collegeLight(f,x,H+.12,wide-.62,v-.3,z-.02,trim,2)
}
// Flues share one stone base. Each has its own shaft, molded cap and clay pot.
function collegeChimney(p,base,top,a,flues,M,trim,round){
 const [id,col]=M,c=Math.cos(a),s=Math.sin(a),at=(u,v,h)=>[p[0]+u*c-v*s,h,p[2]+u*s+v*c],w=flues*.86;
 const prism=(u,r,h0,h1,r1,n,turn,mat,k,scale=1)=>{for(let j=0;j<n;j++){
  const t=(j+turn)*2*PI/n,q=(j+1+turn)*2*PI/n,g=.74+.3*Math.max(0,Math.sin((t+q)/2+.6));
  quad(at(u+r*Math.cos(t),r*Math.sin(t),h0),at(u+r*Math.cos(q),r*Math.sin(q),h0),at(u+r1*Math.cos(q),r1*Math.sin(q),h1),at(u+r1*Math.cos(t),r1*Math.sin(t),h1),mat,shade(k,g),scale*.2,scale*(h1-h0)/4)}};
 const mid=base+(top-base)*.52;
 cube(p[0],base,p[2],w+.3,1.04,mid-base,id,col,a);cube(p[0],mid,p[2],w+.46,1.2,.16,13,trim,a);
 for(let i=0;i<flues;i++){
  const u=(i-(flues-1)/2)*.86,n=round?8:4,t=.5;
  prism(u,round?.37:.48,mid+.16,top,round?.37:.48,n,t,id,col);
  prism(u,.4,top-.14,top+.1,.56,n,t,13,trim);prism(u,.56,top+.1,top+.24,.52,n,t,13,shade(trim,1.06));prism(u,.52,top+.24,top+.3,.2,n,t,13,shade(trim,.7));
  prism(u,.17,top+.26,top+.72,.14,6,0,13,[.62,.36,.24])
 }
}

// Sheffield-Sterling-Strathcona Hall. Grouped stone lights and tracery
// informed by the exterior restoration gallery at SUPERSTRUCTURES.
function strathcona(o){
 if(o.name!=='Sheffield-Sterling-Strathcona Hall'||o.p.length!==19)return false;
 const {pad:y,base}=buildingPad(o.p),fs=scienceEdges(o.p,y);
 const pale=[.884,.842,.737],slate=[.14,.175,.19],bronze=[.24,.205,.154],glass=[.157,.235,.296];
 group(...center(o.p));
 const eaves=18.45;
 roof([o.p],y+eaves,13,slate);
 for(const [i,f] of fs.entries()){
  const {len:L,block,face,lancet,band,pt,finial}=f,m=L/2;
  const tower=i>=11&&i<=15,high=tower?24.1:eaves;
  const front=i===7||i===16||i===18||i===0;
  const entry=i===13||i===7||i===0;
  face(m,base-y-1,L,high+1+y-base,0,15,[1.17,1.18,1.15],L/4,high/4);
  band(.45,.24,.21,pale);band(high-.49,.27,.27,pale);band(high-.21,.21,.35,pale);
  if(tower){
   for(const x of [.19,L-.19]){
    block(x,-.45,.31,high+.72,0,.26,pale);
    finial(x,high,.16,.38,.95)
   }
   if(L>2.2){
    for(let k=0;k<2;k++)lancet(m+(k-.5)*.85,19.1,.61,3.5,.11,18,.095);
    if(i===13){
     lancet(m,.34,2.52,4.54,.09,19,.28);lancet(m,6.4,2.2,9.86,.06,18,.18);
     block(m,6.4,.13,8.9,.14,.17,pale);
     for(const side of [-1,1]){
      block(m+side*1.62,.25,.26,5.2,0,.42,pale);
      block(m+side*1.62,2.73,.31,.67,.44,.28,bronze);
      face(m+side*1.62,2.82,.21,.44,.74,13,[1.33,1.11,.67])
     }
    }else lancet(m,3.6,L*.48,10,.05,18,.13)
   }
   continue
  }
  if(L<3.65)continue;
  const n=Math.max(1,Math.round(L/4.86)),bay=L/n;
  for(let k=0;k<n;k++){
   const x=bay*(k+.5),gabled=front&&k===Math.floor(n/2),portal=entry&&k===(i===7?0:Math.floor(n/2));
   const z=gabled?.45:.065;
   if(gabled){
    block(x,-.37,bay,high+.45,.01,z,pale,15);
    slateRoof(f,x,z+.13,bay+.13,5.2,high,3.75,slate);
    finial(x,high+3.56,z,.41,.87)
   }
   if(portal){
    lancet(x,.13,Math.min(2.58,bay*.63),4.2,z+.05,19,.21);
    block(x,.16,.096,3.14,z+.14,.13,bronze)
   }
   for(let row=portal?1:0;row<4;row++){
    const h=1.02+row*4.24,w=bay*.73,H=row===3?3.18:3.04,lights=gabled?5:4;
    if((i===6||i===18)&&row===1){
     lancet(x,h,w*.82,7.28,z+.04,18,.15);
     block(x,h,.13,6.42,z+.12,.11,pale);continue
    }
    if((i===6||i===18)&&row===2)continue;
    face(x,h,w,H,z+.036,13,shade(glass,.83+.07*((row+k)%4)));
    for(let j=0;j<=lights;j++){
     const X=x+w*(j/lights-.5);
     block(X,h,j===0||j===lights?.17:.104,H,z+.04,.18,pale);
     if(j<lights)face(X+w/lights*.5,h+.03,w/lights-.14,H*.68,z+.05,13,shade(glass,.78+.12*((j+k+row)%4)))
    }
    block(x,h+H*.7,w,.112,z+.04,.16,pale);
    block(x,h-.15,w+.37,.15,z,.3,pale);
    block(x,h+H,w+.32,.12,z,.23,pale)
   }
   if(gabled)for(const j of [-1,0,1]){
    block(x+j*bay*.25,13.39,.37,.43,z,.17,sand);
    finial(x+j*bay*.25,13.76,z+.11,.34,.24)
   }
   block(x-bay/2+.1,-.21,.34,high-.23,0,z+.29,pale);
   for(let j=1;j<=3;j++)block(x-bay/2+.1,4.24*j,.48,.19,z,.38,pale)
  }
 }
 // Slate ridges and dormers on the three wings, with the entrance turret above.
 for(const [i,w,d] of [[6,15.8,28.5],[18,22.9,16.1]]){
  const f=fs[i];slateRoof(f,f.len/2,.02,w,d,eaves,3.95,slate)
 }
 for(const i of [7,0,16]){
  const f=fs[i];
  for(let x=2.6;x<f.len-1.8;x+=5.4){
   if(Math.abs(x-f.len/2)<3)continue;
   f.block(x,eaves,1.41,1.37,-4.8,3.14,pale);
   f.face(x,eaves+.15,1.1,1.12,-1.64,18);
   slateRoof(f,x,-1.49,1.7,3.23,eaves+1.37,.52,slate)
  }
 }
 roof([o.p.slice(10,17)],y+24.1,13,slate);
 // Four levels in the wings, seven more above their joint.
 const crown=[[344.6,-272.1],[348.6,-286.9],[361.8,-284.3],[367.9,-275.5],[359,-260.9],[350.8,-265.9]].map(q=>campusXY(...q));
 const copper=[.237,.39,.372],H=43.65;
 roof([crown],y+H,13,copper);
 for(const f of scienceEdges(crown,y)){
  const {len:L,block,face,lancet,band,finial}=f,n=Math.max(1,Math.round(L/3.75)),w=L/n;
  face(L/2,18.3,L,H-18.3,0,15,[1.19,1.18,1.15],L/4,6);
  for(const h of [22.4,35.84,42.71,H-.18])band(h,.19,.38,pale);
  band(H,.12,.41,copper);
  for(let i=0;i<=n;i++){
   const x=i*w,corner=i===0||i===n;
   block(x,18.4,corner?.64:.28,25.46,0,corner?.46:.22,pale);
   if(i===n)continue;
   finial(x,43.82,.16,corner?.67:.33,corner?1.64:.51);
   for(let k=0;k<7;k++){
    const h=18.98+3.35*k,X=x+w/2,W=w*.68;
    if(k===5){
     for(const sign of [-1,1])lancet(X+sign*W*.25,h,W*.42,6.31,.08,18,.125);
     block(X,h+2.95,W,.18,.1,.2,pale);break
    }
    face(X,h,W,2.56,.05,18,shade(white,.74+.08*((k+i)%4)));
    for(let j=0;j<4;j++)block(X+W*(j/3-.5),h,.11,2.56,.06,.15,pale);
    block(X,h+1.82,W,.094,.07,.12,pale);
    block(X,h-.13,W+.23,.14,0,.3,pale)
   }
   for(const s of [-1,0,1])block(x+w*(.5+s*.22),43,.24,.36,.02,.05,slate)
  }
 }
 return true
}

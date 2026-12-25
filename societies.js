// Source footprints and heights are the named Yale map features. Entry edges
// refer to their original vertex order. Ornament is modeled at estimated scale.
// Visual references: Yale New Haven Building Archive (Bones, Wolf's Head,
// Berzelius, Book & Snake), SAH Archipedia (Scroll & Key), and the Albers mural.
const societyFronts=[
 ['Skull and Bones Tomb',3,-46,105,'Bones'],
 ['Scroll and Key Tomb',1,275,-165,'Keys'],
 ['Book and Snake Tomb',2,211,-313,'Book'],
 ["Wolf's Head Tomb",0,-159,-20,'Wolfs Head'],
 ['Berzelius Tomb',4,606,-364,'Berzelius'],
 ['Elihu Society',4,239,9,'Elihu Club'],
 ['Manuscript Tomb',0,-239,-233,'Manuscript Society']
];
function addSocietyNames(places){
 for(const [name,,x,z,nick] of societyFronts){
  const place=places.find(p=>p.name===name);
  if(place){
   place.aliases.push('secret societies','secret society',nick,name.replace(' and ',' & '));
   place.approach=campusXY(x,z)
  }
 }
}
function societyBuilding(o){
 const id=societyFronts.findIndex(a=>a[0]===o.name);
 if(id<0)return false;
 const {p,h}=o,{base,pad}=buildingPad(p),rings=[p,...o.holes];
 const dark=[.084,.084,.078],bronze=[.5,.34,.145],slate=[.24,.27,.3];
 const stone=[[.473,.326,.253],sand,[.864,.849,.789],ash,chalk,white,chalk][id];
 const tint=stone.map((v,i)=>v/[.675,.64,.577][i]);
 group(...center(p));
 for(const ring of rings){
  const reverse=(ring.reduce((n,a,i)=>{const b=ring[(i+1)%ring.length];return n+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===p);
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length];
   if(reverse)[a,b]=[b,a];
   const f=landmarkFace(a,b,pad),{pt,face,block,band,len:L}=f,x=L/2;
   const front=ring===p&&i===societyFronts[id][1];
   function arc(cx,y,r,w,z,c,sweep=Math.PI){
    const at=(j,k)=>pt(cx+Math.cos(j*sweep/24)*k,y+Math.sin(j*sweep/24)*k,z);
    for(let j=0;j<24;j++)quad(at(j,r),at(j+1,r),at(j+1,r+w),at(j,r+w),13,c)
   }
   function door(w,y,v,z=0){
    block(x,y,w+.74,v+.34,z,.17,shade(stone,1.22));
    face(x,y,w+.24,v+.11,z+.18,13,dark);
    face(x,y,w,v,z+.2,19,id===3?white:[.42,.51,.55]);
    for(const s of [-1,1])block(x+s*.14,y+1,.055,.39,z+.21,.08,bronze);
    block(x,y+v+.34,w+1,.2,z,.37,stone)
   }
   function column(u,y,v,r,z,c){
    for(let j=0;j<16;j++){
     const q=(n,t)=>pt(u+r*(1-t*.14)*Math.cos(n*Math.PI/8),y+v*t,z+r*(1-t*.14)*Math.sin(n*Math.PI/8));
     quad(q(j,0),q(j+1,0),q(j+1,1),q(j,1),13,shade(c,.8+.17*Math.cos(j*.393)+.095*(j%2)))
    }
    for(const k of [y,y+v-.21])block(u,k,2.55*r,.23,z-r*1.28,2.56*r,chalk)
   }
   const scale=id===6?2.7:6.4;
   if(id===0&&front){buildTomb(f,pad);band(h-.31,.32,.34,stone)}else{
   face(x,base-pad,L,h+pad-base,0,15,tint,L/scale,(h+pad-base)/scale);
   band(.08,.44,.15,shade(stone,.78));band(h-.31,.32,.34,stone);}
   if(id===0){
    // Twin blind sandstone wings, recessed bronze entrance and projecting cornices.
    if(!front)band(.54,.18,.23,stone);band(h-1.15,.83,.14,shade(stone,.83));
    band(h-.52,.17,.47,stone);
    if(!front)continue;

    for(const s of [-1,1]){
     const u=x+5.99*s;
     block(u,.14,8.75,h-.17,.04,.48,tint,15);
     for(const j of [-1,1])block(u+3.88*j,.18,.91,h-.48,.51,.24,stone);
     block(u,h-1.43,9.04,1,.48,.37,stone);
     block(u,h-.48,9.3,.37,.45,.61,shade(stone,1.1));
     block(u,.28,9.13,.53,.45,.45,stone);
     block(x+s*1.23,.38,.4,3.69,.21,.32,stone)
    }

    block(x,4.11,3.28,.3,.025,.73,shade(stone,1.13));

   }else if(id===1){
    for(let j=1;j<12;j++)band(j,.097,.052,ash);
    band(h-1.05,.37,.28,chalk);
    if(front){
     door(2.13,.29,3.4,.06);
     for(let j=-1;j<=1;j++){
      const u=x+2.74*j;
      arc(u,6,0,1.37,.13,ash);arc(u,6,1.36,.33,.16,chalk);
      arc(u,6,1.44,.085,.17,bronze)
     }
     for(let j=-1.5;j<=1.5;j++)column(x+2.74*j,.22,5.82,Math.abs(j)>1?.28:.206,.41,Math.abs(j)>1?ash:[.56,.29,.21]);
     for(let j=0;j<6;j++){
      const u=L*(j+.5)/6;
      for(let k=0;k<8;k++){
       const v=n=>pt(u+.36*Math.cos(n*Math.PI/4),h-.5+.36*Math.sin(n*Math.PI/4),.36);
       quad(v(k),v(k+1),pt(u,h-.5,.36),pt(u,h-.5,.36),13,ash)
      }
     }
    }else for(let u=1.7;u<L-1;u+=3.53){
     face(u,3,1.2,4,.08,13,ash);arc(u,7,0,.6,.09,ash);
     for(let j=0;j<3;j++)face(u,3.5+j, .34,.73,.12,13,dark)
    }
    for(const u of [.5,L-.5]){block(u,h-.4,.81,1,-.44,.87,chalk);f.finial(u,h+.6,0,.89,.84)}
   }else if(id===2){
    band(h-2.83,1.42,.17,stone);band(h-1.46,.29,.48,chalk);
    if(front){
     face(x,.64,L-.4,h-3.5,.06,13,shade(stone,.42));door(2.69,.78,4,.07);
     for(let j=0;j<5;j++)block(x,.156*j,L,.156,.03,2.03-j*.22,stone);
     for(let j=-1.5;j<=1.5;j++)column(x+j*3.47,.78,h-3.61,.63,.91,stone);
     block(x,h-2.84,L+.51,1.38,0,1.85,stone);
     block(x,h-1.46,L+.89,.32,0,2.06,chalk);
     const tip=pt(x,h+1.15,1.82);
     quad(pt(-.23,h-1.15,1.82),pt(L+.23,h-1.15,1.82),tip,tip,13,shade(stone,.86))
    }
   }else if(id===3){
    if(front)door(2,.09,3.1);
    if(L<6)continue;
    const w=Math.min(7.1,L-.4),tip=pt(x,h+3.81),ridge=pt(x,h+3.81,-4.1);
    quad(pt(x-w/2,h),pt(x+w/2,h),tip,tip,15,tint,1,1);
    for(const s of [-1,1]){
     const u=x+s*w/2;
     quad(pt(u,h),tip,ridge,pt(u,h,-4.1),13,slate)
    }
    f.lancet(x,6.1,1.45,4,.056,18,.17);
    if(L>12)for(const s of [-1,1])f.pier(x+5*s,.2,h,.57,.54)
   }else if(id===4){
    band(h-1.1,.4,.21,sand);band(.72,.18,.27,sand);
    if(front)door(2.32,.24,3.6);
    else for(let u=1.72;u<L-1;u+=3.64)for(const y of [1.52,5.78]){
     face(u,y,1.25,2.48,.04,13,sand);face(u,y+.17,.98,2.18,.075,21)
    }
   }else if(id===5){
    for(let j=1;j<42;j++)band(j*.19,.019,.066,[.71,.7,.68]);
    if(front)door(1.43,.21,2.64,.08);
    const count=Math.floor(L/2.56);
    for(let j=0;j<count;j++)for(const y of [1.1,4.85]){
     const u=L*(j+.5)/count;if(front&&Math.abs(x-u)<1.38&&y<4)continue;
     face(u,y,1.79,1.91,.08,13,[.12,.19,.16]);face(u,y,1,1.91,.1,21);
     block(u,y-.1,1.25,.105,.06,.19,white)
    }
    if(front)block(x+2.4,h,1.23,2.33,-3,.97,white,17)
   }else if(front)arc(x,2.6,1.81,.09,.025,sand,Math.PI*2)
  }
 }
 roof(rings,pad+h,13,slate);
 return true
}

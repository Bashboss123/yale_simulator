// Hall coordinates are measured from the center of Memorial Hall. d runs
// down the nave of each room, s across it. The two axes bisect the passage.
let halls=[],memorial=null;
function planHalls(){
 halls=[];memorial=null;
 if(!campusActive)return;
 const o=buildings.find(q=>courtModel(q)==='commons');
 if(!o||!buildings.some(q=>courtModel(q)==='woolsey'))return;
 const {a,c,cx,cz}=axisFrame(o.p),x=a[0]+cx*c,z=a[1]+cz*c;
 const C=(cx-cz)*Math.SQRT1_2,S=(cx+cz)*Math.SQRT1_2;
 memorial={x,z,y:memGround(x,z)+.083,cx,cz};
 for(const music of [false,true]){
  const dx=music?-S:-C,dz=music?C:-S;
  const pos=(d,s)=>[x+d*dx+s*dz,z+d*dz-s*dx];
  const local=(i,j)=>[(i-x)*dx+(j-z)*dz,(i-x)*dz-(j-z)*dx];
  const y=memorial.y;
  const floor=d=>y+memTop;
  halls.push({music,name:music?'Woolsey Hall':'Commons',dx,dz,pos,local,floor,
   start:music?18:16,end:music?56:79,mid:music?0:-5.6,w:music?13.6:11.8,blocks:[]})
 }
}
const annexDoors=[39,49,59,69],annexStations=[34,44,54,64];
function annexDoor(d){return annexDoors.some(a=>Math.abs(d-a)<1.22)}
function hallAt(x,z){
 if(!memorial||Math.abs(x-memorial.x)>83||Math.abs(z-memorial.z)>63)return null;
 for(const h of halls){
  const [d,s]=h.local(x,z);
  if(!h.music&&d>=31&&d<=72&&s<=-17.28&&s>=-19.79)return h;
  if(d>=13.3&&d<=h.end+.2&&((d<=h.start+.2&&Math.abs(s)<2.43)||(d>=h.start-.15&&Math.abs(s-h.mid)<h.w+.1)))return h
 }
 return null
}
function hallLevel(h,x,z){
 const [d,s]=h.local(x,z);
 return h.floor(d)+(h.music?woolseyLevel(d,s):0)
}
function hallPass(h,x,z){
 const [d,s]=h.local(x,z);
 if(!h.music&&d>31.25&&d<71.75&&s< -17.04){
  if(s> -17.85)return annexDoor(d);
  return s> -18.99
 }
 if(d<h.start+.18)return Math.abs(s)<2.07;
 if(Math.abs(s-h.mid)>h.w-.32||d>h.end-.35)return false;
 if(h.music&&!woolseyPass(d,s))return false;
 return !h.blocks.some(([a,b,l,w])=>Math.abs(d-a)<l/2+.09&&Math.abs(s-b)<w/2+.09)
}
function hallTour(h){
 if(noTeleport())return;
 mode=0;resetMotion();route=-1;keys={};
 [player.x,player.z]=h.pos(11.2,0);heading=player.a=Math.atan2(h.dx,-h.dz);look=.08;
 closePanel();refresh();toast(h.name+' · F to open · '+(h.music?'V for first person':'Servery on the left past the tables'),4800)
}
function hallSign(label){
 const c=canvas(512).getContext('2d');
 c.fillStyle='#211810';c.fillRect(0,0,512,512);
 c.strokeStyle='#c8a164';c.lineWidth=4;c.strokeRect(6,23,500,466);
 c.fillStyle='#fce1a4';c.textAlign='center';c.textBaseline='middle';
 c.scale(1,6.5);c.font='bold 48px Georgia, serif';c.fillText(label,256,41,457);
 return c.getImageData(0,0,512,512).data
}
function furnishHalls(){
 for(const h of halls){
  const {music,name,dx,dz,pos,floor,start:A,end:B,mid:M,w:W,blocks}=h;
  group(...pos((A+B)/2,M));
  const angle=Math.atan2(dz,dx),Y=floor(17),P=(d,s,y)=>point(pos(d,s),Y+y);
  const marble=[.93,.905,.85],cream=[.965,.89,.73],ivory=[1,.96,.84],gold=[.91,.65,.29],dark=[.19,.095,.056],
   walnut=[.39,.185,.092],oak=[.66,.385,.19],iron=[.108,.104,.095],lamp=[1.93,1.59,.97],
   wine=[.53,.114,.097],teal=[.13,.285,.277],umber=[.31,.165,.095],bronz=[.5,.32,.15];
  const box=(d,s,y,l,w,v,c)=>cube(...P(d,s,y),l,w,v,13,c,angle);
  // Keep strips shorter than a bay to avoid clipping long faces from inside.
  function flat(a,b,l,r,y,c,t=13,u=1,v=1){
   const n=Math.ceil((b-a)/4);
   for(let i=0;i<n;i++){
    const x=a+i*(b-a)/n,z=a+(i+1)*(b-a)/n;
    quad(P(x,l,y),P(z,l,y),P(z,r,y),P(x,r,y),t,c,u/n,v)
   }
  }
  function panel(a,b,s,y,v,c,t=13,u=1,r=1){quad(P(a,s,y),P(b,s,y),P(b,s,y+v),P(a,s,y+v),t,c,u,r)}
  function end(d,l,r,y,v,c,t=13,u=1,k=1){quad(P(d,l,y),P(d,r,y),P(d,r,y+v),P(d,l,y+v),t,c,u,k)}
  function beam(d,s,y,t,z,r,w,c){
   const len=Math.hypot(t-s,z-y),a=(y-z)*w/len/2,b=(t-s)*w/len/2;
   const V=(e,k,f)=>P(d+f*r/2,(e?t:s)+a*k,(e?z:y)+b*k);
   for(const j of [-1,1]){
    quad(V(0,-1,j),V(1,-1,j),V(1,1,j),V(0,1,j),13,c);
    quad(V(0,j,-1),V(1,j,-1),V(1,j,1),V(0,j,1),13,shade(c,j===1?1.15:.64))
   }
  }
  function shaft(d,s,y,v,r,c,n=10){
   const at=(j,k)=>P(d+r*Math.cos(2*PI*j/n),s+r*Math.sin(2*PI*j/n),k);
   for(let j=0;j<n;j++)quad(at(j,y),at(j+1,y),at(j+1,y+v),at(j,y+v),13,shade(c,.85+.28*Math.sin(2*PI*j/n)))
  }
  function ring(d,s,y,r,v,c,n=20){
   const Q=(j,R,H)=>P(d+R*Math.cos(2*PI*j/n),s+R*Math.sin(2*PI*j/n),H);
   for(let j=0;j<n;j++){
    quad(Q(j,r,y),Q(j+1,r,y),Q(j+1,r,y+v),Q(j,r,y+v),13,shade(c,.87+.2*Math.sin(j*2*PI/n)));
    quad(Q(j,r,y),Q(j+1,r,y),Q(j+1,r-.105,y),Q(j,r-.105,y),13,c)
   }
  }
  // Oak doors in the outer wall of Memorial Hall lead through a short vestibule.
  const G=(d,s,v)=>point(pos(d,s),floor(d)+v);
  for(const k of [-1,1]){
   const s=k*2.28;
   // Memorial Hall: white marble tablets with the engraved names of the Yale dead.
   quad(G(13.6,s,-.24),G(A,s,-.24),G(A,s,4.24),G(13.6,s,4.24),13,marble);
   for(const [y,v,c] of [[0,.3,shade(marble,.72)],[.3,.09,shade(marble,1.05)],[.98,.08,shade(marble,1.06)],[3.3,.1,shade(marble,1.06)],[3.72,.16,shade(marble,1.08)]])
    quad(G(13.6,s*.975,y),G(A,s*.975,y),G(A,s*.975,y+v),G(13.6,s*.975,y+v),13,c);
   for(let d=14.1;d<A-1.5;d+=2.1){
    quad(G(d,s*.985,1.14),G(d+1.8,s*.985,1.14),G(d+1.8,s*.985,3.22),G(d,s*.985,3.22),13,shade(marble,1.07));
    for(let c=0;c<3;c++)for(let j=0;j<22;j++){
     // Each engraved line is a name of its own length.
     const l=d+.1+c*.57,w=.36+.12*Math.sin(j*5.3+c*2.1+d*7.7),y=3.1-j*.087;
     quad(G(l,s*.98,y),G(l+w,s*.98,y),G(l+w,s*.98,y+.03),G(l,s*.98,y+.03),13,[.50,.47,.42])
    }
   }
   box(13.75,2.17*k,-.05,.42,.32,3.36,marble);
   box(13.53,2.17*k,-.05,.06,.2,3.2,shade(marble,1.05));
   for(let d=14.9;d<A;d+=4.2)box(d,s*.95,floor(d)-Y+3.42,.3,.16,.22,lamp)
  }
  box(13.75,0,3.24,.51,4.93,.76,marble);box(13.73,0,4,.66,5.2,.2,shade(marble,1.06));
  end(13.485,1.95,-1.95,3.31,.61,white,music?42:41);
  for(const k of [-1,1])box(13.72,k*2.385,-.05,.48,.32,3.4,marble);
  const seams=[13.5,14.75,15.98,A];
  for(let i=1;i<seams.length;i++){
   const a=seams[i-1],b=seams[i];
   quad(G(a,-2.36,0),G(b,-2.36,0),G(b,2.36,0),G(a,2.36,0),13,[.80,.76,.69]);
   quad(G(a,-2.36,4),G(b,-2.36,4),G(b,2.36,4),G(a,2.36,4),13,cream);
   for(const s of [-1.7,1.7])quad(G(a,s,.012),G(b,s,.012),G(b,s+.08,.012),G(a,s+.08,.012),13,[.47,.30,.25])
  }
  const L=M-W;
  if(!music){
   commonsRoom(h,{P,box,flat,panel,end,beam});
   // Grove Street Annex. Preserve the four cross aisles.
   flat(31,72,-20,L,.012,[.80,.77,.70]);
   for(let j=0,a=31;j<5;j++){
    // White tile lines the servery side of the wall, broken by the four aisles.
    const b=j<4?annexDoors[j]-1.6:72;panel(a,b,L-.07,0,3.86,[.93,.90,.83]);panel(a,b,L-.08,0,.2,walnut);for(const y of [1.2,1.5,1.8,2.1])panel(a,b,L-.08,y,.02,[.72,.69,.62]);
    if(j<4)panel(annexDoors[j]-1.6,annexDoors[j]+1.6,L-.07,3.2,.66,[.93,.90,.83]);a=b+3.2
   }
   flat(31,72,-20,L,3.86,[1.15,1.12,1.04]);

   for(let d of [31,72])end(d,-20,L,0,3.9,[.93,.90,.83]);
   panel(31,72,-19.93,0,3.92,[.93,.90,.83]);panel(31,72,-19.92,0,1.05,walnut);
   for(let d=31;d<72;d+=.62)panel(d,d+.02,-19.91,1.05,1.05,[.72,.69,.62]);for(const y of [1.35,1.65,1.95])panel(31,72,-19.905,y,.02,[.72,.69,.62]);
   for(let j=0;j<20;j++){
    const d=32+j*2;
    box(d,-18.65,3.8,.036,2.53,.06,dark);
    box(d,-18.5,3.41,.035,.035,.4,iron);
    shaft(d,-18.5,3.22,.21,.065,lamp);
    flat(d-.05,d+.05,-19.3,L,.021,oak)
   }
   for(const [index,d] of annexStations.entries()){
    box(d,-19.52,0,5.94,.73,.95,oak);
    box(d,-19.52,.95,6.04,.81,.09,ivory);
    for(let j=-12;j<=12;j++)box(d+j*.232,-19.14,.06,.031,.054,.83,bronz);
    for(let j=-2;j<=2;j++){
     box(d+j*.85,-19.51,1.04,.74,.58,.09,smoke);
     box(d+j*.85,-19.51,1.13,.69,.51,.044,[wine,oak,teal][(j+2)%3]);
     box(d+j*.85,-19.21,1.05,.03,.035,.71,bronz)
    }
    box(d,-19.55,1.76,4.9,.59,.067,lamp);
    for(let j of [-1,1])for(let i=0;i<7;i++)shaft(d+j*2.58,-19.5,1.04+i*.04,.24,.033,ivory);
    ring(d,-19.85,2.27,.84,1.55,[.75,.394,.219]);ring(d,-19.85,2.23,.86,.1,iron);
    panel(d+2.92,d+1.03,-19.83,2.19,1.16,white,93+index);
    for(let j=0;j<4;j++){
     box(d-1.98,-19.73,1.87+j*.41,1.98,.39,.054,oak);
     for(let i=0;i<7;i++)shaft(d-2.78+i*.25,-19.67,1.93+j*.41,.093,.25,[cream,oak,wine][(i+j)%3])
    }
   }

  }else woolseyRoom(h,{P,box})
 }
 furnishDining();
}

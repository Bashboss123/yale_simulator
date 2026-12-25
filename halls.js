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
 memorial={x,z,y:ground(x,z)+.083};
 for(const music of [false,true]){
  const dx=music?-S:-C,dz=music?C:-S;
  const pos=(d,s)=>[x+d*dx+s*dz,z+d*dz-s*dx];
  const local=(i,j)=>[(i-x)*dx+(j-z)*dz,(i-x)*dz-(j-z)*dx];
  const y=memorial.y;
  const floor=d=>y+1.18*clamp((d-7.48)/8.5,0,1);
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
  if(d>=7.27&&d<=h.end+.2&&((d<=h.start+.2&&Math.abs(s)<2.43)||(d>=h.start-.15&&Math.abs(s-h.mid)<h.w+.1)))return h
 }
 return null
}
function hallLevel(h,x,z){
 const [d,s]=h.local(x,z);
 if(h.music&&d>44.2){
  if(d>=46.8)return h.floor(d)+1.165;
  if(Math.abs(s)<1.61)return h.floor(d)+Math.ceil((d-44.2)*7/2.6)*1.165/7
 }
 return h.floor(d)
}
function hallPass(h,x,z){
 const [d,s]=h.local(x,z);
 if(!h.music&&d>31.25&&d<71.75&&s< -17.04){
  if(s> -17.85)return annexDoor(d);
  return s> -18.99
 }
 if(h.music&&d>=44.2&&d<47.14&&Math.abs(s)>1.39)return false;
 if(d<h.start+.18)return Math.abs(s)<2.07;
 if(Math.abs(s-h.mid)>h.w-.32||d>h.end-.35)return false;
 return !h.blocks.some(([a,b,l,w])=>Math.abs(d-a)<l/2+.09&&Math.abs(s-b)<w/2+.09)
}
function hallTour(h){
 if(noTeleport())return;
 mode=0;resetMotion();route=-1;keys={};
 [player.x,player.z]=h.pos(4.2,0);heading=player.a=Math.atan2(h.dx,-h.dz);look=.08;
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
  const cream=[.965,.89,.73],ivory=[1,.96,.84],gold=[.91,.65,.29],dark=[.19,.095,.056],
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
  // Two oak thresholds lead to gently graded galleries. The floor ramps
  // clear the scanned outdoor terrain, then remain level under the furniture.
  const G=(d,s,v)=>point(pos(d,s),floor(d)+v);
  for(const k of [-1,1]){
   const s=k*2.28;
   quad(G(7.39,s,-.24),G(A,s,-.24),G(A,s,4.24),G(7.39,s,4.24),15,cream,2,1);
   for(const [y,v,c] of [[0,.94,walnut],[.94,.1,gold],[3.68,.13,cream]])
    quad(G(7.39,s*.975,y),G(A,s*.975,y),G(A,s*.975,y+v),G(7.39,s*.975,y+v),13,c);
   box(7.51,2.17*k,-1.23,.42,.32,4.34,walnut);
   box(7.31,2.17*k,-1.13,.08,.12,3.75,gold);
   for(let d=9;d<A;d+=2.65)box(d,s*.947,floor(d)-Y+1.9,.34,.16,.62,lamp)
  }
  box(7.51,0,2.02,.51,4.93,.76,walnut);box(7.49,0,2.78,.61,5.12,.18,gold);
  end(7.245,1.95,-1.95,2.09,.61,white,music?42:41);
  for(const k of [-1,1])box(7.5,k*2.385,-1.28,.48,.32,4.11,walnut);
  const seams=[7.34,8,9,10,11,12,13,14,15,15.98,A];
  for(let i=1;i<seams.length;i++){
   const a=seams[i-1],b=seams[i];
   quad(G(a,-2.36,0),G(b,-2.36,0),G(b,2.36,0),G(a,2.36,0),15,ivory,(b-a)/4,1);
   quad(G(a,-2.36,4),G(b,-2.36,4),G(b,2.36,4),G(a,2.36,4),13,cream);
   for(const s of [-1.7,1.7])quad(G(a,s,.012),G(b,s,.012),G(b,s+.08,.012),G(a,s+.08,.012),13,bronz)
  }
  const L=M-W,R=M+W,H=music?20.66:17.58;
  end(A,L,-2.24,-.15,H+.2,cream,15,3,4);end(A,2.24,R,-.15,H+.2,cream,15,3,4);
  end(A,-2.25,2.25,4,H-4,cream,15,1,4);end(B,L,R,-.1,H+.1,cream,15,6,4);
  for(const s of [-2.33,2.33])box(A+.1,s,0,.42,.29,4.34,walnut);
  box(A+.1,0,4,.46,5.01,.39,walnut);
  // Offset oak strips with darker joints, border courses and panelled dado.
  for(let i=0;i<112;i++){
   const w=2*W/112,s=L+w*i;
   flat(A,B,s,s+w,.002,shade(music?[.63,.396,.228]:[.68,.454,.265],.91+.085*Math.sin(37*i)));
   flat(A,B,s,s+.009,.007,umber)
  }
  for(const k of [-1,1]){
   const s=M+k*W;
   const cuts=music||k===1?[]:annexDoors;
   let prev=A;
   for(const gap of [...cuts,B+1.46]){
    const stop=gap-1.46;
    panel(prev,stop,s,-.15,H+.2,music?ivory:[1.05,.92,.8],music?15:16,(stop-prev)/3.2,H/3);
    panel(prev,stop,s-.06*k,0,1.62,walnut);
    for(let d=prev+.8;d<stop-.68;d+=1.58)panel(d-.68,d+.68,s-.078*k,.2,1.21,umber);
    for(const y of [.09,1.5])box((prev+stop)/2,s-.1*k,y,stop-prev,.22,.115,oak);
    if(gap<B){
     panel(stop,gap+1.46,s,3.18,H-3.13,[1.05,.92,.8],16,.91,H/3);
     for(let j of [-1,1])box(gap+1.49*j,s,0,.19,.49,3.3,walnut);
     box(gap,s,3.18,3.25,.48,.25,oak)
    }
    prev=gap+1.46
   }
   for(const off of [.6,.77])flat(A,B,s-k*off,s-k*(off+.075),.013,walnut)
  }
  function windowBay(d,s,k,y,r,v){
   const p=(x,h)=>P(d+x,s-.16*k,h);
   panel(d-r,d+r,s-.16*k,y,v,[1.95,1.88,1.62],21,1,2);
   const arc=(i,w)=>p(w*Math.cos(PI*i/16),y+v+w*Math.sin(PI*i/16));
   for(let i=0;i<16;i++){
    quad(arc(i,r),arc(i+1,r),p(0,y+v),p(0,y+v),13,i%2?[.68,.78,.78]:[.87,.86,.73]);
    quad(arc(i,r),arc(i+1,r),arc(i+1,r+.23),arc(i,r+.23),13,i%2?cream:ivory)
   }
   for(const j of [-1,1]){
    box(d+j*(r+.1),s-.2*k,y,.23,.23,v,cream);
    box(d+j*r*.35,s-.2*k,y,.075,.15,v,bronz)
   }
   for(const t of [0,.5,1])box(d,s-.2*k,y+v*t,r*2+.52,.32,.14,t===.5?bronz:cream)
  }
  if(!music){
   // Eight chandeliers in paired ranks under painted king-post trusses.
   const span=(B-A)/10;
   for(let j=0;j<=10;j++){
    const d=A+j*span;
    box(d,M,11.94,.45,2*W,.46,walnut);box(d,M,11.91,.48,2*W,.068,gold);
    box(d,M,12,.45,.45,5.41,walnut);
    for(const k of [-1,1]){
     const s=M+k*W;
     if(j<10)windowBay(d+span/2,s,k,4.1,1.67,5.26);
     const base=k<0&&annexDoors.some(t=>Math.abs(t-d)<2)?3.44:0;
     box(d,s-k*.32,base,.66,.64,13.18-base,walnut);
     box(d,s-k*.63,base+1.72,.16,.06,9.04-base,gold);
     beam(d,s,12.05,M,17.24,.53,.52,walnut);
     beam(d,s,11.78,M,16.97,.55,.063,gold);
     beam(d,s,7.66,s-k*3.68,12,.42,.42,walnut);
     beam(d,M,12.12,M+k*5.76,14.67,.28,.34,walnut);
     box(d,M+k*5.76,12,.29,.29,2.76,walnut);
     for(let i=0;i<9;i++)box(d,M+k*(i+1)*1.11,12.09,.477,.39,.17,i%2?teal:gold)
    }
   }
   for(const k of [-1,1]){
    const V=(d,t)=>P(d,M+k*W*t,17.59-t*5.17);
    for(let i=0;i<16;i++){
     const a=i/16,b=(i+1)/16;
     for(let j=0;j<10;j++){
      const l=A+j*span,r=l+span;
      quad(V(l,a),V(r,a),V(r,b),V(l,b),13,i%2?umber:walnut)
     }
     box((A+B)/2,M+k*W*a,17.43-a*5.17,B-A,.126,.17,i%4?dark:gold)
    }
   }
   for(const d of [25.45,38.05,56.95,69.55])for(const k of [-1,1]){
    const s=M+k*4.9;
    shaft(d,s,6.8,8.52,.074,bronz);
    for(const [r,y,n] of [[1.64,7.04,16],[.97,7.97,10],[.48,6.49,6]]){
     ring(d,s,y,r,.23,bronz);ring(d,s,y+.19,r+.02,.052,gold);
     for(let i=0;i<n;i++){
      const a=2*PI*i/n,x=d+r*Math.cos(a),z=s+r*Math.sin(a);
      box(x,z,y+.22,.135,.135,.41,lamp);
      if(i%4===0)box(x,z,y+.66,.045,.045,1.11,bronz)
     }
     for(const j of [-1,1])beam(d,s+j*r,y,s,y+1.9,.065,.065,gold)
    }
    box(d,s,6.04,.41,.41,.59,lamp)
   }
   // Long refectory tables with individual chairs, runners and place settings.
   for(const d of [24,34,44,54,64,74])for(const off of [-8.4,-4.1,4.1,8.4]){
    const s=M+off;
    blocks.push([d,s,6.9,2.96]);flat(d-3.55,d+3.55,s-1.54,s+1.54,.014,[.425,.255,.145]);
    box(d,s,.77,6.9,1.31,.102,oak);box(d,s,.875,6.91,.27,.016,teal);
    for(const j of [-1,0,1])box(d+j*2.83,s,0,.16,1.07,.77,walnut);
    for(const k of [-1,1])for(let i=-3;i<=3;i++){
     const x=d+i*.94,t=s+k*1.1;
     box(x,t,.441,.53,.55,.086,walnut);
     box(x,t+k*.243,.49,.5,.072,.48,umber);
     box(x,t+k*.243,.94,.54,.078,.072,oak);
     for(const j of [-1,1])box(x+j*.194,t,0,.07,.38,.45,walnut);
     if((i+d)%3===0){box(x,s+k*.43,.879,.35,.26,.019,ivory);box(x+.24,s+k*.355,.88,.10,.10,.15,cream)}
    }
   }
   for(const k of [-1,1]){
    const s=M+k*5.44;
    box(B-.14,s,.1,.26,8.7,6.4,walnut);
    for(let j=-2;j<=2;j++)end(B-.29,s+j*1.53-.69,s+j*1.53+.69,.29,4.1,white,19);
    box(B-.36,s,4.55,.36,8.94,.27,gold);
    end(B-.3,s-3.96,s+3.96,4.91,1.29,teal)
   }
   // Amber lunette, recessed screen and balcony over the far end.
   end(B-.38,M-6,M+6,6.2,2.36,umber);
   const arch=(j,r)=>P(B-.5,M+r*Math.cos(j*PI/40),8.56+r*Math.sin(j*PI/40));
   for(let j=0;j<40;j++){
    quad(arch(j,5.25),arch(j+1,5.25),arch(j,0),arch(j,0),13,shade([1.42,.855,.349],.84+.16*Math.sin(j*PI/40)));
    for(let k=0;k<4;k++)quad(arch(j,5.25+k*.23),arch(j+1,5.25+k*.23),arch(j+1,5.48+k*.23),arch(j,5.48+k*.23),13,[bronz,dark,oak,walnut][k])
   }
   for(let i=-21;i<=21;i++)box(B-.8,M+i*.265,6.15,.16,.09,1.09,walnut);
   for(let y of [6.08,7.21])box(B-.77,M,y,.74,11.78,.16,oak);
   // Grove Street Annex. Preserve the four cross aisles.
   flat(31,72,-20,L,.012,ivory,15,12,1);
   flat(31,72,-20,L,3.86,[1.15,1.12,1.04]);

   for(let d of [31,72])end(d,-20,L,0,3.9,walnut);
   panel(31,72,-19.93,0,3.92,walnut);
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
    panel(d+1.03,d+2.92,-19.83,2.19,1.16,white,93+index);
    for(let j=0;j<4;j++){
     box(d-1.98,-19.73,1.87+j*.41,1.98,.39,.054,oak);
     for(let i=0;i<7;i++)shaft(d-2.78+i*.25,-19.67,1.93+j*.41,.093,.25,[cream,oak,wine][(i+j)%3])
    }
   }

  }else{
   // Two horseshoe gallery fronts, paired classical orders and gilt coffers.
   for(const k of [-1,1]){
    const s=k*W;
    for(let i=0;i<6;i++){
     const d=21+i*6;
     windowBay(d,s,k,10.65,1.92,2.86);
     shaft(d-2.54,s-k*.88,.29,14.75,.47,ivory,16);
     for(const y of [.15,4.78,8.74,14.27]){
      box(d-2.54,s-k*.88,y,1.26,1.26,.41,cream);
      box(d-2.54,s-k*.88,y+.4,1.33,1.33,.105,gold)
     }
    }
    for(const y of [4.49,8.39]){
     const f=k*(y<5?10.42:9.72);
     flat(A,50,s,f,y,cream);box(34,f,y,32,.36,1.19,cream);
     for(const v of [0,.25,1.1])box(34,f,y+v,32,.49,.086,v===1.1?walnut:gold);
     for(let i=0;i<29;i++){
      const d=18.61+i*1.09;
      panel(d-.43,d+.43,f-k*.195,y+.38,.57,shade(gold,.84));
      panel(d-.36,d+.36,f-k*.206,y+.435,.46,ivory);
      box(d,f+.68*k,y+.83,.78,.36,.59,wine)
     }
     box(20,k*5.07,y,4,10.14,.28,cream);
     box(22,k*5.07,y,.33,10.14,1.24,cream);
     for(const v of [.17,.94,1.21])box(22,k*5.07,y+v,.49,10.14,.081,gold);
     for(let i=0;i<12;i++)box(22.19,k*(i+.5)*.83,y+.31,.06,.65,.54,sand)
    }
   }
   for(let i=-5;i<=5;i++){
    const s=i*2.21;
    end(A+.06,s-.94,s+.94,10.21,4.09,white,21);
    box(A+.17,s,14.28,.34,2.13,.18,gold);
    box(A+.17,s,10.05,.34,2.13,.18,gold)
   }
   for(const k of [-1,1])for(const y of [1.84,5.97]){
    for(let j=0;j<5;j++){
     const d=24.1+j*5.6;
     panel(d-1.57,d+1.57,k*(W-.12),y,2.28,walnut);
     panel(d-1.37,d+1.37,k*(W-.15),y+.18,1.91,cream);
     box(d,k*(W-.21),y+.84,.28,.24,.68,lamp)
    }
   }
   const arch=(d,a,r=0)=>P(d,W*Math.sin(a),14.91+5.59*Math.cos(a)-r);
   for(let i=0;i<18;i++)for(let j=0;j<10;j++){
    const a=(i-9)*PI/18,b=a+PI/18,x=A+3.8*j;
    const coffer=(u,v,l,r,y,c)=>quad(arch(u,l,y),arch(u,r,y),arch(v,r,y),arch(v,l,y),13,c);
    coffer(x,x+3.8,a,b,0,umber);
    coffer(x+.12,x+3.68,a+.012,b-.012,.032,gold);
    coffer(x+.23,x+3.57,a+.021,b-.021,.064,i%3===1?teal:walnut);
    coffer(x+1.48,x+2.32,a+.066,b-.066,.09,i%3===1?lamp:gold);
    coffer(x,x+.15,a,b,.16,cream)
   }
   // Stage with an accessible central flight and a concert grand.
   box(51.4,0,-.05,9.2,26.9,1.13,walnut);
   box(51.4,0,1.08,9.2,26.9,.085,oak);
   for(let i=0;i<7;i++){
    box(44.2+(i+.5)*2.6/7,0,0,2.6/7,3.2,(i+1)*1.165/7,oak);
    box(44.2+i*2.6/7,0,(i+1)*1.165/7-.033,.05,3.23,.036,gold)
   }
   for(const k of [-1,1]){
    for(let j=0;j<3;j++)box(52+j*1.22,k*6.1,1.17,1.23,11.9,.28+j*.29,walnut);
    for(let i=0;i<3;i++){
     const s=k*(9.48+i*1.42);
     shaft(52.15,s,1.19,13.56,.48,ivory,16);
     for(const y of [1.21,13.67,14.38])box(52.15,s,y,1.29,1.32,.41,y===13.67?gold:cream)
    }
   }
   blocks.push([54,0,5.2,27],[49.2,4.4,2.1,3.42]);
   box(49.2,4.4,1.98,1.71,2.7,.32,iron);
   for(const k of [-1,1])box(49.2+k*.74,3.34,1.165,.113,.12,.83,iron);
   box(49.2,5.46,1.165,.14,.12,.86,iron);
   box(49.2,2.9,2.1,1.68,.34,.07,ivory);
   for(let i=0;i<35;i++)box(48.4+i*.046,2.96,2.17,.019,.16,.037,iron);
   quad(P(48.31,3,2.32),P(50.09,3,3.05),P(50.09,5.78,3.05),P(48.31,5.78,2.32),13,iron);
   // Symmetric pipe ranks with polygonal shafts, mouths and stepped cases.
   box(54.94,0,1.18,1.88,18.4,13.8,dark);
   for(let j=-4;j<=4;j++){
    const s=j*1.98,top= j%2===0?14.68-Math.abs(j)*.45:11.96;
    box(53.83,s,2.08,.54,1.96,top-2.08,walnut);
    for(const k of [-1,1])box(53.18,s+k*.946,2.08,.75,.15,top-1.85,oak);
    for(const y of [3.81,4.1,top-.23,top+.17])box(53.1,s,y,.85,2.07,.16,gold);
    for(let i=-4;i<=4;i++){
     const z=s+i*.194,v=top-4.72-Math.abs(i)*.37;
     shaft(53.05,z,4.21,v,.092,[1.04,.947,.695]);
     end(52.95,z-.076,z+.076,4.93+.045*Math.abs(i),.123,iron);
     end(52.945,z-.074,z+.074,5.07+.045*Math.abs(i),.057,lamp)
    }
   }
   for(let j=0;j<17;j++){
    const d=22.8+1.18*j;
    if(j===8)continue;
    for(const k of [-1,1])for(const [s,n] of [[1.5,7],[8.04,5]]){
     const center=k*(s+(n-1)*.362);
     blocks.push([d,center,.64,n*.724]);
     flat(d-.48,d+.54,center-.362*n,center+.362*n,.018,umber);
     box(d,center,.22,.1,n*.724,.14,iron);
     for(let i=0;i<n;i++){
      const z=k*(s+i*.724);
      box(d,z,.43,.53,.62,.14,wine);
      box(d-.26,z,.39,.13,.63,.66,walnut);
      box(d-.336,z,.57,.028,.52,.41,wine);
      box(d,z+k*.329,0,.13,.065,.663,iron);
      box(d,z+k*.329,.66,.58,.078,.061,oak)
     }
    }
   }
   flat(22,44.2,-1,1,.012,wine);
   for(const k of [-1,1])flat(22,44.2,k*.91,k*.96,.017,gold)
  }
 }
 furnishDining();
}

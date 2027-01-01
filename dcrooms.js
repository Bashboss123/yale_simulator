// York at the head of the plan. Dining wing faces the Upper Court.
// Yale Library image 15897 + NHBA 678. The taller south wing with the lantern on its roof
// holds them in the order of the housing plan: the servery by York Street, the Dining Hall, a
// stair hall with the door to the court, then the Common Room toward the Lower Court. Finishes follow
// photographs of the two rooms; the walls between them, the servery and the furniture count
// are inferred. The wing steps back partway along the Common Room.
// Rooms are measured from the Lower Court end: dcTurn minus u is the distance from York Street.
const dcSplit=18.1,dcLob=14.4,dcBack=11.1,dcAisle=5.75,dcEnd=41.3,dcServeDoor=1.95,dcTurn=51.91,dcStep=10.61,dcShallow=8.95,dcLow0=-.5,dcHigh0=50.4;
let dcHall=null;
function dcEdge(a,b){
 const [u,v]=dcLocal(...a),[U,V]=dcLocal(...b);
 return Math.abs(v-22)<1&&Math.abs(V-22)<1&&u-U>60
}
function dcRoomLocal(x,z){
 if(!dcHall||Math.abs(x-dcHall.x)>53||Math.abs(z-dcHall.z)>53)return null;
 const {x:X,z:Z,c,s}=dcHall;
 return [dcTurn-(x-X)*c-(z-Z)*s,(x-X)*s-(z-Z)*c]
}
function dcRoomPass(x,z,view=false){
 const p=dcRoomLocal(x,z);if(!p)return 0;
 const [u,d]=p;
 if(u<dcLow0-.56||u>dcHigh0+.5||d<-.25||d>dcBack+.4)return 0;
 // Past the step the ground behind the Common Room is outdoors. The kitchen is behind the servery.
 if(u<dcStep+.34&&d>dcShallow-.1)return u<dcStep-.1&&d>9.2?0:-1;
 if(u>dcEnd&&d>8.9)return -1;
 if(d<.62)return dcHall.doors.some(i=>Math.abs(i-u)<1.26)?1:d<0?0:-1;
 if(u<dcLow0+.06||u>dcHigh0-.06||d>dcBack-.12)return -1;
 if((Math.abs(u-dcSplit)<.44||Math.abs(u-dcLob)<.44)&&Math.abs(d-dcAisle)>1.2)return -1;
 if(Math.abs(u-dcEnd)<.44&&Math.abs(d-dcServeDoor)>1.05)return -1;
 return !view&&dcHall.obstacles.some(([a,b,w,l])=>Math.abs(u-a)<w&&Math.abs(d-b)<l)?-1:1
}
function dcRoomFront(a,b,top,base){
 const [x,z]=a,L=dist(a,b),c=(b[0]-x)/L,s=(b[1]-z)/L;
 const at=(u,d)=>[x+c*(dcTurn-u)+s*d,z+s*(dcTurn-u)-c*d],ways=[5,35.66],doors=ways.map(u=>dcTurn-u);
 const level=Math.max(...doors.map(i=>ground(...at(i,0))))+.17;
 const f=landmarkFace(a,b,level),obstacles=[];
 dcHall={x,z,c,s,level,at,doors,obstacles};
 const cream=[.97,.91,.78],gold=[.91,.65,.29],navy=[.074,.149,.211],glow=[2.25,1.89,1.19];
 const B=(u,d,h,w,l,v,col,t=13)=>{
  f.block(u,h,w,v,-d-l/2,l,col,t);
  f.face(u,h,w,v,-d-l/2,t,shade(col,.88),w/4,v/4)
 };
 const low=Math.min(base-level,-2);
 f.face(L/2,low,L,-low,0,15,white,L/4,1);
 f.face(L/2,7.55,L,top-level-7.55,0,26,white,17,1);
 for(const [left,right] of [[0,3.6],[6.4,34.26],[37.06,L]]){
  f.face((left+right)/2,0,right-left,7.55,0,17,white,(right-left)/4,2);
  const n=Math.round((right-left)/3.95);
  for(let i=0;i<n;i++){
   const u=left+(i+.5)*(right-left)/n;
   for(const sign of [-1,1]){
    B(u,sign*.07,1.48,1.93,.09,4.64,cream);
    if(sign>0)B(u,.14,1.62,1.68,.08,4.35,[.74,.86,.93]);
    // From outside, the glass is dark by day and lit at night.
    else{const p=[[u-.84,1.62,i,1],[u+.84,1.62,i+1,1],[u+.84,5.97,i+1,0],[u-.84,5.97,i,0]];for(const k of [0,1,2,0,2,3])vertex(f.pt(p[k][0],p[k][1],.185),p[k][2],p[k][3],44,[6,1,1])}
    for(let k=-1;k<=1;k++)B(u+.42*k,sign*.2,1.62,.05,.055,4.35,cream);
    for(let k=1;k<=6;k++)B(u,sign*.2,1.62+k*.62,1.7,.06,k===3?.13:.056,cream);
    B(u,sign*.14,1.35,2.24,.4,.16,cream)
   }
   quad(f.pt(u-1,6.14,.1),f.pt(u+1,6.14,.1),f.pt(u+1.16,6.5,.1),f.pt(u-1.16,6.5,.1),13,shade([.79,.75,.67],f.light));quad(f.pt(u-1.16,6.5,.1),f.pt(u+1.16,6.5,.1),f.pt(u+1.16,6.5,0),f.pt(u-1.16,6.5,0),13,cream);dressedBlock(f,u,6.1,.32,.5,0,.18,[.79,.75,.67],.04);
  }
 }
 for(const u of ways){
  f.face(u,3.25,2.8,4.3,0,17,white,.7,1);
  for(const side of [-1,1]){
   B(u+side*1.57,0,0,.34,.66,3.49,cream);
   B(u+side*1.96,-.36,1.95,.28,.29,.56,glow);
   B(u+side*1.96,-.36,2.51,.36,.35,.11,navy)
  }
  B(u,-.4,3.28,3.93,1.65,.29,cream);B(u,-.14,3.57,3.43,.47,.58,navy);
  B(u,-.39,3.76,.22,.05,.23,gold);B(u,-.9,-.14,3.34,1.85,.14,cream)
 }
 // The rooms end inside the front wall. A molding marks the floor above on the outside.
 f.block(L/2,7.13,L,.24,.01,.08,cream);
 for(let i=0;i<17;i++)dcSash(f,(i+.5)*L/17,7.55,top-level-7.55,L/17);
 dcInterior(f,L,doors,obstacles)
}

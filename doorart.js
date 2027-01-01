// Animated leaves in hinge-local metres. The hinge line stays vertical and
// neither leaf deforms while it rotates into the opening.
function drawThreshold(d){
 const {x,z,dx,dz,w,h,kind,angle}=d,c=Math.cos(angle),s=Math.sin(angle);
 const y=ground(x,z)+.044,H=h-.088,W=w-.018;
 const iron=[.095,.122,.134],bronze=[.35,.234,.117],brass=[.91,.668,.29],
       oak=[.322,.166,.086],silver=[.4,.454,.46],verdigris=[.14,.195,.174];
 for(const side of [-1,1]){
  // u from hinge to latch, v up, n toward exterior when shut.
  function p(u,v,n=0){
   const r=side*(w-u*c-n*s),f=u*s-n*c;
   return [x-dz*r+dx*f,y+v,z+dx*r+dz*f]
  }
  const face=(a,b,l,r,n,col,t=13)=>quad(p(a,l,n),p(b,l,n),p(b,r,n),p(a,r,n),t,col);
  function beam(a,b,l,r,thick,col,cap=false,offset=0){
   let m=offset-thick*.5,n=offset+thick*.5;
   face(a,b,l,r,n,col);face(a,b,l,r,m,shade(col,.88));
   quad(p(a,l,m),p(a,l,n),p(a,r,n),p(a,r,m),13,shade(col,.61));
   quad(p(b,l,m),p(b,l,n),p(b,r,n),p(b,r,m),13,shade(col,.74));
   if(cap){
    quad(p(a,r,m),p(b,r,m),p(b,r,n),p(a,r,n),13,shade(col,1.23));
    quad(p(a,l,m),p(b,l,m),p(b,l,n),p(a,l,n),13,shade(col,.53))
   }
  }
  const pull=(u,l,r,depth,col)=>{
   for(const sign of [-1,1])beam(u-.023,u+.023,l,r,.048,col,true,depth*sign);
   for(const v of [l+.048,r-.048])beam(u-.024,u+.024,v-.025,v+.025,depth*2,bronze,true)
  };
  if(kind==='iron'){
   beam(0,.068,0,H,.082,iron,true);
   beam(W-.068,W,0,H,.082,iron,true);
   for(let v of [.035,H*.69,H*.82])beam(.065,W-.065,v,v+.06,.067,iron,true);
   const count=W>2.7?16:9,gap=(W-.136)/count;
   for(let i=1;i<count;i++){
    const u=.068+i*gap,b=H*(.895+.035*Math.cos(i*.68));
    beam(u-.017,u+.017,.092,b,.036,iron);
    quad(p(u-.048,b),p(u,b-.043),p(u+.048,b),p(u,b+.114),13,i%3?iron:brass);
    const a=H*.69+.055,r=H*.82;
    quad(p(u-.014,i%2?a:r),p(u+.014,i%2?a:r),p(u+gap+.014,i%2?r:a),p(u+gap-.014,i%2?r:a),13,iron)
   }
   beam(W-.15,W-.003,.86,1.16,.097,bronze,true)
  }else if(kind==='banded'||kind==='lattice'){
   // Oak leaves with open panels: iron bands at Branford, a close lattice at Saybrook.
   const wood=[.36,.17,.085],deep=shade(wood,.72),lattice=kind==='lattice';
   for(const [a,b] of [[0,.15],[W-.15,W]])beam(a,b,0,H,.1,wood,true);
   for(const [l,r] of [[0,.2],[.92,1.12],[H-.18,H]])beam(.15,W-.15,l,r,.094,wood,true);
   beam(.15,W-.15,.2,.92,.05,deep);
   for(let i=1;i<6;i++)beam(.15+(W-.3)*i/6-.008,.15+(W-.3)*i/6+.008,.2,.92,.062,shade(wood,.55));
   const n=lattice?4:5,rows=lattice?5:1;
   for(let i=1;i<n;i++){const u=.15+(W-.3)*i/n;beam(u-(lattice?.035:.014),u+(lattice?.035:.014),1.12,H-.18,lattice?.08:.034,lattice?wood:iron)}
   for(let j=1;j<rows;j++){const v=1.12+(H-1.3)*j/rows;beam(.15,W-.15,v-.03,v+.03,.074,wood,true)}
   for(const v of lattice?[.28,.98,H-.12]:[.3,.99,H*.72,H-.13])for(const s of [-1,1]){
    beam(.01,W-.01,v,v+.075,.016,iron,true,.056*s);
    for(let i=0;i<9;i++)beam(.08+i*(W-.16)/8-.018,.08+i*(W-.16)/8+.018,v+.02,v+.055,.014,lattice?brass:shade(iron,1.7),false,.068*s)
   }
   pull(W-.08,1.18,1.46,.1,iron)
  }else if(kind==='oak'&&d.id.startsWith('Sterling ')){
   beam(0,W,0,H,.104,oak,true);
   for(let j=0;j<10;j++){
    const u=W*j/10;
    face(u+.004,u+W/10-.004,.04,H-.02,.054,shade([.476,.236,.104],.84+.16*Math.sin(j*4)));
   }
   for(const u of [.26,.95]){
    beam(u,u+.183,.24,H-.09,.037,iron,true,.073);
    face(u+.04,u+.145,.3,H-.11,.093,[.115,.172,.202],44)
   }
   // The lobby side: a plain frame around slim carved panels.
   for(const u of [.2,.62,1.04])for(const [l,r] of [[.5,1.0],[1.28,2.5],[2.76,3.3]]){
    face(u,u+.3,l,r,-.056,[.15,.075,.036]);
    for(let v=l+.09;v<r-.05;v+=.15)quad(p(u+.15,v-.06,-.062),p(u+.26,v,-.062),p(u+.15,v+.06,-.062),p(u+.04,v,-.062),13,[.41,.215,.11])
   }
   for(const v of [.39,2.62,3.36]){
    beam(.012,W-.012,v,v+.111,.057,iron,true,.117);
    for(let i=0;i<8;i++)face(.084+i*.2,.11+i*.2,v+.038,v+.067,.15,bronze)
   }
   beam(.014,W-.014,.018,.305,.04,[.177,.321,.269],true,.082);
   for(let i=0;i<20;i++){
    const ring=(t,r)=>p(W-.17+r*Math.cos(t*PI/10),1.158+r*Math.sin(t*PI/10),.167);
    quad(ring(i,.102),ring(i+1,.102),ring(i+1,.129),ring(i,.129),13,shade(brass,.67+.32*Math.sin(i*PI/10)))
   }
   beam(W-.204,W-.136,1.25,1.33,.105,bronze,true,.127)
  }else if(kind==='glazed'){
   // Oak frame, three lights with cusped heads, and a crossbar at hand height.
   const wood=[.25,.135,.075],part=(W-.24)/3;
   beam(0,.12,0,H,.07,wood,true);beam(W-.12,W,0,H,.07,wood,true);
   for(const [l,r] of [[0,.42],[.98,1.08],[H-.13,H]])beam(.12,W-.12,l,r,.064,wood,true);
   for(const u of [1,2])beam(.12+u*part-.02,.12+u*part+.02,.42,H-.13,.045,wood);
   for(const v of [1.62])beam(.12,W-.12,v-.015,v+.015,.04,wood,true);
   for(let k=0;k<3;k++)for(const [a,b] of [[0,1],[1,-1]]){
    const u=.12+(k+a)*part,q=(e,v,n)=>p(u+b*e*part,H-.13-v,n);
    for(const n of [-.02,.02])for(const [e,f,g,h] of [[0,.06,.42,.2],[.06,.22,.2,.1],[.22,.5,.1,.02]])quad(q(e,0,n),q(f,0,n),q(f,h,n),q(e,g,n),13,shade(wood,1.1))
   }
   beam(.16,W-.16,1.0,1.045,.05,brass,true,.075);beam(.16,W-.16,1.0,1.045,.05,brass,true,-.075);
   beam(.05,W-.05,.05,.3,.008,brass,false,.036);beam(.05,W-.05,.05,.3,.008,brass,false,-.036)
  }else if(kind==='leather'){
   // Padded hide over the whole leaf, held down by rows of brass nails.
   const hide=[.2,.088,.055];
   beam(0,W,0,H,.09,shade(hide,.62),true);
   for(const sign of [-1,1]){
    const lay=(a,b,l,r,k,col)=>face(a,b,l,r,k*sign,col);
    lay(.028,W-.028,.32,H-.03,.05,hide);
    const rows=[[.15,W-.15,.46,1.5],[.15,W-.15,1.68,H-.17]];
    for(const [a,b,l,r] of rows){
     // The pad swells between the nails: pale top edge, dark lower edge.
     const A=[[a,l],[b,l],[b,r],[a,r]],B=[[a+.05,l+.05],[b-.05,l+.05],[b-.05,r-.05],[a+.05,r-.05]];
     for(let k=0;k<4;k++){const j=(k+1)%4;quad(p(...A[k],.05*sign),p(...A[j],.05*sign),p(...B[j],.078*sign),p(...B[k],.078*sign),13,shade(hide,[.6,1.15,1.55,.85][k]))}
     quad(p(...B[0],.078*sign),p(...B[1],.078*sign),p(...B[2],.078*sign),p(...B[3],.078*sign),13,shade(hide,1.13))
    }
    const nail=(u,v)=>{const s=.012;quad(p(u-s,v,.061*sign),p(u,v-s,.061*sign),p(u+s,v,.061*sign),p(u,v+s,.061*sign),13,brass)};
    const nu=Math.round((W-.14)/.085),nv=Math.round((H-.5)/.085);
    for(let i=0;i<=nu;i++)for(const v of [.39,1.59,H-.1])nail(.07+(W-.14)*i/nu,v);
    for(let i=1;i<nv;i++)for(const u of [.07,W-.07])nail(u,.39+(H-.49)*i/nv);
    lay(.028,W-.028,.03,.31,.056,shade(brass,.72));
    lay(W-.2,W-.1,1.02,1.42,.084,brass)
   }
  }else if(kind==='oak'){
   beam(0,W,0,H,.094,oak,true);
   for(let sign of [-1,1]){
    for(let i=0;i<2;i++)for(let j=1;j<3;j++){
     const a=.105+i*(W-.105)/2,b=(i+1)*(W-.105)/2;
     const l=H*[.067,.33,.57][j],r=H*[.283,.525,.946][j];
     const corners=(u,k)=>[p(a+u,l+u,k),p(b-u,l+u,k),p(b-u,r-u,k),p(a+u,r-u,k)];
     const A=corners(0,.048*sign),B=corners(.045,.085*sign);
     for(let k=0;k<4;k++)quad(A[k],A[(k+1)%4],B[(k+1)%4],B[k],13,shade(oak,[.62,1.22,1.55,.8][k]));
     quad(...B,13,shade(oak,1.07+.08*Math.sin(7*i+j)))
    }
    face(.06,W-.06,.095,H*.267,.048*sign,bronze);
    face(.083,W-.083,.118,H*.267-.025,.049*sign,shade(bronze,1.37));
    for(let v of [H*.3,H*.545,H*.955])face(.01,W*.36,v,v+.056,sign*.05,iron)
   }
   pull(W-.112,.93,1.32,.119,brass)
  }else if(kind==='solid'){
   // Dark oak leaves with raised panels, as on the plaza side of the rotunda.
   const wood=[.13,.088,.064];beam(0,W,0,H,.1,wood,true);
   for(const sign of [-1,1]){
    for(const [l,r] of [[.34,1.0],[1.16,2.12],[2.28,H-.16]])for(let i=0;i<2;i++){
     const a=.13+i*(W-.16)/2,b=a+(W-.16)/2-.12,q=(u,k)=>[p(a+u,l+u,k),p(b-u,l+u,k),p(b-u,r-u,k),p(a+u,r-u,k)],A=q(0,.051*sign),B=q(.05,.085*sign);
     for(let k=0;k<4;k++)quad(A[k],A[(k+1)%4],B[(k+1)%4],B[k],13,shade(wood,[.6,1.5,2.1,1][k]));
     quad(...B,13,shade(wood,1.35))
    }
    face(.05,W-.05,.04,.27,.056*sign,bronze)
   }
   beam(W-.03,W+.03,.01,H-.01,.05,wood);pull(W-.1,.95,1.45,.125,brass)
  }else{
   const rotunda=kind==='bronze',metal=rotunda?bronze:silver,bar=rotunda?.116:.046;
   beam(0,bar,0,H,.081,metal,true);
   beam(W-bar,W,0,H,.081,metal,true);
   for(let [l,r] of [[0,rotunda?.35:.115],[H-.104,H]])beam(bar,W-bar,l,r,.078,metal,true);
   face(bar,W-bar,rotunda?.35:.115,H-.104,0,white,11);
   if(rotunda){
    for(const v of [1.05,H*.79])beam(bar,W-bar,v,v+.066,.066,verdigris,true);
    for(const i of [1,2])beam(W*i/3-.021,W*i/3+.021,.35,H-.104,.045,bronze);
    for(const sign of [-1,1]){
     face(.17,W-.17,.066,.291,.041*sign,verdigris);
     face(.2,W-.2,.105,.251,.043*sign,bronze);
     face(.12,W-.12,H-.094,H-.071,.042*sign,brass)
    }
   }else beam(bar,W-bar,.974,1.009,.043,silver);
   pull(W-.148,.82,1.58,.112,rotunda?brass:bronze)
  }
 }
}

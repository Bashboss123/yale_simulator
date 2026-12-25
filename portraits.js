// Original faceted characters after the two supplied portraits. All
// dimensions are local to each visitor, with forward along the third axis.
function drawLeader(x,z,a,cycle,moving,isPresident){
 const c=Math.cos(a),s=Math.sin(a),floor=ground(x,z),M=!!isPresident;
 const close=Math.hypot(cam[0]-x,cam[2]-z)<15;
 const size=M?.936:1,walk=moving?1:0,step=Math.sin(cycle)*walk;
 const y=.87+.037*Math.abs(step),breathe=.003*Math.sin(time*2.1);
 const navy=M?[.097,.109,.19]:[.146,.172,.265],lapel=shade(navy,1.33),
       trousers=shade(navy,.81),shirt=[.927,.952,1],gold=[.98,.735,.26],
       skin=M?[1,.779,.697]:[.94,.685,.531],hair=M?[.887,.704,.482]:[.36,.293,.254],
       silver=[.608,.556,.508],boot=[.079,.065,.062],eye=[.071,.049,.039];
 const P=(r,h,f)=>[x+(r*c+f*s)*size,floor+h*size,z+(r*s-f*c)*size];
 const panel=(A,B,C,D,col)=>quad(P(...A),P(...B),P(...C),P(...D),13,col);
 // Loft sections consist of height, half-width, half-depth, forward and lateral shifts.
 function form(rows,col,n=close?10:6){
  let prev;
  for(let j=0;j<rows.length;j++){
   const [h,w,d,f=0,r=0]=rows[j],ring=[];
   for(let i=0;i<n;i++){
    const t=2*Math.PI*i/n;
    ring.push(P(r+w*Math.sin(t),h,f+d*Math.cos(t)))
   }
   if(j)for(let i=0;i<n;i++){
    const k=(i+1)%n;
    quad(prev[i],prev[k],ring[k],ring[i],13,shade(col,.862+.139*Math.cos((i+.5)*2*Math.PI/n)))
   }
   if(j===0||j===rows.length-1)for(let i=1;i<n-1;i++)quad(ring[0],ring[i],ring[i+1],ring[0],13,shade(col,j?1.055:.62));
   prev=ring
  }
 }
 const bead=(r,h,f,w,v,d,col,n=6)=>form([[h-v,w*.48,d*.48,f,r],[h,w,d,f,r],[h+v,w*.44,d*.44,f,r]],col,n);
 const line=(r,h,f,R,H,F,w,col)=>panel([r,h-w,f],[R,H-w,F],[R,H+w,F],[r,h+w,f],col);
 for(const i of [-1,1]){
  const stride=i*step,up=Math.max(0,i*Math.cos(cycle))*walk;
  const ankle=.09+up*.115,heel=.272*stride,knee=.142*stride+up*.16;
  form([[ankle,.069,.077,heel,.105*i],[.466+up*.075,.083,.088,knee,.11*i],[y+.069,.108,.111,0,.092*i]],trousers,6);
  form([[ankle-.088,.079,.152,heel+.042,.105*i],[ankle-.05,.088,.157,heel+.042,.105*i],[ankle+.034,.07,.103,heel+.018,.105*i]],boot,8);
  const wrist=-stride*.196+.03;
  form([[y-.014,.061,.065,wrist,.285*i],[y+.246,.078,.078,wrist*.57-.048,.276*i],[y+.49,.082,.092,0,.216*i],[y+.531,.057,.064,0,.202*i]],navy,7);
  bead(i*.283,y-.079,wrist+.011,.053,.087,.068,skin);
  form([[y-.035,.05,.057,wrist,.284*i],[y-.014,.063,.065,wrist,.284*i]],shirt,6)
 }
 const top=y+.56+breathe;
 form([[y-.073,.213,.139],[y+.176,M?.164:.204,.134],[y+.402,M?.211:.248,.153],[top-.067,.251,.146],[top,.128,.106]],navy);
 form([[top-.074,.086,.082,.017],[top+.141,.08,.081,.017]],skin,8);
 panel([-.109,top-.006,.113],[.109,top-.006,.113],[.027,y+.133,.155],[-.027,y+.133,.155],shirt);
 for(const i of [-1,1]){
  panel([i*.093,top,.112],[i*.199,top-.131,.098],[i*.13,top-.158,.132],[0,y+.087,.167],lapel);
  panel([i*.172,top-.154,.13],[0,y+.087,.167],[i*.123,top-.176,.144],[i*.15,top-.12,.142],shade(navy,1.16))
 }
 if(M){
  panel([-.096,top,.125],[.096,top,.125],[.073,top-.134,.156],[-.073,top-.134,.156],skin);
  for(let i=-5;i<=5;i++)bead(i*.018,top-.129+.0038*i*i,.165-.0014*i*i,.011,.012,.01,gold,5)
 }else{
  const blue=[.277,.427,.643];
  panel([-.032,top-.021,.158],[.032,top-.021,.158],[.012,top-.069,.164],[-.012,top-.069,.164],blue);
  panel([-.013,top-.065,.163],[.013,top-.065,.163],[.049,y+.118,.176],[-.049,y+.118,.176],blue);
  if(close)for(let i=0;i<15;i++){
   const h=top-.086-i*.023,w=.013+i*.0023,f=.166+.00084*i;
   line(-w,h-.011,f,w,h+.011,f,.0016,[.595,.706,.83])
  }
 }
 const H=top+.055+breathe;
 form([[H,.06,.065,.069],[H+.046,M?.098:.122,.115,.033],[H+.131,M?.14:.151,.139,.018],[H+.221,.141,.139,.014],[H+.301,.124,.117,.007],[H+.337,.062,.076]],skin,close?16:8);
 // Swept hair and the different hairlines leave the forehead visible.
 if(M){
  form([[H-.174,.216,.074,-.105],[H+.032,.207,.104,-.092],[H+.213,.173,.123,-.062],[H+.322,.138,.111,-.019],[H+.371,.068,.061,-.009]],hair);
  for(let i of [-1,1])for(let k=0;k<(close?4:2);k++){
   const q=.009*k,drift=.012*Math.sin(cycle+.4*k)*walk;
   form([[H-.181+.025*k,.018,.021,.156-q*2,i*(.119+q+drift)],[H-.114,.067,.053,.135-q*2,i*(.167+q)],[H-.039,.054,.047,.123-q*2,i*(.187+q)],[H+.052,.047,.046,.083-q*2,i*(.158+q)],[H+.149,.042,.046,.041-q*2,i*(.166+q)],[H+.266,.047,.048,.066-q*2,i*(.128+q)],[H+.335,.063,.054,.074-q*2,i*.075],[H+.364,.031,.033,.048-q*2,-.028]],shade(hair,1.13-.094*k),6)
  }
 }else{
  form([[H+.056,.127,.077,-.093],[H+.2,.162,.124,-.058],[H+.289,.147,.117,-.037],[H+.343,.109,.109,-.008],[H+.368,.061,.063,.01,.026]],hair);
  for(let i of [-1,1])form([[H+.127,.017,.025,.04,.138*i],[H+.24,.028,.079,-.006,.135*i],[H+.307,.031,.072,-.017,.116*i]],silver,6);
  for(let j=-3;j<=3;j++)form([[H+.291+(.009*(3-Math.abs(j))),.024,.022,.085-.003*j*j,j*.034],[H+.348,.037,.044,.046,j*.027+.021],[H+.379-.003*j*j,.012,.018,.009,j*.018+.044]],shade(hair,1.12+.065*j),6)
 }
 for(const i of [-1,1]){
  bead(i*.146,H+.117,.015,.025,.047,.026,skin);
  if(M)bead(i*.15,H+.095,.073,.014,.016,.012,gold);
  const r=i*.058;
  line(r-.026,H+.161,.152,r+.026,H+.161,.152,.011,shirt);
  bead(r,H+.161,.156,.012,.013,.006,[.215,.347,.407]);
  if(close){
   bead(r,H+.161,.161,.0065,.008,.003,eye);
   bead(r-.002,H+.165,.165,.002,.002,.002,shirt,4);
   line(i*.027,H+.197,.155,i*.069,H+.204,.144,.006,shade(hair,.66));
   line(i*.069,H+.204,.144,i*.094,H+.192,.129,.004,shade(hair,.71))
  }
  line(0,H+.063,.157,i*(M?.061:.044),H+(M?.081:.069),.143,M?.012:.0045,[.542,.244,.194]);
  if(M)line(0,H+.066,.16,i*.052,H+.079,.147,.006,shirt)
 }
 if(close)form([[H+.097,.014,.014,.159],[H+.109,.021,.022,.163],[H+.182,.007,.007,.15]],shade(skin,.965),6)
}

// Wide lower court arcade, scaled to the narrowest return of the two walls.
// The spring line is carried on paired Tuscan orders at both portals.
function dcColumns(g){
 const {pos,lo,hi,w}=g,angle=Math.atan2(g.dz,g.dx);
 const pearl=[.958,.906,.784],stone=[.774,.72,.611],rim=[.583,.536,.44];
 const slab=(t,s,y,l,b,v,c)=>cube(...point(pos(t,s),y),l,b,v,13,c,angle);
 for(const t of [lo-.73,lo+.41,(lo+hi)/2,hi-.41,hi+.73]){
  const outside=t<lo||t>hi;
  const base=ground(...pos(t));
  for(const sign of [-1,1]){
   const s=sign*(w-.35),y=ground(...pos(t,s));
   slab(t,s,y-.2,.83,.83,.51,stone);slab(t,s,y+.31,.88,.88,.1,pearl);
   const profile=[[y+.406,.39],[y+.475,.39],[y+.51,.326],[y+.568,.347],[y+.63,.311],[base+2.82,.257],[base+2.88,.312],[base+2.96,.304],[base+3.065,.382],[base+3.14,.393]];
   const pt=(j,i)=>point(pos(t+Math.cos(j*PI/12)*profile[i][1],s+Math.sin(j*PI/12)*profile[i][1]),profile[i][0]);
   for(let j=0;j<24;j++)for(let i=1;i<profile.length;i++){
    const k=.86+.14*Math.cos(j*PI/12-.64);
    quad(pt(j,i-1),pt(j+1,i-1),pt(j+1,i),pt(j,i),13,shade(i===3||i===7?stone:pearl,k))
   }
   slab(t,s,base+3.14,.84,.84,.15,pearl);
   if(outside)slab(t,s,base+3.29,.86,.94,.22,stone)
  }
  const P=(i,r,q)=>point(pos(t+q,(w-.38+r)*Math.cos(i*PI/24)),base+3.32+(2.13+r)*Math.sin(i*PI/24));
  for(let j=0;j<24;j++){
   for(const side of [-.19,.19])quad(P(j,0,side),P(j+1,0,side),P(j+1,.24,side),P(j,.24,side),13,j%2?pearl:stone);
   quad(P(j,0,-.19),P(j,0,.19),P(j+1,0,.19),P(j+1,0,-.19),13,stone)
  }
  if(outside){
   slab(t,0,base+5.48,.82,.4,.52,pearl);
   slab(t,0,base+5.98,.98,7.96,.18,pearl);
   slab(t,0,base+6.16,1.04,8.14,.09,rim);
   for(let j=-11;j<=11;j++)slab(t,j*.326,base+5.815,.87,.146,.17,stone)
  }
 }
}

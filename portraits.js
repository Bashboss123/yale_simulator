// The president and the dean wear dark suits after the two supplied portraits. They
// share the model of everyone else on campus and keep their own hair, tie and necklace.
const leaderLooks=[
 {jacket:[.2,.235,.36],tone:[.94,.685,.531],hair:[.36,.293,.254],woman:0,
  look:{cut:'swept',suit:{shirt:[.93,.95,1],tie:[.3,.46,.72]}}},
 {jacket:[.145,.18,.32],tone:[1,.795,.71],hair:[.95,.8,.57],woman:2,
  look:{cut:'waves',suit:{shirt:[.95,.96,1],necklace:[.98,.76,.3]},iris:[.3,.47,.68],lips:[.78,.42,.4],earring:.021,warm:true,beat:1.7}}
];
for(const p of leaderLooks)Object.assign(p.look,{top:'jacket',under:p.look.suit.shirt,legs:shade(p.jacket,.82),shoes:[.075,.065,.062],skirt:false,glasses:false,scarf:false,phones:false,tote:false,beard:false,pack:false,watch:false,cuff:shade(p.jacket,.9)});
function drawLeader(x,z,a,cycle,moving,isPresident){
 const p=leaderLooks[isPresident?1:0],near=Math.hypot(player.x-x,player.z-z)<6;
 person(x,z,a,cycle,false,p.jacket,p.tone,p.hair,moving,0,false,{easy:true,woman:p.woman,smile:near,talk:near&&!moving&&time%7<2.2,look:p.look})
}

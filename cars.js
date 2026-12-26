// Body styles for the traffic. Lengths run forward from the middle of the car.
// low: top of the main body. rise: height of the raised cowl behind the bonnet.
const carStyles=[
 {name:'Sedan',pace:1,front:2.15,rear:2.13,low:.89,top:1.43,cowl:1.0,roof:.24,back:-.88,tail:-1.66,axle:1.32,tire:.335},
 {name:'SUV',pace:0.97,front:2.15,rear:2.13,low:.91,top:1.61,cowl:1.12,roof:.48,back:-1.68,tail:-1.93,axle:1.32,tire:.335},
 {name:'City car',pace:0.92,cute:1,front:1.62,rear:1.6,low:.88,top:1.52,cowl:.83,roof:.52,back:-1.2,tail:-1.5,axle:1.08,tire:.315,white:1,stripe:1},
 {name:'Bubble car',pace:0.88,cute:2,front:1.72,rear:1.72,low:.84,top:1.54,cowl:.79,roof:.26,back:-.67,tail:-1.33,axle:1.07,tire:.33,fender:1},
 {name:'Sports coupe',pace:1.85,sport:1,front:2.13,rear:2.09,low:.67,rise:.13,top:1.23,cowl:.72,roof:.02,back:-.68,tail:-1.71,axle:1.31,tire:.345},
 {name:'Supercar',pace:2.25,sport:2,front:2.15,rear:2.11,low:.59,rise:.17,top:1.12,cowl:1.02,roof:.17,back:-.47,tail:-1.49,axle:1.33,tire:.355,wing:1},
 {name:'Pickup',pace:0.96,front:2.15,rear:2.13,low:.96,top:1.69,cowl:1.05,roof:.62,back:-.28,tail:-.43,axle:1.36,tire:.38,bed:1},
 {name:'Van',pace:0.92,front:2.08,rear:2.13,low:1.0,top:1.86,cowl:1.62,roof:1.03,back:-1.96,tail:-2.07,axle:1.36,tire:.345}
];
const cutePaint=[[.58,.84,.74],[.96,.63,.69],[.98,.87,.52],[.52,.77,.92],[.95,.92,.82],[.96,.49,.38],[.74,.67,.89]];
const sportPaint=[[.88,.045,.035],[.99,.75,.035],[.98,.36,.03],[.03,.27,.87],[.93,.94,.95],[.07,.075,.09],[.45,.8,.1]];
const familyPaint=[...paintwork,[.36,.09,.13],[.74,.71,.62],[.09,.16,.24]];
// A fixed cycle keeps a mix of cars on every street.
const carCycle=[0,4,2,1,3,7,0,5,2,6,1,3,4,0,2,1,5,3,0,6];
function carKind(id){return carCycle[id*7%carCycle.length]}
function carPaint(kind,id){
 const list=carStyles[kind].cute?cutePaint:carStyles[kind].sport?sportPaint:familyPaint;
 return list[(id*3+(id/20|0))%list.length]
}
// Top speed and pull in the player's hands, in metres per second. Looks don't lie:
// a supercar leaves everything behind, a bubble car takes its time.
function carPower(c){
 if(c.ypd)return [33,9.5];
 return [[27,7],[25.5,6.5],[21.5,5.8],[19.5,5.2],[37,11.5],[46,15],[25,6.2],[22.5,5.4]][c.kind??(c.id%3===1?1:0)]
}
// Quick cars also brake and corner harder.
const carGrip=c=>c.motor?1.5:carStyles[c.kind]?.sport?1.8:1;
function carStyle(c){return carStyles[c.kind??(c.id%3===1?1:0)]}
const halfLength=c=>c.motor?1.04:c.next?4.34:Math.max(carStyle(c).front,carStyle(c).rear)-.07;

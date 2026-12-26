// Two kinds of rows. For the people in alwaysTalk:
// Opening line | reply A | response A | reply B | response B
const campusChats={
 room:`
Did you eat my leftover pizza?|No.|There’s sauce on your chin, and you’re holding the box.|Yes. I’m sorry.|I appreciate your honesty. I licked every slice last night.
I cleaned the whole suite while you were out.|It looks the same.|I know. I moved everything into your room.|Wow, thank you!|Don’t open the closet. I mean it. It’s holding itself shut.
You were talking in your sleep again.|What did I say?|You ordered a cheeseburger. Then you sent it back.|Sorry about that.|Don’t be. I said I was the manager, and you apologized to me.
I’m going to bed early tonight.|You said that yesterday.|And I meant it yesterday too. Then I watched a man build a pool with a stick.|Good night!|Good night. See you in the kitchen at three.
I borrowed your sweater. I hope that’s okay.|Which one?|The one you’re looking for right now. I’m wearing it under this one.|Keep it.|Great. I also have your socks, your charger and your toothbrush. Kidding about the socks.
Our smoke alarm keeps beeping, so I fixed it.|You changed the battery?|No, I turned up the music.|Is that safe?|Completely. If there’s a fire, we’ll be dancing.
My mom is calling. Can you pretend I’m studying?|Sure. He’s studying!|She says she can hear me chewing.|No, tell her the truth.|I did. She laughed and asked what I’m really doing.
I found something green in the fridge.|Is it a vegetable?|It was a yogurt. It moved when I said its name.|Throw it out!|I opened the trash can and it climbed back into the fridge.
I got us a pet.|What kind?|There’s a mouse behind the couch. So I got us a pet by doing nothing.|We can’t have pets.|I told him that. He was here before us, and he has a point.
Which one of us is the messy one?|You are.|I had to climb over your laundry to ask you that.|I am.|Finally! I’ve been waiting all year. I’m going to have it framed.
`,
 president:`
I gave a speech today, and nobody clapped.|Was it that bad?|I was in an empty room. I thought they were just being polite.|How long was it?|Forty minutes. The janitor said the ending was strong.
People say my office door is always open.|That’s kind of you.|It’s broken. I’ve been cold since March.|Can I come by?|Please do. Bring a screwdriver.
I have a meeting about how many meetings we have.|What did you decide?|We need another meeting.|Can you skip it?|I tried. They moved it to my house.
I went undercover as a student for a day.|What did you learn?|That I can’t find parking, I can’t find Wi-Fi, and I owe the library ninety dollars.|Did anyone recognize you?|One student. They asked me to extend their deadline, and I ran.
Handsome Dan is more popular than I am.|That isn’t true.|I invited two hundred people to lunch. He sneezed across the street, and I ate alone.|He is very cute.|I know. I’m the one who asked him for a photo.
I’m trying to remember every student’s name.|How many do you know?|Six. Four of them are Emma, so it’s going faster than I expected.|What’s mine?|It’s…you! My favorite one. Don’t tell the others.
They named a sandwich after me.|What an honor!|It’s plain bread. They said it was “inspired by the speeches.”|What’s in it?|Nobody knows. It was approved by a committee.
I got a trophy for “Best President.”|Congratulations!|Thank you. I bought it myself, so I knew I had a good chance.|Who gave it to you?|I did. I was very surprised.
`,
 dean:`
A student told me the dog ate his homework.|Did you believe him?|I did when Handsome Dan coughed up a bibliography.|What grade did he get?|The dog got a B. The student is asking the dog for help now.
I sent an email with the subject “Fun Reminder.”|Did people read it?|One person. She replied, “It was neither.”|What was it about?|A form. You fill it out to get permission to fill out the other form.
I’m known for being strict but fair.|Who says that?|I do. Everybody else stops after “strict.”|You seem nice.|Shh! It took me ten years to grow this eyebrow.
A student asked for a one-day extension.|Did you say yes?|Yes. Then he asked for an extension on the extension.|Why did he need it?|He said he’d been “busy being tired.” I wrote it down. I’m going to use it myself.
I told the students there are no stupid questions.|That’s good advice.|Then one asked if Tuesday was before or after lunch. I need a new speech.|What did they ask?|“Is this going to be on the test?” I was ordering a coffee.
I tried to use student slang in a meeting.|How did it go?|I said the budget was “bussin.” Someone wrote it in the official record.|Did they laugh?|No. A student put a hand on my shoulder and said, “Never again.”
I tried to go one whole day without email.|How long did you last?|Four minutes. I got an email asking if I was okay.|How many do you have now?|I don’t look at the number. The number looks at me.
Everyone runs when they see me coming.|Not everyone.|A professor just hid behind a bush. I can see her shoes.|What do you do?|I run after them. I only want to say hello. I can see now why it doesn’t help.
`,
 dog:`
Dan drops a tennis ball at your feet.|Throw the ball.|Dan watches it fly away. Then he looks at you. That was your ball. You should go get it.|Pretend to throw it.|Dan doesn’t move. He’s seen that trick before, and he’s telling everyone.
Dan is staring at your pocket.|Show him it’s empty.|He sniffs it, sighs and sits down with his back to you.|Say, “I don’t have any food.”|Dan knows about the granola bar. Dan has always known.
Dan rolls over for a belly rub.|Rub his belly.|His back leg starts kicking. He has achieved perfect happiness. You may never leave.|Walk away.|He stays there with his legs in the air. He can wait longer than you can.
Dan is barking at his own reflection.|Tell him it’s only him.|He looks again. He’s surprised by how handsome he is.|Bark at it too.|Now there are four of you. Dan feels that the meeting is going well.
Dan is blocking the whole path.|Ask him to move.|He lies down. That’s his final offer.|Step over him.|He stands up halfway through. You’re riding Dan now. People are taking photos.
Dan is wearing his blue bandana today.|Say, “Nice bandana.”|He already knew. But he appreciates that you noticed.|Ask to borrow it.|He looks you up and down. It’s a no.
Dan sits down in front of you and lifts one paw.|Shake his paw.|It’s official. You work for Dan now. You start on Monday.|Give him a high five.|He’s never been so proud. He tries it on a tree. The tree lets him down.
Dan has been chasing his tail for ten minutes.|Cheer him on.|He catches it! He has no idea what to do next.|Tell him to stop.|He stops. The world keeps spinning. He falls over with dignity.
`,
 // Everyone met by chance: one exchange, two speakers taking turns, any length.
 // A stage direction in brackets can open a line.
 student:`
I came to Yale to dismantle systemic inequality and save the planet.|Oh, awesome. Are you joining a climate nonprofit after graduation?|Close! I’m doing energy sector M&A at J.P. Morgan. I’m dismantling the system from the inside.
I couldn’t go to your birthday party last night. I was pulling an all-nighter modeling a DCF for my YSIG pitch.|Dude, you’re a freshman. What are you pitching?|My roommate’s dining hall swipe deficit. I think we can short his meal plan.
I barely had time to eat this summer. Eighty-hour weeks at Goldman really take it out of you.|Did you actually do any high-level finance?|No, I spent fourteen hours aligning a bullet point on a PowerPoint slide, and then my VP told me he preferred the original font.
I used to be a hardcore Marxist. Then I saw the starting bonus for a first-year analyst.|So you abandoned all your principles?|No, I just redistributed wealth. Specifically, into my checking account.
I’m heading to Bass to lock in for my midterm.|Good luck. Bring noise-canceling headphones.|For the ventilation?|No, for the group of freshmen in the corner treating the quiet floor like a podcast studio.
I’m devastated. I got a B+ in my intro seminar.|A B+? Is the professor new here?|No, I just forgot to put my name on the final paper and missed three weeks of class. I can’t believe he’d tank my GPA like this.
How was that gut class you took?|Honestly? A total nightmare. I got an A-.|Oh my god, I’m so sorry. Are you going to petition the Dean?
How are you feeling about the Chem midterm tomorrow?|Oh, I’m totally screwed. I haven’t even started studying. I’m just gonna wing it.|Oh, thank God, me neither.|(Pulls out a 400-page color-coded binder) Okay, well, I’m gonna go review these flashcards for the fourth time. See ya!
The YDN just reported the Directed Studies waitlist is the highest in recorded history.|Why are so many freshmen fighting to read Plato at 8 a.m.?|It’s not about Plato. It’s about winning the Yale Record’s fictional ‘Celin Award for Directed Studies’ and alienating all your ex-roommates in the process.
How did your date with that Econ major go?|Weird. He made a pros-and-cons list on a napkin and said the opportunity cost of ordering dessert was ‘unacceptable.’
What are you doing for fall break?|Probably catching up on sleep and doing laundry at my parents’ house in Ohio. You?|Oh, just flying to Geneva for a quick brunch with my aunt, then stopping in Tokyo to pick up a watch. New Haven is so isolated, you know?
How do you spot a super-rich international student on Cross Campus?|Look for the person wearing a $1,500 Canada Goose jacket in 65-degree weather, carrying a Goyard tote, and complaining that New Haven doesn’t have a ‘proper’ matcha bar.|I feel personally attacked. It’s a Loro Piana scarf, thank you very much.
A tourist stopped me on Cross Campus and asked, ‘Where’s the bathroom at?’|Let me guess—you told him, ‘Here at Yale, we’re taught not to end a sentence with a preposition.’|Yeah. And then he looked me dead in the eye and said, ‘Fine. Where’s the bathroom at, asshole?’
Did you actually do the reading?|No, I skimmed the intro, underlined a random sentence about modernity, and now I’m just waiting for a guy in a linen shirt to say something I can politely disagree with.|Respect.
How’s the new roommate?|He’s fine. He’s from Greenwich, owns three pairs of loafers, and just asked me what ‘Venmoing for groceries’ is.|So you’re getting a free fridge?|I’m already emotionally adopting his trust fund.
I think I’m actually getting sick.|Go to Yale Health.|And wait four hours for a nurse to hand me two ibuprofen and ask if I’ve tried drinking water? I’ll just die in my bunk like a Victorian child.
I failed the midterm.|Like actually failed, or ‘I got an 88 and I’m going to spiral at Steep’ failed?|No, like the TA wrote ‘see me’ and underlined it twice.|Oh. Nice knowing you. I’ll take your mini-fridge.
What are you doing this weekend?|Recovering.|From what?|The sheer psychological violence of pretending to care about other people’s summer internships for five straight days.
I’m thinking of shaving my head.|Midterm?|No, I just said ‘likewise’ when the barista at Atticus told me to enjoy my croissant.
I waved at someone I thought was my suitemate.|Was it?|No, it was a very tall lamppost. I kept walking and pretended to check my phone until I hit Elm Street.
I got rejected from the consulting club.|Did they say why?|They said I didn’t ask enough questions. So I asked why, and they said that was the first good one.
I have a coffee chat at two, a coffee chat at three and a coffee chat at four.|Do you even like consulting?|I don’t even like coffee. I’ve been awake since Tuesday, and I can describe my leadership style in nine ways.
My club has a nine percent acceptance rate.|What does the club do?|We review applications to the club.
I’m starting a nonprofit.|For what?|For my résumé. But if it ends up helping somebody, I’m not going to stand in the way.
I gave a recruiter my firm handshake, my origin story and my LinkedIn.|That’s great! Which bank?|He was the caterer. He did say he’d circle back with the crab cakes.
I checked everyone’s location, and our whole suite is at the Omni.|Is somebody getting married?|Worse. It’s a banking info session. There are tiny quiches. We’ve lost them.
I really want to work in private equity. I’ve always loved companies.|Really?|Yeah. Especially saying goodbye to them.
My sister’s a nurse. She saves lives every day.|Your parents must be so proud.|They were, until I got into McKinsey. Now her graduation photo is behind the microwave.
An AI wrote my cover letter.|Did the company notice?|Their AI loved it. The two of them are really hitting it off. I haven’t been invited to the second round.
I got a B.|At Yale? Is that still legal?|I’m basically an endangered species. A grad student asked if he could tag me.
My professor banned laptops, so I have to take notes by hand.|How’s that going?|I got four words in, and my wrist asked for a dean’s extension.
I applied to a seminar with fifteen spots.|Did you get in?|He wrote back, ‘Best of luck in your search.’ I’m a senior. It’s required for my major.
As someone who grew up near water, I feel like Moby-Dick is really about me.|You said that about Beowulf.|I also grew up near a hall.
There’s a guy in my section who always says, ‘Just to piggyback off that.’|Everybody says that.|Nobody had spoken yet.
I’m double majoring in Computer Science and Philosophy.|What can you do with that?|I can build the robot that takes your job, and then ask you what a job really is.
My thesis is about silence in medieval monasteries.|How much have you written?|Nothing. My adviser called it ‘bold.’
I finally went to office hours.|What did the professor say?|He said, ‘Who are you?’ I’ve been thinking about it ever since.
I finally understood the p-set at 11:58 p.m.|Wasn’t it due at 11:59?|For sixty seconds, I was the smartest person at Yale. Then I uploaded my roommate’s lease.
I have a class on Science Hill.|Is that why you’re wearing hiking boots?|I told my suitemates that if I’m not back by dark, they can split the futon.
I took Intro Psych so I could understand other people.|What did you learn?|That I’m the case study on page 212.
I’m taking a seminar about trees.|Just trees?|That’s what I said, and the professor had to leave the room.
I’m in Directed Studies.|I didn’t ask.|That’s what they said to Socrates.
What did you do this summer?|I worked at a grocery store. You?|I was in Spain. It changed me.|Say something in Spanish.|Barthelona.
We should get a meal sometime!|I’d love that. When are you free?|Oh, no. I’m so sorry. I didn’t mean it like that.
I sent him a Google Calendar invite for our first date.|Did he accept?|He marked himself as ‘tentative.’ Then he proposed a new time, and it was April.
I’m in an a cappella group.|I didn’t know you could sing!|I can’t. I’m the drums. My parents are paying for four years of ‘boots and cats.’
An a cappella group ran into my room screaming that I got in.|That’s so sweet!|I never auditioned. I’m a tenor now. They have my keys.
I’m entering the performative male contest.|What’s your talent?|I hold a Joan Didion book near a window. I’ve been on page one since August.
Are you going to Woads tonight?|I have a nine a.m. tomorrow.|So that’s a yes?|I’ve already picked out the shoes I’m willing to lose.
I’ve had the Yague since move-in.|You’ve been coughing for months?|It’s my longest relationship at Yale. My mom asked if it’s coming home for Thanksgiving.
I can’t tell you whether I’m in a secret society.|I didn’t ask.|Right. But if you happened to look at my hat, my tote bag and my laptop stickers, I couldn’t stop you.
I met my soulmate at a party.|What’s their name?|I didn’t catch it. But I know their residential college, their major and their SAT score.
My roommate’s dad asked me what my father does.|What did you say?|I said he’s retired. He said, ‘From which bank?’
My roommate keeps telling everyone he’s middle class.|Maybe he is.|His house has a name.
I’m trying to stay humble about Yale.|How’s that going?|Great. When people ask, I just say I go to school in New Haven. Then I wait. If they don’t ask which one, I say it again, louder.
I rubbed the Woolsey statue’s foot for luck, like the tourists do.|Did nobody tell you?|Tell me what?|Just don’t eat anything with that hand.
A tourist asked if she could take my picture.|Because you looked so collegiate?|I was asleep on Cross Campus with a bagel on my chest. I’m going to be on their Christmas card.
I’m going up to Harvard this weekend.|Why would you do that?|My therapist says it’s healthy to spend time with people who are struggling.
I deleted Instagram so I could be more present.|Is it working?|I’ve been on LinkedIn for nine hours. I congratulated my dentist.
I announced my internship on LinkedIn.|Were you ‘humbled and honored’?|Just ‘thrilled.’ I’m saving ‘humbled’ for when I’m truly insufferable.
I’m taking a gap year.|To travel?|To finish the reading.
I went to bed at ten last night.|On a weeknight? Are you okay?|Three people texted me. One of them was my dean.
My suitemate and I split everything fifty-fifty.|That sounds fair.|He buys the oat milk, and I listen to his podcast idea.
My ex is in my section.|Is it awkward?|She disagreed with my point about Kant. Then she disagreed with how I handled July.
I cried in Bass today.|Upstairs or downstairs?|Upstairs. I wanted to be seen.
My professor called my essay ‘ambitious.’|That’s a compliment!|He also called it ‘an experience’ and ‘eleven days late.’
I went to one debate at the Political Union.|How was it?|A sophomore in a three-piece suit called me ‘the gentleman from Ohio.’ I hated it so much. I’m running for treasurer.
I’m pre-med.|Why do you want to be a doctor?|I was hoping you’d know. The interview’s on Friday.
I spent six hours drawing hexagons for orgo.|Did you get the molecule right?|I drew a stop sign. The TA wrote, ‘Agreed.’
I’m a Global Affairs major.|So what’s going on in the world?|I have no idea. I’ve been in a seminar about it since nine.
They might start putting class percentiles on our transcripts.|Does that worry you?|My whole personality is being in the top one percent. I can’t find out that there are ninety-nine other people.
My therapist says I compare myself to other people too much.|Are you working on it?|Yes, and I’m improving much faster than her other clients.
My FroCo said I could come to her with anything.|That’s nice.|I brought her my laundry. It turns out there’s an asterisk.
Someone took my clothes out of the dryer.|That’s so rude.|They folded them. I’ve never felt closer to anyone at this school.
I ran into my professor at GHeav at two in the morning.|What did you say?|Nothing. He was holding three egg sandwiches. We nodded. I think I have an A now.
I called my grandmother to tell her I got into Yale.|Was she proud?|She said, ‘That’s all right, sweetheart. Harvard is very hard.’
I only hang out with normal people here.|Like who?|A cellist, two Olympians and a guy who sold his company in tenth grade. He’s the dumb one.
`,
 food:`
Did you see what’s for dinner?|‘Root vegetable medley.’|That’s not a dinner. That’s an indie band.
I’m saving this table for my suitemates.|When are they coming?|They graduated.
It’s chicken tenders day.|Is that why you’re wearing a blazer?|I’ve missed weddings for this. I’m not going to look like I don’t care.
I like to sit here by myself and read.|What are you reading?|Your laptop screen. You should really write back to your mother.
Can I sit with you?|Of course!|Thanks. I’m going to put my headphones on now. This was lovely.
I’ve decided to eat clean this semester.|That’s a bowl of croutons.|They were in the salad bar. I don’t make the rules.
Everyone says this place looks like Hogwarts.|It kind of does.|I’ve been here two years, and I still can’t talk to a snake. I’d like to see where the tuition is going.
You’re allowed to take one piece of fruit when you leave.|Then why is your backpack so heavy?|It’s eleven bananas and a soft-serve. I need you to walk very calmly behind me.
I made a waffle with the Yale ‘Y’ on it.|Cute!|I sent a picture to every school that waitlisted me.
We’ve been sitting at dinner for three hours.|Don’t you have work to do?|We all do. The first person to stand up has to admit it.
`,
 shop:`
This sweatshirt is ninety dollars.|Is it at least a nice sweatshirt?|It’s gray. But it tells strangers on a plane to ask me where I went to college.
My dad already has the Yale Dad hat, the Yale Dad mug and the Yale Dad license plate.|So what are you getting him?|A photo of me. He keeps forgetting which kid it was.
Excuse me, do you have this in navy?|I don’t work here.|You’re standing very straight, and you just judged my shoes.|Okay. I can see how that happened.
I’m buying a tweed jacket.|Is there a special occasion?|Section. I haven’t done the reading, so I’m going to need elbow patches.
I found a candle that smells like an old library.|We live next to an old library.|That one smells like Red Bull and fear.
I bought another tote bag. It’s better for the planet.|How many do you have?|Thirty-one. At this point, the tote bags are the crisis.
I only needed one notebook.|How much was it?|Thirty-four dollars. It’s Italian. I wrote ‘Notes’ on the first page, and now I’m scared to go on.
I’m just looking for something small to remember my visit.|Like a magnet?|Like an acceptance letter. Do they keep those in the back?
`,
 driver:`
Is this a one-way street?|Yes.|That explains the waving. I thought New Haven was just friendly.
I’m dropping my daughter off for her first day of college.|It’s the middle of the semester.|I know. We’re still looking for parking.
You kids never look before you cross.|Sorry. We’re deep in thought.|That’s what the last one said. She was looking at a dog in a raincoat.
My GPS says I’ve arrived.|Where were you trying to go?|The airport.
I’ve lived in New Haven for forty years.|What’s the biggest change?|Every fall the students get younger, and they explain more of my own city to me.
Settle something for me. Who has the best pizza in New Haven?|I usually just get Domino’s.|Get away from my car.
That’s a beautiful church.|That’s the gym.|What about that one?|That’s the library.|What did you people do with the church?
My son goes here. He says he’s studying ‘systems.’|What does that mean?|I’ve asked him twice. I’m a plumber. I know what a system is.
`,
 rider:`
I bought this motorcycle after my divorce.|Did it help?|I teach art history. My students call me ‘Professor Danger’ now. Two of them do it for free.
Does this jacket make me look dangerous?|It says ‘Yale School of Music.’|So you’ve heard of us.
When I’m on this bike, I’m finally free.|Where are you headed?|A faculty meeting.
During the week, I’m a corporate lawyer.|And on weekends?|Also a corporate lawyer. But louder.
Everybody thinks bikers are tough.|Aren’t you?|I’m at the Divinity School. I forgave four people on the way here, and one of them was a bus.
I named her Simone.|After Simone Biles?|De Beauvoir. She doesn’t need me, and she lets me know it every winter.
`,
 officer:`
We got a call about a man staring at Sterling Library for two hours.|Who was he?|An architecture student. He had a lot to say. I had to call for backup.
I broke up a loud gathering at one in the morning.|A party?|Eleven people arguing about Hegel. I let them off with a warning, and they asked me to define ‘warning.’
A student asked me if he was being detained.|Was he?|I was holding a door for him.
Somebody pulled the fire alarm in the middle of a midterm.|Do you have any suspects?|Two hundred and twelve. When I got there, they were all hugging.
A kid said to me, ‘Do you know who my father is?’|What did you say?|I said no. He said, ‘Me neither. He’s always in Zurich.’ We talked for an hour.
I wrote a student a ticket for jaywalking.|Did he pay it?|He sent me nine pages, with footnotes. I’m thinking of writing myself a ticket.
Someone reported a stolen laptop at Bass.|Did you find it?|It was in her bag the whole time. She thanked me and asked if I could steal it.
`,
 bus:`
You know the shuttle is free, right?|I know.|Then please tell your friends to stop handing me their résumés.
A student asked me to hold the bus while she finished a thought.|Did you?|It was about Foucault. We’re all living in Hamden now.
I can guess anyone’s major from how they get on the bus.|Really? How?|Econ pushes to the front. English lets everybody else go first, and then writes about it.
Next stop, Science Hill!|Could I have just walked?|Everybody could have walked. That’s between you and your calves.
The app says I’m two minutes away.|But you’re right here.|I know. It’s a lot of pressure.
A kid got on and said, ‘Take me somewhere real.’|Where did you take him?|Stop & Shop. He wept.
Nobody ever talks on this bus.|They’re all wearing headphones.|Half of those aren’t on. I whispered ‘free pizza’ once, and nine heads came up.
`,
 ball:`
What position do you play?|Attack. What about you?|Econ. I’m only here so I can put ‘team captain’ on something.
Intramurals are just for fun, you know.|You’re bleeding.|I’ll have fun when we’re ahead of Pierson.
Do we have a strategy?|Run at the ball.|Okay, but I made eleven slides.
I’m actually a recruited athlete.|For what sport?|Fencing. Do we get the swords at halftime?
Are you any good at this?|No, I’m terrible.|Thank God. I’ve been good at everything since I was six, and I’m exhausted.
That guy on the other team is my TA.|So go easy on him.|He gave me a B+. Get me the ball.
`,
 race:`
I should warn you. I’ve been competing since I was six.|In go-karts?|In college admissions. This is much less violent.
Nice car.|Thanks. Is that one yours?|My parents gave it to me. That’s also where I got the confidence.
What are you going to do if you lose?|Shake your hand. What about you?|Email the Dean.
I modeled this whole race in Excel.|Who wins?|I don’t know. It keeps saying ‘circular reference.’|Those are called laps.
I don’t really care about winning.|Me neither.|I was lying. I’ve never met someone who wasn’t.
Does this go on our transcripts?|No.|Then why is my heart doing this?
`};
const talkDecks=new Map();
for(const [key,lines] of Object.entries(campusChats))campusChats[key]=lines.trim().split('\n').map(row=>row.split('|'));
function drawTopic(kind){
 let deck=talkDecks.get(kind);
 if(!deck){deck={left:[],last:null};talkDecks.set(kind,deck)}
 if(!deck.left.length){
  deck.left=campusChats[kind].slice();
  for(let i=deck.left.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck.left[i],deck.left[j]]=[deck.left[j],deck.left[i]]}
  if(deck.left.at(-1)===deck.last)deck.left.reverse()
 }
 return deck.last=deck.left.pop()
}
// Set this to false to silence everyone met by chance. Roommates, Handsome Dan, the
// president and the dean always talk.
let strangersTalk=true;
const alwaysTalk=['room','dog','president','dean'];
function conversationOptions(){return pairUp(talkersNearby().filter(q=>strangersTalk||alwaysTalk.includes(q.kind)))}
// Two students or diners close together are talking to each other, so the player listens in.
function pairUp(list){
 const result=[],taken=new Set();
 for(const q of list){
  if(taken.has(q))continue;
  const other=(q.kind==='student'||q.kind==='food')&&list.find(o=>o!==q&&!taken.has(o)&&o.kind===q.kind&&Math.hypot(o.v.x-q.v.x,o.v.z-q.v.z)<2.4);
  if(other){taken.add(other);result.push({...q,name:q.kind==='food'?'Two diners':'Two students',other:other.v})}
  else result.push(q)
 }
 return result
}
function talkersNearby(){
 if(!started||duel||duo?.racing)return [];
 if(circuit)return circuit.kind==='cpu'&&!circuit.over?circuit.others.map((_,i)=>({kind:'race',name:'Rival '+(i+1)})):[];
 if(runningNave())return [];
 if(shuttleRiding())return [{kind:'bus',name:'Shuttle driver'}];
 if(mode!==0||sequence||below||inBass||sciAway||player.rooftop||player.h>.85||bkUp||bkRide||peal.inside||smlTier||gilUp)return [];
 if(dorm)return surviving()&&dorm.i===termSave?.home?[{kind:'room',name:'Roommate'}]:[];
 const result=[];
 function add(v,kind,name,limit=3.25,indoors=false){
  if(!v||v.hit||v.wreck)return;
  const d=nearVisitor(v);
  if(!(d<=limit))return;
  if(!indoors)for(let j=1;j<5;j++){
   const x=blend(player.x,v.x,j/5),z=blend(player.z,v.z,j/5);
   if(heightAt(x,z)>1.2||doorBlocks(x,z,.05))return
  }
  result.push({v,kind,name,d})
 }
 if(inMatch()&&bb){
  for(const p of bb.bots)add(bbWorld(p.r,p.f),'ball',p.team>0?'Blue teammate':'Gold opponent',50);
  return result.sort((a,b)=>a.d-b.d)
 }
 const hall=diningHere();
 if(hall)for(const v of hall.guests)add(v,'food','Dining companion',3.5,true);
 if(!hall)for(const m of cast)if(m.when?.())add(m,'student','Reader',2.6,true);
 for(const v of campusPeople())add(v,v.profile?'room':['dog','president','dean'][v.i],v.profile?'Roommate':v.name);
 for(const w of nearPeople)add(w,w.driver?w.c.motor?'rider':'driver':'student',w.driver?w.c.motor?'Motorcyclist':'Driver':'Student');
 for(const q of lifePeople)add(q,'student',q.name);
 for(const s of shopStops)if(s.shopper)add(s.shopper,'shop','Shopper');
 for(const c of ypd.cars)add(c.officer||c,'officer','Yale Police',4);
 for(const r of riders)if(!r.parked)add(r,'rider','Motorcyclist',3.7);
 for(const c of fleet)if(!c.parked&&Math.abs(c.x-player.x)<4)add(c,'driver','Driver',4);
 for(const b of shuttleBuses)if(b.stop)add(b,'bus','Shuttle driver',6);
 return result.sort((a,b)=>a.d-b.d)
}
function showChatButton(){
 const el=$('chatBtn'),options=conversationOptions();
 el.hidden=!options.length;
 if(!el.hidden)el.textContent=(options[0].other?'C · Listen in on ':'C · Talk to ')+options[0].name.replace('Two','two')+(options.length>1?'  +'+(options.length-1):'')
}
function chatNearby(){
 if(menu)return;
 const group=conversationOptions();
 if(!group.length)return strangersTalk&&toast('Walk closer to someone to talk.');
 chatWith(group,0)
}
function chatWith(group,index){
 const {v,kind,name}=group[index],mate=kind==='room';
 for(const w of [v,group[index].other])if(w?.trip)w.trip.wait=Math.max(w.trip.wait,1.6);
 if(v?.route)v.pause=3;
 if(!alwaysTalk.includes(kind))return exchange(group,index);
 if(v&&(kind==='president'||kind==='dean')&&questReady(v.i+1))return questTalk(v.i);
 const first=mate?'suiteReply':'replyOne',back=mate?'suiteBack':'chatDone';
 const [opening,a,replyA,b,replyB]=drawTopic(kind);
 const label=kind==='president'||kind==='dean'?'Made-up character · Just for laughs':kind==='dog'?'Translated from bulldog':'Yale Simulator · Campus conversation';
 const text=line=>kind==='dog'?line:'“'+line+'”';
 const switcher=group.length>1?'<button id="switchNpc" class="wide">Next person · '+group[(index+1)%group.length].name+'</button>':'';
 const bind=()=>{if(group.length>1)$('switchNpc').onclick=()=>chatWith(group,(index+1)%group.length)};
 panel('talk',name,'<small>'+label+'</small><div class="chapter"><p>'+text(opening)+'</p></div><button class="stamp" id="'+first+'">'+a+'</button><button class="stamp" id="replyTwo">'+b+'</button>'+switcher);
 bind();
 function answer(choice,response){
  panel('talk',name,'<small>'+label+'</small><p>'+text(opening)+'</p><div class="youSaid">'+choice+'</div><div class="chapter"><p>'+text(response)+'</p></div><footer><button id="anotherTopic">Keep talking</button><button class="primary" id="'+back+'">See you</button></footer>'+switcher);
  $('anotherTopic').onclick=()=>chatWith(group,index);$(back).onclick=closePanel;bind()
 }
 $(first).onclick=()=>answer(a,replyA);$('replyTwo').onclick=()=>answer(b,replyB)
}
// One line at a time. Alone with someone, the player says every second line.
function exchange(group,index){
 const {kind,name,other}=group[index],lines=drawTopic(kind),next=group[(index+1)%group.length];
 const quote=line=>{
  const [,aside,words]=line.replace(/&/g,'&amp;').match(/^(?:\((.+?)\) )?(.*)$/);
  return (aside?'<i>'+aside+'.</i> ':'')+'“'+words+'”'
 };
 const spoken=(line,i)=>i%2&&!other?'<div class="youSaid">'+quote(line)+'</div>':'<div class="chapter'+(i%2?' second':'')+'"><p>'+quote(line)+'</p></div>';
 function show(count){
  const mine=!other&&count%2===1,done=count>=lines.length;
  panel('talk',name,'<small>'+(other?'Overheard at Yale':'Yale Simulator · Campus conversation')+'</small>'+lines.slice(0,count).map(spoken).join('')+
   (done?'<footer><button id="anotherTopic">'+(other?'Keep listening':'Keep talking')+'</button><button class="primary" id="chatDone">'+(other?'Walk on':'See you')+'</button></footer>'
    :'<button class="stamp" id="replyOne">'+(mine?quote(lines[count]):'…')+'</button><button class="wide" id="chatDone">Walk away</button>')+
   (group.length>1?'<button id="switchNpc" class="wide">Next · '+next.name+'</button>':''));
  // The newest line is at the bottom.
  const body=$('content').parentElement;if(body)body.scrollTop=body.scrollHeight;
  if(done)$('anotherTopic').onclick=()=>chatWith(group,index);
  // After the player's own line, the answer follows at once.
  else $('replyOne').onclick=()=>show(Math.min(lines.length,count+(mine?2:1)));
  $('chatDone').onclick=closePanel;
  if(group.length>1)$('switchNpc').onclick=()=>chatWith(group,(index+1)%group.length)
 }
 show(1)
}
$('chatBtn').onclick=chatNearby;

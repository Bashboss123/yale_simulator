// One application question per major per semester. Format matches academics.js.
const majorCases=[
 [
  ['A cell has plenty of mRNA but its ribosomes stop working. Which step stalls?','Translation','Transcription','DNA replication','Ribosomes read mRNA to build proteins.'],
  ['A heart contains muscle, nerves and connective tissue. Which level does it represent?','An organ','A cell','One tissue','An organ combines several tissues in one structure.'],
  ['Grass stores 10,000 units of energy. If 10% passes at each step, how many units reach the hawk via a rabbit?','100','1,000','10','The rabbit receives 1,000 units. The hawk gets a tenth of that.'],
  ['Chromosomes line up across the center of a dividing cell. What phase do you see?','Metaphase','Prophase','Telophase','Chromosomes line up at the metaphase plate before separating.'],
  ['Two versions of the same gene occupy the same position on paired chromosomes. What are they called?','Alleles','Ribosomes','Organelles','Alleles are alternative versions of a gene.'],
  ['Which shared rank most strongly suggests close kinship?','Genus','Family','Order','Of these three, genus is the narrowest group.'],
  ['Where does most nutrient absorption happen after a slice of pizza?','Small intestine','Esophagus','Stomach','Villi in the small intestine provide a large surface for absorption.'],
  ['Early cleavage increases cell count without increasing total volume. What happens to average cell size?','It falls','It rises','It stays constant','More cells share the same total volume.']
 ],[
  ['On a traditional paint wheel, what cool color sits opposite orange?','Blue','Green','Violet','Blue and orange are complements.'],
  ['A painted tree needs to look less vivid. Which pigment could mute its green?','Red','Yellow','Blue','A small amount of its complement neutralizes the green.'],
  ['Which pair would make the brightest violet?','A red biased toward blue and a blue biased toward red','Orange and green','Green and red','Choosing pigments that lean toward violet avoids dulling the mixture.'],
  ['A poster is clear in color but unreadable in grayscale. What should you change first?','Value contrast','Hue alone','Paper size','Value controls the difference in lightness between the letters and background.'],
  ['You want the dry underpainting to show through a new layer of color. Which technique fits?','Glazing','Opaque impasto','Scraping back to bare canvas','A glaze is a thin transparent layer.'],
  ['Which movement is associated with quick studies of shifting outdoor light?','Impressionism','Cubism','Baroque','Impressionist painters often tried to capture fleeting light.'],
  ['A bowl shrinks 10% in diameter in the kiln. A 10-inch rim ends up at…','9 inches','9.5 inches','11 inches','The loss is one inch.'],
  ['A woodcut prints text backward. How should the lettering be carved?','In mirror image','Upside down only','Exactly as printed','Transferring ink from block to paper reverses left and right.']
 ],[
  ['How many semitones are there from C up to E?','4','3','5','Two whole steps span four semitones.'],
  ['In movable do, do is G. What pitch is re in G major?','A','B','F♯','Re is the second scale degree, a whole step above G.'],
  ['A conductor asks for a gradual change from forte to piano. Which marking fits?','Diminuendo','Crescendo','Accelerando','A diminuendo gradually reduces loudness.'],
  ['A bar of 4/4 has a dotted half note. How many eighth notes fill the rest?','2','1','4','One quarter-note beat remains.'],
  ['At 90 beats per minute, how long do six beats take?','4 seconds','6 seconds','9 seconds','Six beats take six times 60/90 seconds.'],
  ['Which instrument was central to Baroque continuo playing?','Harpsichord','Electric guitar','Saxophone','The harpsichord often supplied the chordal accompaniment.'],
  ['How many distinct chord tones are in a complete seventh chord?','4','3','7','Root, third, fifth and seventh make four chord tones.'],
  ['Where does a sonata typically bring its principal themes back in the home key after development?','Recapitulation','Exposition','Introduction','The recapitulation returns to the home key.']
 ],[
  ['“I had already missed the train.” Which word establishes a first-person narrator?','I','already','train','The narrator refers to themselves directly with I.'],
  ['Which is a complete sentence?','The gate swung open.','When the gate swung open.','An open gate.','The independent clause contains a subject and a finite verb.'],
  ['Which form best describes Hamlet?','Tragedy','Epic poem','Dystopian novel','Hamlet is a stage tragedy.'],
  ['A character makes the irreversible choice that settles the conflict. Which moment is this?','Climax','Exposition','Epilogue','The climax is the decisive turn of the conflict.'],
  ['Your conclusion contradicts your thesis. Which edit should come first?','Revise the argument','Correct punctuation','Format citations','Resolve the structure of the argument before polishing it.'],
  ['Which writer published novels in the twentieth century?','Virginia Woolf','Jane Austen','Geoffrey Chaucer','Woolf was a modernist writer.'],
  ['A sonnet has three quatrains and a couplet. How many lines is that?','14','12','16','Three groups of four plus two make fourteen.'],
  ['A modern novel echoes an ancient epic through its plot. What relationship does this illustrate?','Intertextuality','Onomatopoeia','Alliteration','Intertextuality describes the links between texts.']
 ],[
  ['A poll gets 12 responses from 50 invitations. What is the response rate?','24%','12%','38%','12 divided by 50 equals 0.24.'],
  ['What is the median of −3, −1, 0 and 2?','−0.5','−1','0','Average the two middle values, −1 and 0.'],
  ['A club admits one in eight applicants. How many offers would you expect from 240 applications?','30','24','20','Divide 240 by eight.'],
  ['A fair coin lands heads twice in a row. What is the chance of a third head?','50%','12.5%','25%','Independent flips are unaffected by earlier results.'],
  ['The average of four scores is 6. A fifth score of 16 arrives. What is the new average?','8','10','11','The sum is now 40 across five observations.'],
  ['Two independent buses each have a 1/3 chance of delay. What is the chance at least one is late?','5/9','2/3','1/9','Subtract the chance both are on time, 4/9, from one.'],
  ['Attendance rises from 20% to 25%. What is the relative increase?','25%','5%','20%','Five percentage points divided by the initial 20% gives a quarter.'],
  ['Only regular gym visitors were surveyed about campus exercise. What most threatens the estimate?','Selection bias','Rounding error','Too many decimal places','Students who rarely exercise are less likely to be sampled.']
 ]
];
function majorQuestion(){return majorCases[termSave.major][termSave.results.length]}

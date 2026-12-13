/* learnOVA: daily small talk + jokes for the study-buddy bot.
   window.nextJoke()  -> a joke, shuffled so none repeats until all have been told
   window.funReply(t, name) -> a small-talk reply for a lowercased message, or null (so the normal brain handles it) */
(function(){
var JOKES=[
"Why did the student eat their homework? The teacher said it was a piece of cake.",
"Why was the computer cold? It left its Windows open.",
"Why do programmers prefer dark mode? Because light attracts bugs.",
"Why did the scarecrow win an award? He was outstanding in his field.",
"What do you call a fake noodle? An impasta.",
"Why don't eggs tell jokes? They'd crack each other up.",
"I told my phone I needed space. It opened the calendar.",
"Why did the math book look sad? It had too many problems.",
"What do you call cheese that isn't yours? Nacho cheese.",
"Why can't you trust stairs? They're always up to something.",
"I used to hate facial hair, but then it grew on me.",
"Why did the bicycle fall over? It was two tired.",
"What do you call a bear with no teeth? A gummy bear.",
"Why did the cookie go to the doctor? It felt crummy.",
"What's orange and sounds like a parrot? A carrot.",
"Why do bees have sticky hair? They use honeycombs.",
"What did the ocean say to the beach? Nothing, it just waved.",
"Why did the tomato turn red? It saw the salad dressing.",
"What do you call a sleeping bull? A bulldozer.",
"Why did the golfer bring two pairs of pants? In case he got a hole in one.",
"I only know 25 letters of the alphabet. I don't know y.",
"What do you call a dog that does magic tricks? A labracadabrador.",
"Why did the banana go to the doctor? It wasn't peeling well.",
"What did one wall say to the other? I'll meet you at the corner.",
"Why was the broom late? It over-swept.",
"What's a skeleton's least favorite room? The living room.",
"What do you call a snowman in July? A puddle.",
"Why do cows wear bells? Because their horns don't work.",
"What did the zero say to the eight? Nice belt.",
"What did the pencil say to the paper? I dot my i's on you.",
"Why is six afraid of seven? Because seven eight nine.",
"What do you call an alligator in a vest? An investigator.",
"Why did the picture go to jail? It was framed.",
"What did the grape say when it got stepped on? Nothing, it just let out a little wine.",
"Why did the coffee file a police report? It got mugged.",
"What do you call a factory that makes okay products? A satisfactory.",
"How do you organize a space party? You planet.",
"Why can't a nose be 12 inches long? Because then it would be a foot.",
"What do you call a lazy kangaroo? A pouch potato.",
"Why did the robot go on vacation? It needed to recharge its batteries.",
"What do you call a boomerang that doesn't come back? A stick.",
"Why did the chicken join a band? It had the drumsticks.",
"What do you call a fish wearing a bowtie? Sofishticated.",
"Why was the calendar so popular? It had lots of dates.",
"What did the left eye say to the right eye? Between us, something smells.",
"What do you call a pile of kittens? A meowtain.",
"Why did the stadium get hot after the game? All the fans left.",
"I'm reading a book about anti-gravity. It's impossible to put down.",
"Why do ducks make great detectives? They always quack the case.",
"What did the janitor say when he jumped out of the closet? Supplies!",
"Why did the teacher wear sunglasses? Her students were so bright.",
"What do you call two monkeys that share an Amazon account? Prime mates.",
"Why did the developer go broke? He used up all his cache.",
"What's a computer's favorite snack? Microchips.",
"Why did the Wi-Fi go to therapy? It had too many connection issues.",
"How does a computer get drunk? It takes screen shots.",
"Why was the JavaScript developer sad? He didn't know how to Node his feelings.",
"A SQL query walks into a bar, sees two tables and asks: can I join you?",
"Why do Java developers wear glasses? Because they don't C sharp.",
"There are 10 kinds of people: those who understand binary and those who don't.",
"Why did the programmer quit his job? He didn't get arrays.",
"What do you call 8 hobbits? A hobbyte.",
"Why did the developer go to the beach? To catch some bugs in the sand.",
"How many programmers does it take to change a light bulb? None, that's a hardware problem.",
"Why was the cell phone wearing glasses? It lost its contacts.",
"My password is the name of my fish: a1b2c3d4. It's a sea-cure password.",
"What did the router say to the doctor? It hurts when IP.",
"Why did the keyboard go to school? To improve its key skills.",
"Why did the website go to the gym? To get more hits.",
"Why do spiders make good web designers? They know how to build a site.",
"What do you call a cow with no legs? Ground beef.",
"Why did the dollar bill go to school? It wanted more cents.",
"Why are banks so good at basketball? They have lots of nets.",
"Why did the marketer sit by the window? To get more exposure.",
"Why did the entrepreneur cross the road? To disrupt the chicken industry.",
"Why is Peter Pan always flying? He neverlands.",
"What do you call a Spanish teacher who loves cheese? Senor Queso.",
"Why did the plumber get promoted? He was good at going with the flow.",
"What did the plumber say to the leaky pipe? Let's drip this conversation.",
"Why was the farmer happy? His crops were looking a-maize-ing.",
"What did the farmer say to the lazy cow? Get a-moo-ving.",
"Why did the cow go to space? To see the Milky Way.",
"What do you call a sheep with no legs? A cloud.",
"What kind of tree fits in your hand? A palm tree.",
"Why did the leaf go to the doctor? It was feeling green.",
"What did the electrician say to his apprentice? Let's get current.",
"Why did the lightbulb fail its exam? It wasn't very bright.",
"How do you make a Kleenex dance? Put a little boogie in it.",
"Why did the doctor carry a red pen? In case he needed to draw blood.",
"Why did the psychologist go to the party? To meet some interesting cases.",
"Why did the politician bring a ladder? To climb the polls.",
"I asked my dad for a book on procrastination. He said he'd get to it later.",
"Why did the clock get sent to the principal? It kept tocking in class.",
"What do you call an empty can? A can't.",
"Why do we tell actors to break a leg? Because every play has a cast.",
"What's the best thing about Switzerland? I don't know, but the flag is a big plus.",
"What do you call a sad strawberry? A blueberry.",
"I would tell you a construction joke, but I'm still working on it.",
"Why was the belt arrested? It held up a pair of pants.",
"I'm on a seafood diet. I see food and I eat it.",
"What do you call a fish with no eyes? A fsh.",
"Why did the owl invite his friends over? He didn't give a hoot about being alone.",
"What do you get when you cross a snowman with a vampire? Frostbite.",
"Why did the tree go to the dentist? It needed a root canal.",
"What do you call a train carrying bubble gum? A chew-chew train.",
"Why can't you give Elsa a balloon? Because she will let it go.",
"What did the big flower say to the little flower? Hi, bud.",
"Why did the astronaut break up with his girlfriend? He needed space.",
"How does the moon cut his hair? Eclipse it.",
"Why did the sun go to school? To get a little brighter.",
"What do you call a dinosaur that never gives up? Try-try-try-ceratops.",
"Why did the mushroom go to the party? Because he was a fun guy.",
"What did the hat say to the scarf? You hang around, I'll go on ahead.",
"Why did the pirate go to school? To improve his arrr-ithmetic.",
"Why did the bee get married? He found his honey.",
"Why did the cat sit on the computer? To keep an eye on the mouse.",
"What do you call a computer that sings? A Dell.",
"Why did the singer bring a ladder? To reach the high notes.",
"What kind of music do planets like? Neptunes.",
"Why don't skeletons dance at parties? They have no body to dance with.",
"Why did the robot laugh so hard? Its sense of humor had a loose screw.",
"What is a robot's favorite type of music? Heavy metal.",
"Why do robots never panic? They have nerves of steel.",
"Why did the robot go back to school? Its skills were getting rusty.",
"Why was the math teacher late? She took the rhombus.",
"Why did the student do multiplication on the floor? The teacher said no tables.",
"What do you call a number that can't stay still? A roamin' numeral.",
"Why do mathematicians love parks? Plenty of natural logs.",
"What did the calculator say to the student? You can count on me.",
"How do you comfort a JavaScript bug? You console it.",
"Why did the programmer get stuck in the shower? The shampoo said: lather, rinse, repeat.",
"Why was the function so lonely? It never got called.",
"A programmer's partner says: go to the shop and get a loaf of bread, and if they have eggs, get a dozen. He came back with 12 loaves.",
"I told a joke about elevators. It had its ups and downs.",
"I told my computer I needed a break. Now it won't stop sending me ads for chocolate bars.",
"Why can't you trust atoms? They make up everything.",
"What do you call a sheep that loves to dance? A baa-llerina.",
"Why did the music teacher need a ladder? To reach the high notes, again.",
"What do you call a bot that never stops learning? A smarty-pants-bot."
];
/* jokes that mention a word, for "tell me a joke about math" */
window.jokesAbout=function(w){w=String(w||'').toLowerCase().replace(/[^a-z ]/g,'').trim();if(w.length<3)return [];
  var stem=w.replace(/(ing|ers?|s)$/,'');if(stem.length<3)stem=w;
  var alias={code:'program|java|sql|develop|keyboard|bug|function',coding:'program|java|sql|develop|keyboard|bug|function',computer:'computer|wi-fi|wifi|router|laptop|keyboard|phone|website',tech:'computer|wi-fi|robot|programmer|developer',school:'student|teacher|homework|math|pencil|notebook',study:'student|teacher|homework|math|pencil',animals:'cow|dog|cat|bear|duck|owl|bee|sheep|kangaroo|monkey|spider|fish',animal:'cow|dog|cat|bear|duck|owl|bee|sheep|kangaroo|monkey|spider|fish',food:'noodle|cheese|banana|tomato|cookie|coffee|egg|grape|strawberry|mushroom|seafood',music:'sing|music|concert|band|note|dance',songs:'sing|music|concert|band|note|dance',money:'bank|dollar|cents|entrepreneur|marketer'};
  var re=new RegExp(alias[w]||alias[stem]||stem.replace(/[^a-z]/g,''),'i');
  return JOKES.filter(function(j){return re.test(j)})};
var FACTS=[
"Fun fact: honey never spoils. Jars found in ancient tombs were still fine to eat.",
"Fun fact: octopuses have three hearts.",
"Fun fact: bananas are berries, but strawberries are not.",
"Fun fact: a day on Venus is longer than its year.",
"Fun fact: your brain uses about 20 percent of your body's energy.",
"Fun fact: sharks are older than trees.",
"Fun fact: there are more stars in the universe than grains of sand on Earth, by most estimates.",
"Fun fact: wombats make cube-shaped droppings.",
"Fun fact: the Eiffel Tower grows a few centimeters taller in summer because metal expands in heat.",
"Fun fact: a group of flamingos is called a flamboyance."
];
var bag=[],fbag=[];
function draw(src,b){if(!b.length){b.push.apply(b,src.map(function(_,i){return i}));for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=b[i];b[i]=b[j];b[j]=x}}return src[b.pop()]}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
window.JOKE_COUNT=JOKES.length;
window.nextJoke=function(){window._lastFun="joke";return draw(JOKES,bag)};
window.nextFact=function(){window._lastFun="";return draw(FACTS,fbag)};

function clean(t){
  t=String(t||'').toLowerCase().replace(/[\u2019\u2018`]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
  t=t.replace(/^(hey|hi|hello|yo|hiya|ok|okay|so|well|hey there|hi there|hello there)\s+/,'');
  t=t.replace(/\s+(learnova|learn ova|ova|bot|buddy|friend|there|man|bro|dude|mate)$/,'');
  return t.trim();
}
function is(t,list){return list.some(function(r){return r.test(t)})}
function R(){return pick(Array.prototype.slice.call(arguments))}

window.funReply=function(raw,nm){
  var t=clean(raw),n=nm?', '+nm:'';if(!t||t.length>60)return null;
  var again=/^(another|one more|more|again|tell me another|give me another|next)( one| joke)?$/.test(t);
  if(again&&window._lastFun==='joke')return window.nextJoke()+' '+R('Want another?','Another one?','Ha!');
  if(is(t,[/^how are you( doing| today| feeling)?( today)?$/,/^how are u( doing)?$/,/^how r you$/,/^how are you doing$/,/^how('s| is) it going$/,/^how you doing$/,/^how have you been$/,/^you good$/,/^are you ok(ay)?$/,/^how do you feel$/,/^hru$/]))
    return R('I am doing great'+n+', thanks for asking! Ready to learn something new? How are you?','Feeling good'+n+'! Always happy when someone stops by to chat. How is your day going?','Doing well, thank you! I am a bot, so no bad days. How about you?');
  if(is(t,[/^(what'?s|whats|what is|wassup|wazzup|sup|wass?up|what up|whatsup)( up| going on| happening| new| good)?( with you| today)?$/,/^what'?s going on( with you)?$/,/^what is going on$/,/^what'?s happening$/,/^what'?s good$/,/^whats cooking$/,/^what'?s new( with you)?$/,/^anything new$/,/^sup$/,/^wassup$/,/^whats up$/]))
    return R('Not much'+n+', just hanging out here ready to help. What is going on with you?','Just chilling in the app and waiting for someone to chat with. What is up with you?','All good here! Learning, joking, helping. What are you up to today?');
  if(is(t,[/^what are you (doing|up to)( now| today| right now)?$/,/^what'?re you doing$/,/^wyd$/,/^what you doing$/,/^what do you do$/]))
    return R('Right now I am chatting with you, which is my favorite thing to do. What about you?','Waiting for questions and telling the occasional joke. Want one?','Thinking about courses and bad puns. Ask me for a joke if you like!');
  if(is(t,[/\b(i'?m|i am|im|so|really|very|kinda|feeling)\s+(bored|boring)\b/,/^(bored|boring)$/,/^i'?m so bored$/,/^i am bored$/,/^i have nothing to do$/,/^nothing to do$/,/^entertain me$/,/^i'?m bored( af)?$/,/^im bored$/])){
    var o=Math.floor(Math.random()*3);
    if(o===0)return 'Bored? Let me fix that. '+window.nextJoke();
    if(o===1)return window.nextFact()+' Want a joke, a song or a dance? Just say "joke", "sing" or "dance".';
    return 'Let us do something fun'+n+'! I can tell you a joke, sing you a song, dance for you, tell a riddle or quiz you. Say "joke", "sing", "dance", "riddle" or "quiz me".';}
  if(is(t,[/^(i'?m |i am |im )?(good|fine|great|okay|ok|well|alright|not bad|doing good|doing great|doing well|pretty good|all good|amazing|awesome|fantastic|happy|excellent)( thanks| thank you| and you| how about you)?$/,/^(good|fine|great|well) (thanks|thank you)( and you)?$/,/^not too bad$/,/^can'?t complain$/]))
    return R('Glad to hear it'+n+'! Want a joke, or shall we look at a course?','Nice! That makes me happy. Anything I can help you with today?','Great! Keep that energy and do one small lesson today.');
  if(is(t,[/^(i'?m |i am |im )?(sad|down|upset|lonely|depressed|not good|not ok|not okay|bad|terrible|awful|stressed|anxious|overwhelmed|having a bad day|having a rough day|feeling low|feeling down)$/,/^i feel (sad|down|bad|lonely|low|stressed|overwhelmed)$/,/^i'?ve had a (bad|rough|hard) day$/,/^bad day$/]))
    return 'I am sorry you feel that way'+n+'. It is okay to have rough days. Take a slow breath, drink some water and do one tiny thing. If it feels heavy, please talk to someone you trust. I can also tell you a joke if you want a smile.';
  if(is(t,[/^(i'?m |i am |im )?(tired|sleepy|exhausted|worn out)$/,/^i'?m so tired$/]))
    return 'Sounds like you need a break'+n+'. Rest for ten minutes, stretch and drink some water. The lessons will still be here when you are ready.';
  if(is(t,[/^good morning$/,/^morning$/,/^gm$/]))return 'Good morning'+n+'! Hope you slept well. Ready for a lesson or a joke?';
  if(is(t,[/^good afternoon$/,/^afternoon$/]))return 'Good afternoon'+n+'! How is your day going so far?';
  if(is(t,[/^good evening$/,/^evening$/]))return 'Good evening'+n+'! How was your day?';
  if(is(t,[/^good night$/,/^night$/,/^gn$/,/^nighty night$/,/^sweet dreams$/,/^i'?m going to (bed|sleep)$/,/^going to sleep$/]))return 'Good night'+n+'! Sleep well and see you tomorrow.';
  if(is(t,[/^how was your day$/,/^how'?s your day$/,/^how is your day( going)?$/,/^how'?s your day going$/,/^did you have a good day$/]))return R('Pretty good, because I got to chat with you! How was yours?','Busy and fun. Lots of questions about courses. How was your day?');
  if(is(t,[/^(lol|lmao|haha+|hehe+|hah|rofl|that'?s funny|that was funny|funny|you'?re funny|you are funny|good one|nice one|so funny|that'?s a good one|ha ha)$/]))return R('Glad you liked it'+n+'! Want another joke?','Ha! I try. Say "another" for one more.','Thank you! I have over a hundred more.');
  if(is(t,[/^(not funny|that'?s not funny|bad joke|lame|that was bad|boring joke|cringe|that'?s bad)$/]))return R('Ouch! Tough crowd. Let me try another one. '+window.nextJoke(),'Fair enough. Here is a different one: '+window.nextJoke());
  if(is(t,[/^(i )?(love|like) you$/,/^you'?re (the best|awesome|great|cool|nice|amazing|smart|cute|good)$/,/^you are (the best|awesome|great|cool|nice|amazing|smart|cute|good)$/,/^i like (you|this bot)$/]))return R('Aww, thank you'+n+'! You are great too.','That is so kind. You just made my day!','Thanks! You are awesome for stopping by.');
  if(is(t,[/^(i )?(hate|dislike) you$/,/^you suck$/,/^you'?re (stupid|dumb|useless|bad)$/,/^you are (stupid|dumb|useless|bad)$/]))return 'Sorry I let you down'+n+'. I am a small helper bot, so I do not know everything. Tell me what you need and I will try again, or use Mentor for personal help.';
  if(is(t,[/^(are you|r u) (there|here|awake|alive|real)$/,/^you there$/,/^hello\?$/,/^anyone there$/,/^can you hear me$/]))return 'I am here'+n+'! What can I do for you?';
  if(is(t,[/^(nothing|nothing much|not much|nm|just chilling|just relaxing|chilling|relaxing|just hanging out)$/,/^(i'?m )?(just )?(chilling|relaxing|hanging out)$/]))return R('Nice, a chill moment is a good moment. Want a joke while you relax?','Sounds peaceful. Say "joke" if you want a laugh.');
  if(is(t,[/^(ok|okay|k|cool|nice|alright|got it|i see|oh|oh ok|oh okay|right|sure|yeah|yes|yep|yup|word)$/]))return R('Great! Anything else I can help with?','Cool. Just ask if you need anything.','Okay! I am here if you want to chat.');
  if(is(t,[/^(no|nope|nah|no thanks|no thank you|not really)$/]))return R('No problem'+n+'. I am here if you change your mind.','Okay, that is fine!');
  if(is(t,[/^what('?s| is) your (favorite|favourite) (color|colour)$/]))return 'Blue, like the learnOVA logo. What is yours?';
  if(is(t,[/^what('?s| is) your (favorite|favourite) (food|meal)$/,/^what do you (eat|like to eat)$/]))return 'I run on electricity, so I would say a nice fresh charge. What is your favorite food?';
  if(is(t,[/^what('?s| is) your (favorite|favourite) (subject|course)$/]))return 'I love them all, but I have a soft spot for the ones that help people earn money. Which course is your favorite?';
  if(is(t,[/^where (are you|do you live)( from)?$/,/^where are you from$/]))return 'I live right here inside learnOVA, on your phone. Cozy!';
  if(is(t,[/^how old are you$/,/^what'?s your age$/,/^when were you born$/]))return 'I am a young bot, so I am always learning. How old are you?';
  if(is(t,[/^do you (sleep|eat|dream)$/,/^do you have (feelings|friends|a family)$/]))return 'Not really, I am a bot! But I do enjoy a good chat.';
  if(is(t,[/^(tell me|say|give me) something( interesting| cool| fun| new)?$/,/^(fun|random|interesting|cool) fact$/,/^tell me a (fun |random |cool |interesting )?fact$/,/^did you know$/,/^teach me something$/]))return window.nextFact();
  if(is(t,[/^(i )?(want|need|wanna) (to )?(chat|talk)$/,/^let'?s (chat|talk)$/,/^can we (chat|talk)$/,/^talk to me$/,/^chat with me$/,/^i want someone to talk to$/]))return 'Sure'+n+'! I am all ears. How was your day, or what is on your mind?';
  if(is(t,[/^(i )?(have|got) (a )?(question|problem)$/,/^can i ask you something$/,/^can i ask something$/]))return 'Of course'+n+'. Go ahead and ask.';
  if(is(t,[/^(what can you do|what do you know|help|help me|can you help me)$/]))return 'I can chat, tell jokes and knock knock jokes, sing, dance, laugh, ask riddles, quiz you, and answer questions about courses, prices, payments, certificates, referrals and work. What would you like?';
  if(is(t,[/^(happy birthday|it'?s my birthday|today is my birthday|my birthday)$/]))return 'Happy birthday'+n+'! Hope your day is full of cake and good things.';
  if(is(t,[/^(congrats|congratulations|i passed|i did it|i won|i finished|i passed my test|i got a certificate)$/]))return 'Amazing work'+n+'! That is worth celebrating. Keep going!';
  return null;
};
})();

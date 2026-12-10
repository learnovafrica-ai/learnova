/* learnOVA Library: extra scenes for the stories and extra chapters for the books. Loads after library-data.js.
   X[id] = [[paragraphIndexToInsertBefore, text], ...]  (stories and book chapters)
   NEWCH[id] = a new final chapter for a book */
(function(){
var LIB=window.LIB;if(!LIB)return;
var S={
s1:[[5,"The next two days were the longest of Amara's life. She checked the ants at dawn and the frogs at dusk. Her mouth went dry every time a cloud drifted over and then drifted away. Her grandmother brought tea and said nothing, which was her way of being proud and worried at once."],
    [7,"In later years, travellers stopped to ask about the board by the well. Amara, grown now, would hand each of them a stub of chalk. \"Add one thing you noticed today,\" she would say. Most laughed, then did it, and walked on a little more watchful than before."]],
s2:[[5,"Before she went looking for Kelechi, Zainab sat alone and sorted what she knew. She compared the handwriting on the sticky note with the board, the register and the class notices. Only one hand matched: Mr. Okoye's. Whoever had the book had not stolen it. The teacher himself had set something in motion."],
    [7,"That evening Zainab and Mr. Okoye pinned a new sheet above the shelf, with columns for names, dates and titles. Within a week the whole class was using it, and no book went missing again."]],
s3:[[6,"While the probe slept, Pip read its logs. It had mapped forty-one moons and a ring of ice before its power failed, and nobody had ever opened the files. Pip copied every one, carefully, as if handling something that might break. \"You did good work,\" it told the sleeping machine."],
    [7,"In the evenings Pip taught the probe the routines of the station. The probe was slow but eager, and its small lamp blinked whenever Pip told a joke, though neither of them was sure why."]],
s4:[[6,"Word spread through the market. Customers who had ignored Segun now stopped to ask questions, and he answered each one plainly: how old the goat was, what it ate, how it behaved. Honest answers, he found, were easier to give than clever ones."],
    [7,"Mama Ngozi would not take money for her advice. So Segun carried her sacks to the stall every morning for a month, and the two of them agreed that the best deals are the ones where everybody goes home glad."]],
s5:[[4,"There were setbacks. A formula that worked on Monday broke on Tuesday, and Daniel stared at the screen with burning eyes. He wrote the error on a sticky note, slept, and fixed it the next morning in four minutes. Tired minds, he learned, make small problems look huge."],
    [6,"On Saturdays he ran a free spreadsheet hour at the library for anyone who asked. Some weeks only two people came. He did not mind. Teaching, he found, made his own lessons stick even better."]],
s6:[[6,"The first foggy night alone was the hardest. The wind pulled at his coat, and strange shapes moved among the trees. Tomas whispered the things the old woman had taught him: trim the wick, polish the glass, keep the flame low and steady. By the end his hands had stopped shaking, and the blue light stood firm against the dark."],
    [7,"Years later the old woman's cottage stood empty, but the lantern still burned. Other children began to ask what Tomas did each evening, and he taught the brave and patient ones how to keep the secret."]],
s7:[[4,"On the first day of digging, Musa's back ached and Kofi's hands blistered, and each wondered whether the other would quit. Neither did. They shared a flask of water and a joke about being thieves with shovels, and the work felt lighter."],
    [6,"The tree grew slowly. Years later, children played in its shade beside the well and never knew there had been a time of secrets. They only knew that two old farmers sat there each evening, arguing happily about the weather."]],
s8:[[4,"Along the way a dog barked from a dark yard and Nia's heart jumped. The boy, whose name was Chidi, only whistled and kept pushing the bicycle. \"He barks at everyone,\" he said. \"Walk steady and he loses interest.\" Nia noticed she was breathing slower. Calm, she realised, can be shared like biscuits."],
    [6,"At home her mother had kept the soup warm. Nia told the whole story twice, and by the second time she was laughing about the dog. The next morning she wrote a list on the fridge: charger, torch, bus times, a number to call. A good plan is just a story you write before it happens."]]
};
var CH={b3:{1:[[3,"One evening the wind howled through the slats and the great wheel shivered. Ilya sat on the cold floor in a blanket and sketched the movement by lantern light. He realised the clock was not a pile of parts but a conversation between them, and a fault in one voice changed what all the others said."]],
            2:[[3,"Dana began leaving a flower on the lowest step each morning. It made no sense to Ilya, but it made him smile, and smiling steadied his hands. On the hardest day, when two new faults appeared at once, he looked at the flower, took a deep breath and added one last item to his list: be patient with yourself."]]}};
var NEWCH={
b1:{t:'5. Your First Month Plan',body:["Now put it together. On the first day of the month, write your income at the top of a page. Subtract your fixed costs first: rent, transport, food, airtime and school fees. What is left is yours to plan.","Give every remaining coin a job. Put a small amount into savings before you spend anything else, even if it is only one percent. Then set a limit for wants, so that fun is planned and guilt-free.","Every Sunday, spend ten minutes checking the page. Tick what went well, circle what surprised you, and adjust the next week. Do this for four weeks and you will know your money better than most people ever do. A budget is not a punishment. It is a plan that gets smarter each time you use it."]},
b2:{t:'5. Your Weekly Learning Plan',body:["Pick one skill and one small goal for this week, such as writing one paragraph or solving five problems. Put it in your calendar the way you would a meeting.","Use three short sessions instead of one long one. In each, learn something new for ten minutes, test yourself for ten, and spend five minutes writing down what you will do next time.","At the end of the week, teach a friend or a family member what you learned. If they understand, you have learned it. If they do not, you have found exactly what to study next. Repeat for a month, then compare your first day with your last."]}};
function ins(arr,list){list.slice().sort(function(a,b){return b[0]-a[0]}).forEach(function(x){arr.splice(Math.min(x[0],arr.length),0,x[1])})}
function words(a){return a.join(' ').split(/\s+/).length}
LIB.items.forEach(function(i){
  var before=i.kind==='book'?i.chapters.reduce(function(n,c){return n+words(c.body)},0):words(i.body);
  if(i.kind==='story'&&S[i.id])ins(i.body,S[i.id]);
  if(i.kind==='book'){
    var cm=CH[i.id];if(cm)Object.keys(cm).forEach(function(k){ins(i.chapters[+k].body,cm[k])});
    if(NEWCH[i.id])i.chapters.push(NEWCH[i.id])}
  var after=i.kind==='book'?i.chapters.reduce(function(n,c){return n+words(c.body)},0):words(i.body);
  i.mins=(i.mins||3)+Math.max(1,Math.round((after-before)/85))});
})();

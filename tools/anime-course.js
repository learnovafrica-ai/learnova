/* Course 35: Anime Creation. Each row: [title, lesson text, quiz stem, correct answer, wrong, wrong].
   A row whose text starts with "@" is a hands-on activity. Lesson text lives in anime-lessons-1.js (levels 1-2) and anime-lessons-2.js (levels 3-4).
   Tool names, sites and licences are real but terms, fees and eligibility change, so lessons tell learners to check current terms. Not legal or financial advice. */
var O=require('./anime-course-old.js').levels,N=require('./anime-lessons-new.js');
function o(l,i){return O[l][i].slice()}
function intro(row,form,goal,what){row[1]='<br><b>About this level</b><br><i>'+form+'.</i> '+goal+'<br><b>What you will do:</b> '+what+row[1];return row}
module.exports={
id:35,t:'Anime Creation: Make and Share Your Own Anime',c:'Creative',p:23,o:30,e:'',bg:'#d6336c',m:'40 illustrated topics · 4 levels',
levels:[
/* Level 1 = Onboarding: expectations, tools ready, a quick win */
[
intro(N.welcome.slice(),'Form 1: Onboarding','Set expectations, get your tools ready and finish a quick 10 minute win so you build momentum straight away.','Learn how the course works, make a moving drawing, install free tools, build a routine and write your roadmap.'),
N.win.slice(),
o(0,0),o(0,1),o(0,2),
N.setup.slice(),
o(0,7),o(0,8),
N.routine.slice(),
N.roadmap.slice()
],
/* Level 2 = Foundations and Setup: only the core concepts and setup needed to do the work */
[
intro(o(0,6),'Form 2: Foundations and Setup','Cover only the core concepts and setup you need to do the work. Academic extras are skipped.','Find your idea, learn faces, poses and colour, design a character, write a short script, plan shots and set up a project template.'),
o(0,3),o(0,4),o(0,5),o(0,9),
o(1,0),o(1,1),o(1,2),o(1,3),
N.template.slice()
],
/* Level 3 = Core Execution: step by step through the main workflow and a real project */
[
intro(o(2,5),'Form 3: Core Execution','Walk step by step through the main workflow of a real project, from plan to finished pilot.','Plan, build backgrounds, animate movement and acting, add sound and voices, edit, and finish a 30 to 60 second pilot.'),
o(1,4),o(1,5),o(1,6),o(1,8),o(1,9),
o(2,0),o(2,1),o(2,2),o(2,9)
],
/* Level 4 = Proof, Troubleshooting and Next Steps: common mistakes, portfolio piece, apply or earn */
[
intro(N.mistakes.slice(),'Form 4: Proof, Troubleshooting and Next Steps','Review common mistakes, fix problems, finalise a portfolio piece and show how to apply or earn from the skill.','Review your film, fix picture, sound and file problems, stay safe with licences, share it, grow an audience and plan your next 90 days.'),
N.fixpic.slice(),N.fixsound.slice(),
o(2,7),o(2,4),
N.portfolio.slice(),
o(3,0),o(3,1),o(3,5),
N.next.slice()
]
],
sources:[
["Blender: official tutorials","https://www.blender.org/support/tutorials/"],
["Krita: official manual","https://docs.krita.org/en/"],
["OpenToonz: free 2D animation software","https://opentoonz.github.io/e/"],
["Creative Commons: licence types","https://creativecommons.org/share-your-work/cclicenses/"],
["Poly Haven: free 3D assets and licence","https://polyhaven.com/license"]
]};

(function(){var B=require('./anime-lessons-1.js').concat(require('./anime-lessons-2.js'));
/* old rows get their lesson text from the old files; rows already carrying text (new rows) are left alone */
O.forEach(function(L,l){L.forEach(function(r,i){if(!r[1])r[1]=B[l][i]})});
})();

/* Course 35: Anime Creation. Each row: [title, lesson text, quiz stem, correct answer, wrong, wrong].
   A row whose text starts with "@" is a hands-on activity. Lesson text lives in anime-lessons-1.js (levels 1-2) and anime-lessons-2.js (levels 3-4).
   Tool names, sites and licences are real but terms, fees and eligibility change, so lessons tell learners to check current terms. Not legal or financial advice. */
module.exports={
id:35,t:'Anime Creation: Make and Share Your Own Anime',c:'Creative',p:23,o:30,e:'',bg:'#d6336c',m:'40 illustrated topics · 4 levels',
levels:[
[
["What anime is and how it is made","","The usual order of making an anime is","Idea, script, storyboard, drawing and animation, then sound and editing","Sound first, then the idea","Editing first, then drawing"],
["The anime look and limited animation","","Limited animation means","Using fewer drawings and tricks such as holds and pans to save time","Drawing every frame twice","Never moving the camera"],
["Your free starter software kit","","Which program is free and open source for 3D and 2D animation","Blender","A cracked copy of paid software","A watermark remover website"],
["Drawing anime faces and heads","","A reliable way to start drawing a head is","A circle with guide lines, then place the features on the guides","Placing the features anywhere at random","Starting with the hair details only"],
["Poses and gesture drawing","","Gesture drawing is","Quick, loose drawings that capture the flow of a pose","Slow detailed shading of the hair","Tracing a finished page"],
["Line, colour and cel shading","","Cel shading uses","Flat colours with one or two hard-edged shadow shapes","Only soft blurry gradients","No colour at all"],
["Finding your story idea","","A logline is","A one or two sentence summary of who wants what and what stands in the way","The list of credits","A kind of paintbrush"],
["Free ways to learn","","A good free place to learn a tool is","Its official manual and tutorials","A random file-sharing site","Only paid courses"],
["Working on a small budget","","To start with little money you can","Draw on paper and photograph it, or use a mouse before buying a tablet","Buy the most expensive computer first","Wait until you can afford everything"],
["Your character sheet","","A character sheet usually shows","Front, side and back views with expressions and colours","Only the character's name","A finished episode"]
],
[
["Writing a short anime script","","A short film script should","Have one clear goal and a simple beginning, middle and end","Hold ten plots in two minutes","Have no characters"],
["Characters people remember","","A strong character has","A want, a flaw and a design that reads in silhouette","Only a cool costume","The same personality as every other character"],
["Storyboards and animatics","","A storyboard is","A sequence of small drawings that plans each shot","The finished coloured film","A music track"],
["Shots, camera and composition","","A close-up is used to","Show detail or emotion on a face or object","Show a whole city only","Hide the character"],
["Backgrounds on a budget","","Before using a photo or 3D asset in your film, check","Its licence","Only its file size","Only its colour"],
["Timing, spacing and the 12 principles","","Animating on twos means","Using one drawing for every two frames","Using two drawings in every frame","Drawing only two frames in total"],
["Walk cycles and simple movement","","A walk cycle is","A short loop of drawings that repeats to show walking","A path in a park","A type of camera lens"],
["Time-saving animation tricks","","A cheap way to add motion to a still drawing is","A camera pan or parallax move","Redrawing the whole scene 24 times","Deleting the drawing"],
["Acting and lip sync","","Simple lip sync often uses","A few mouth shapes matched to the main sounds","A new face for every letter","No mouth at all"],
["Your 5 second animation","","A good first animation is","Short, simple and finished","Long, complex and abandoned","Made without any planning"]
],
[
["Music and sound design","","With Creative Commons music you must","Follow the licence terms, which may include credit","Ignore the licence","Pay the artist twice"],
["Recording voices cheaply","","To get cleaner voice recordings, record","In a quiet, soft room such as a bedroom with blankets around","Next to a running fan","In an empty tiled bathroom"],
["Editing and compositing","","Compositing means","Combining layers such as characters, backgrounds and effects into final shots","Deleting all your layers","Printing the film on paper"],
["Using 3D to help your 2D","","Blender can help an anime project by","Making backgrounds, props or camera moves you then style to match your 2D art","Writing the story for you","Only editing audio"],
["Using helper tools, including AI, wisely","","If you use AI or automation tools you should","Check their licences and platform rules and be honest about how you used them","Hide it and ignore the rules","Assume everything is allowed"],
["Planning your production","","A good first film is","Short enough to finish, such as 30 to 60 seconds","A 24 episode series","A feature film alone in one month"],
["Working with a team","","When working with others you should","Agree roles, credits and any money split in writing","Promise everything verbally","Avoid saying who does what"],
["Copyright, licences and staying safe","","Using clips or songs from existing anime in your film is","Usually not allowed without permission","Always free for anyone","Fine if you add your name"],
["Export settings and subtitles","","A widely accepted video format for sharing online is","MP4 using H.264","A raw project file","A layered image file"],
["Your 30 to 60 second pilot or trailer","","A pilot or trailer is most useful because it","Shows what you can finish and acts as your calling card","Replaces the need for any portfolio","Must be exactly ten minutes long"]
],
[
["Where to show your anime: video sites","","A good first place to publish a short anime for free is","A free video site such as YouTube","A site that charges before anyone can watch","Nowhere, keep it hidden"],
["Comics, art and portfolio sites","","A portfolio site is used to","Show your best work to viewers and employers","Hide your work","Edit videos"],
["Your own free website","","A simple page can be hosted for free with","Services such as GitHub Pages or other free hosting tiers","Only a paid studio server","A music player"],
["Titles, thumbnails and subtitles","","Subtitles help because they","Let more people understand and find your work","Slow down the video","Make the sound louder"],
["Festivals and competitions","","Before paying a festival entry fee you should","Read the rules, the fee and past winners to check it is genuine","Pay immediately","Ignore the deadline"],
["Growing an audience","","Audiences grow best with","Regular releases and behind-the-scenes sharing","One post a year","Never replying to comments"],
["Low-cost funding and support","","Ko-fi or Patreon are used to","Let fans support your work with small payments","Edit audio","Draw backgrounds"],
["Selling your work","","Print-on-demand lets you","Sell merchandise without paying for stock first","Print thousands of items up front","Avoid customers"],
["Jobs and careers","","Many studios first judge applicants by","A portfolio or demo reel","Their favourite colour","Only their age"],
["Publish and launch plan","","After publishing, a good habit is to","Collect feedback and use it to plan your next film","Delete the film after a week","Never look at comments"]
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
module.exports.levels.forEach(function(L,l){L.forEach(function(r,i){r[1]=B[l][i]})})})();

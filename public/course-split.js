/* learnOVA: extra topics and test questions that give each of the 14 stand-alone courses 10 topics per level. Loaded before the main script in index.html. */
var SPLIT={more:{},qs:{}};
SPLIT.more["2"]=[
["Installing Python and an editor: download Python from python.org, install a simple editor such as VS Code or IDLE, and run a file with python filename.py. A working setup lets you test every idea in this course straight away.",
"Comments and good names: a line starting with # is a comment that Python ignores. Choose clear variable names like total_price instead of x, so you and others can read the code months later.",
"Numbers and math: Python adds with +, subtracts with -, multiplies with * and divides with /. Use // for whole-number division, % for the remainder and ** for powers. Brackets control the order of work.",
"Booleans and comparisons: True and False are the answers to questions such as age >= 18. Use == to compare, != for not equal, and combine tests with and, or and not.",
"Reading error messages: Python shows the file, the line number and the type of error, such as SyntaxError or NameError. Read from the bottom up, because the last line says what went wrong.",
"Your first small program: ask for two numbers with input(), convert them with int(), add them and print the answer with an f string. Building a tiny tool shows how all the basics fit together."],
["Tuples and sets: a tuple like (1,2) cannot be changed after it is made, which makes it safe for fixed data. A set keeps only unique items, so it removes duplicates quickly.",
"Dictionaries in practice: a dictionary stores key and value pairs such as {'name': 'Ama', 'age': 20}. Read a value with its key, add new keys by assigning, and loop through items with .items().",
"Looping with range: for i in range(5) repeats five times with i going from 0 to 4. Use range(start, stop, step) to count in other ways, such as every second number.",
"Nested loops and conditions: put a loop inside a loop to work with rows and columns, and put if tests inside loops to handle special cases. Keep the indentation neat so the structure stays clear.",
"List comprehensions: [x * 2 for x in numbers] builds a new list in one short line. Add if x > 0 at the end to keep only some items. Use them when they stay easy to read.",
"Sorting and searching lists: sorted(items) returns a new sorted list, while items.sort() changes the list itself. Use the in keyword to check whether a value is present, and min and max to find the smallest and largest."],
["Function arguments and defaults: a function can take several inputs, and a default such as def greet(name, greeting='Hello') is used when the caller leaves it out. Keyword arguments make calls easier to read.",
"Return values and scope: return sends a result back to the caller, while a variable created inside a function exists only inside it. Pass data in as arguments and return results instead of using global variables.",
"Reading CSV files: the csv module reads spreadsheet-style files row by row, and DictReader gives each row as a dictionary using the header names. Always open files with a with block so they close properly.",
"Dates and times: the datetime module creates dates, finds today with datetime.now() and works out the gap between two dates. Use strftime to print a date in the format your users expect.",
"Modules and imports: a module is a Python file you can reuse. Use import math or from math import sqrt, and place your own helper functions in a separate file so the main program stays short.",
"Docstrings and clean code: a docstring in triple quotes under the def line explains what a function does. Short functions with one job, clear names and consistent spacing make code easier to fix and share."],
["Classes and objects: a class is a blueprint, and an object is one thing built from it. Methods are functions inside the class, and self refers to the object. Classes keep related data and actions together.",
"Virtual environments and pip: python -m venv creates a separate space for each project, and pip install adds libraries into it. A requirements.txt file records the versions so others can recreate your setup.",
"Unit tests: a test calls your function with known inputs and checks the output with assert. Tools like unittest or pytest run all tests at once, so you notice quickly when a change breaks something.",
"Working with web APIs: the requests library sends a request to a web address and returns data, often as JSON. Check the status code, handle errors with try and except, and never put secret keys in shared code.",
"Reading and cleaning data: real data has blanks, extra spaces and wrong types. Strip text, convert numbers, skip or fix bad rows and count what you removed, so your results can be trusted.",
"Version control for your project: Git records snapshots of your code with commit messages. Use git init, git add and git commit regularly, and publish to a hosting site so your work is backed up and shareable."]
];
SPLIT.qs["2"]=[
["Which symbol starts a comment in Python?|#|//|<!--","What does int('7') return?|The whole number 7|The text seven|An error always"],
["Which structure keeps only unique items?|A set|A tuple|A comment","Which loop runs exactly five times?|for i in range(5)|while True|for i in 5"],
["What does return do in a function?|Sends a result back|Prints to the screen only|Deletes the function","Why open files with a with block?|The file closes automatically|It makes the file bigger|It hides errors"],
["What is a class?|A blueprint for objects|A type of loop|A kind of comment","What does pip install do?|Adds a library|Deletes Python|Runs a test"]
];
SPLIT.more["19"]=[
["Staying calm and curious: bugs are normal, even for experts. Take a breath, assume the computer is doing exactly what you told it, and look for the gap between what you meant and what you wrote.",
"Writing down what should happen: before hunting, state the expected result in one sentence and compare it with the actual result. A clear expectation shows you where the difference begins.",
"Changing one thing at a time: if you change three things together you will not know which one helped. Make one small change, test, and keep notes so you can undo anything that made it worse.",
"Asking good questions: when you need help, share the exact error, the code around it, what you tried and what you expected. A clear question gets a faster and better answer.",
"Rubber duck debugging: explain your code line by line to a rubber duck, a friend or a notebook. Saying it aloud often exposes the wrong assumption without any other tool."],
["Reading a stack trace: a stack trace lists the calls that led to a crash. Start at the line from your own code nearest the error, because the cause is usually close to there.",
"Breakpoints and stepping: a breakpoint pauses the program at a chosen line so you can look at variables, then step through one line at a time to watch values change.",
"Checking your assumptions: bugs hide behind things you believe are true, such as this list is never empty. Test each assumption with a print, an assert or a quick check.",
"Searching smartly: copy the main part of the error message into a search engine, add the language name and remove personal details such as file paths. Prefer official documentation and answers that explain why.",
"Logging versus printing: logs record messages with levels such as info, warning and error and can be switched on or off. They help you understand problems that happen on other computers."],
["Testing your fixes: after a fix, run the failing case again and then run the usual cases, so you know the problem is gone and nothing else broke. Add the case to your test list.",
"Regression bugs: a regression is something that used to work and now fails after a change. Automated tests and small commits make regressions easy to spot and easy to trace.",
"Bugs in data: wrong results often come from bad input such as blanks, extra spaces or the wrong date format. Inspect the real data before blaming the code.",
"Timing and order bugs: some bugs only appear when things happen in a certain order or at a certain time. Make the problem repeatable by adding delays, fixed inputs or logs with times.",
"Using git to find a bug: git diff shows what changed, and git bisect jumps between commits to find the one that introduced the bug. Small, clear commits make this far quicker."],
["Root cause analysis: ask why five times. If the page crashed because a value was empty, ask why it was empty, and keep going until you reach the real cause that you can prevent.",
"Preventing future bugs: use clear names, small functions, code reviews and checks that run automatically. Fixing one bug and preventing the next ten is the sign of a mature developer.",
"Debugging in production: on a live system be careful. Reproduce the problem in a safe copy, read the logs, take backups before changes and roll back quickly if a fix makes things worse.",
"Communicating about bugs: tell people what is affected, how serious it is, what you are doing and when you will update them. Calm, honest messages keep trust even when the news is bad.",
"Learning from each bug: after fixing, write a short note on the cause, the fix and how to avoid it. A personal bug journal turns every problem into a lesson you can use later."]
];
SPLIT.qs["19"]=[
["Why change one thing at a time?|You learn which change helped|It looks neater|It is required by Python","What is rubber duck debugging?|Explaining your code aloud|Buying a toy|Deleting comments"],
["Where do you start in a stack trace?|The line from your own code near the error|The very first import|The last blank line","What does a breakpoint do?|Pauses the program at a line|Deletes the bug|Speeds up the code"],
["What is a regression bug?|Something that worked and now fails|A brand new feature|A slow computer","What does git bisect help find?|The commit that caused a bug|The fastest laptop|The longest file"],
["Root cause analysis asks...|Why, repeatedly|Who is to blame|How to hide it","After fixing a bug it helps to...|Write a short note on the cause|Never mention it|Delete the tests"]
];
SPLIT.more["3"]=[
["Marketing goals: set a clear goal such as 50 new customers in 90 days. A goal with a number and a deadline tells you what to do next and lets you check later whether your marketing worked.",
"Know your competitors: list three businesses that sell something similar, and note their prices, promises and weak points. You are not copying them, you are finding a gap that you can serve better.",
"The marketing mix: the four Ps are product, price, place and promotion. Check each one, because a great advert cannot fix a product nobody wants or a price that is out of reach.",
"The customer journey: people first notice you, then compare, decide, buy and maybe return. Think about what a customer needs to see at each step and remove anything that makes the next step hard.",
"One clear promise: say what result you give, for whom and how quickly, in one sentence. A specific promise such as fresh bread delivered by 7am beats a vague one such as great quality.",
"A one page marketing plan: write the goal, the audience, the offer, two channels, a weekly routine and a small budget on a single page. A simple plan you follow beats a big plan you ignore."],
["Headlines and captions: a good headline names the benefit or sparks curiosity in a few words. Put the key point first, keep captions short, and end with one clear action such as message us to order.",
"Photos and short video: clear natural light, a clean background and a steady phone make products look professional. Short videos of under a minute that show the product in use often get the most attention.",
"Storytelling: customers remember stories more than facts. Share how the business started, a customer success or a problem you solved, and keep it honest and short.",
"Community groups: join groups where your audience already talks, listen first and help with real answers. Promote only when it is allowed and relevant, and respect each group's rules.",
"Working with influencers honestly: pick creators whose audience fits yours, agree the deliverables and payment in writing, and make sure paid posts are marked as adverts so followers are not misled.",
"A posting schedule: choose how often you can post, such as three times a week, and plan topics in advance in a simple calendar. Regular posting builds trust more than bursts followed by silence."],
["Keywords and search intent: people search because they want to learn, compare or buy. Match your page to that intent, and use the words customers really type rather than your own jargon.",
"Landing pages that convert: a landing page has one goal, a clear headline, short benefits, proof such as reviews and a single button. Remove menus and extra links that pull visitors away.",
"Setting up your first ad: choose the goal, a small audience, a daily budget, one image or video and a short message. Start small, check results after a few days and change one thing at a time.",
"Retargeting: show reminders to people who visited your page but did not buy. They already know you, so these ads usually cost less per sale, but avoid showing the same advert too often.",
"A and B testing: run two versions that differ in one detail, such as the headline, and compare results after enough people have seen both. Keep the winner and test something new.",
"Tracking with tags: add a tag to each link so your analytics shows which post or advert brought each visitor. Without tracking you cannot tell which money was well spent."],
["Marketing automation: tools can send a welcome email, remind people about abandoned orders and wish customers happy birthday. Automate the routine, but keep a human voice and a way to opt out.",
"Customer lifetime value: add up what an average customer spends over time and compare it with what it costs to win them. If a customer is worth more than the cost, you can safely invest in growth.",
"Reviews and reputation: ask happy customers for honest reviews, reply politely to complaints and fix the cause. A strong reputation lowers the cost of every future sale.",
"Privacy and consent: collect only the data you need, say how you use it and keep it safe. Follow the data protection rules where your customers live, and never buy lists of strangers.",
"Mobile and chat marketing: many customers prefer WhatsApp and mobile money. A tidy business profile, a catalogue, quick replies and simple payment options make buying easy for them.",
"A quarterly review: every three months look at goals, spend, results and lessons, then choose what to stop, continue and try. Reviews keep your marketing improving instead of repeating habits."]
];
SPLIT.qs["3"]=[
["A good marketing goal includes...|A number and a deadline|Only a feeling|A secret","The four Ps are product, price, place and...|Promotion|Profit|Package"],
["A paid influencer post should be...|Marked as an advert|Hidden|Deleted","A short caption should end with...|One clear action|Ten hashtags|An apology"],
["A landing page works best with...|One clear goal|Ten different offers|No button","In A and B testing you change...|One detail at a time|Everything at once|Nothing"],
["Customer lifetime value compares...|Total spend with cost to win them|Weather with sales|Logos with colors","Before collecting data you should...|Say how you will use it|Buy random lists|Hide it"]
];
SPLIT.more["20"]=[
["Picking a niche: choose a topic where people spend money and have lasting problems, such as fitness, pets or home skills, and where you can genuinely help. A narrow niche is easier to stand out in.",
"Types of programs: some pay per sale, some per lead such as a sign up, and some pay a monthly commission for as long as the customer stays. Read how and when each program pays.",
"Cookies and attribution: a tracking cookie remembers that you sent a visitor, often for 30 days or less. If the buyer comes back after the window, you may not be paid, so check the terms.",
"A simple home base: a small website, a blog or a social profile gives you somewhere to place links and build trust. You can start with one page that explains how you help people.",
"Trust before links: share useful tips for free for a while before recommending anything. People buy through links from someone they trust, and trust takes consistent, honest help."],
["Researching products: test the product yourself if possible, read real customer reviews, check refund rates and find out what the seller does when something goes wrong.",
"Writing honest reviews: explain who the product suits, who it does not suit, what you liked and what you did not. Mentioning weaknesses makes your praise more believable.",
"Comparison and how-to content: guides such as best budget phones or how to start a garden answer real questions and naturally lead to product suggestions. They keep bringing visitors for months.",
"Building an email list: offer a useful free guide in exchange for an email address, with permission and an easy unsubscribe. Email lets you reach interested people again without paying for ads.",
"Social media for affiliates: show real use of the product with photos, short videos and honest comments. Follow platform rules about links and always disclose that you may earn a commission."],
["Search traffic: write pages that answer a specific question people search for. Clear titles, helpful headings and fast loading pages slowly earn free visitors who are ready to act.",
"Bridge pages: a short page between your content and the seller can explain who the offer suits and set expectations. It filters out people who will not buy and builds trust.",
"Testing your links: try different places and wording for links, such as inside the text or after a clear summary. Change one detail at a time and compare clicks and sales.",
"Seasonal offers: shopping peaks such as holidays and back to school bring more buyers. Plan content weeks ahead and check each seller's promotion rules and dates.",
"Refunds and reversals: a commission can be taken back if the buyer returns the product. Track which products have high returns and promote ones that satisfy customers."],
["Several income streams: relying on one program is risky because rules and payments can change. Promote a few good products from different companies, and add your own offers over time.",
"Staying within program rules: banned practices include fake reviews, misleading claims, bidding on a brand's own name and spamming. Breaking rules can end your account and your income.",
"Tools and outsourcing: link trackers, email tools and designers can save time, but only add them once something already works. Pay for help that frees you to create better content.",
"Disclosure and taxes: tell your audience clearly when you earn from links, using plain words near the link. Keep records of income and costs, and follow the tax rules where you live.",
"Building a lasting brand: a recognisable name, a regular style and genuine help bring repeat visitors and direct deals. A brand you own lasts even if a single program ends."]
];
SPLIT.qs["20"]=[
["A cookie window decides...|How long a referral counts|The price|Your logo","Why share useful tips before links?|It builds trust|It is required by law|It hides the link"],
["An honest review should include...|Who the product does not suit|Only praise|No details","Email lists should be built with...|Permission|Bought lists|Fake sign ups"],
["A reversal means...|A commission is taken back|A bonus|A new link","A bridge page helps by...|Setting expectations|Hiding the seller|Slowing the site"],
["Why have several income streams?|Rules and payments can change|It is illegal otherwise|It is cheaper","Disclosure should be...|Clear and near the link|Hidden in tiny text|Skipped"]
];
SPLIT.more["5"]=[
["Stocks and shares: a share is a small part of a company. Prices move with company results, news and demand. Shares can pay dividends, but their value can also fall, so only use money you can afford to lose.",
"Currency pairs: forex trades one currency against another, such as EUR/USD. A pip is the smallest usual price step. Know which currency is the base and which is the quote before you place any trade.",
"Brokers and regulation: a broker connects you to the market. Check that it is licensed by a recognised regulator, compare fees, read withdrawal terms and avoid anyone who promises guaranteed profits.",
"Demo accounts: a demo account uses pretend money at real prices. Practise placing orders and managing risk for weeks, and treat the demo balance as real so you build habits that will carry over.",
"Bid, ask and spread: the bid is what buyers offer and the ask is what sellers want. The gap between them is the spread, a cost you pay on every trade, so frequent trading costs more.",
"Market hours and liquidity: markets are busiest when many people trade, which means tighter spreads and easier exits. Thin markets move unpredictably, so check the trading hours of what you trade."],
["Support and resistance: support is a price area where buyers often step in, and resistance is where sellers often appear. Marking these zones helps you plan entries, exits and stop levels.",
"Candlestick patterns: a doji shows indecision, and an engulfing candle shows a strong shift in control. Patterns give clues only, so confirm them with the trend and the level they appear at.",
"Volume: volume is how much was traded. A price move with high volume is usually more meaningful than one on low volume. Use volume to judge whether a move has real participation.",
"Chart types: line charts show closing prices, bar and candlestick charts show open, high, low and close. Choose one style and learn it well rather than switching between many.",
"Moving average crossovers: when a faster average crosses a slower one, it can hint at a change in trend. These signals lag behind price, so use them with other information and sensible risk limits.",
"Technical and fundamental analysis: technical analysis studies charts, while fundamental analysis studies earnings, economies and news. Many traders combine both, but each needs practice and honest record keeping."],
["Position sizing: decide how much you can lose first, then work out how many units to buy so that a stop-loss hit costs only your chosen percentage. Never choose size by how confident you feel.",
"Placing stop-losses: put a stop beyond a level that proves your idea wrong, not at a random distance. Moving a stop further away because you hope for a recovery breaks your own plan.",
"Leverage and margin: leverage lets you control a larger position with a small deposit, but it magnifies losses as well as gains. Beginners should use little or none, because a small move can wipe out an account.",
"Diversification: spreading money across different assets and markets reduces the damage when one idea fails. Holding five things that all move together is not real diversification.",
"News and volatility: major announcements such as interest rates can cause sudden price jumps and wider spreads. Check the economic calendar and consider staying out or reducing size around big events.",
"Backtesting: apply your rules to past charts and record the results honestly, including losing runs. Backtests are not a promise of future profit, but they show whether your plan is even worth practising."],
["Managing drawdowns: a drawdown is the fall from a peak in your account. Set a limit, such as stopping for a week after losing a certain percentage, and review your plan before returning.",
"Avoiding overtrading: trading from boredom or to win back losses leads to mistakes and extra costs. Define the setups you take and wait patiently when none appear.",
"Scams and signal sellers: be wary of anyone selling secret signals, guaranteed returns or account management with no proof and no licence. If it sounds too good to be true, protect your money.",
"Taxes and records: profits may be taxable in your country. Keep a record of every trade, fee and deposit so that reporting is simple, and ask a qualified local adviser when unsure.",
"Building a routine: a short daily routine of checking the plan, scanning charts, trading only valid setups and journaling afterwards builds discipline. Rest, exercise and sleep also protect your decisions.",
"Trading and long term investing: trading seeks short-term moves and needs time and skill, while long-term investing buys quality assets and holds. Many people do better with steady investing and small, careful practice trading."]
];
SPLIT.qs["5"]=[
["A broker should be...|Licensed by a regulator|Anyone who promises profit|Hidden","The spread is...|The gap between bid and ask|A chart colour|A tax"],
["Support is...|A price area where buyers often appear|A broker fee|A news site","Volume shows...|How much was traded|The company name|The tax rate"],
["Leverage...|Magnifies gains and losses|Removes risk|Guarantees profit","Position size should be set...|From your planned loss|From your mood|Randomly"],
["Be wary of...|Guaranteed returns|Written risk limits|Licensed brokers","A drawdown is...|A fall from a peak|A new account|A type of chart"]
];
SPLIT.more["17"]=[
["The blockchain ledger: a blockchain is a shared record of transactions kept by many computers. Each new block links to the one before, so past records are very hard to change without everyone noticing.",
"How a transaction works: you sign a transfer with your private key, the network checks it, and miners or validators add it to a block. Once confirmed, it usually cannot be reversed, so check addresses carefully.",
"Mining and staking: some networks reward computers that solve puzzles, called mining, and others reward people who lock coins to help check transactions, called staking. Both aim to keep the ledger honest.",
"Stablecoins: a stablecoin aims to hold a steady value, such as one dollar. Some are backed by reserves and some by code, and they can still fail, so learn how a particular one is supported.",
"Buying safely with local payments: peer to peer markets let you buy from other people using bank or mobile money. Use platforms with escrow, follow their rules and never release coins before payment is confirmed."],
["Coins and tokens: a coin runs on its own blockchain, while a token is built on another chain. Knowing the difference helps you understand what a project owns and what it relies on.",
"Supply and market cap: market cap is price times circulating supply. A cheap price does not mean a cheap project, so compare total supply and how many coins are released over time.",
"Fees and speed: every transaction pays a fee that changes with demand. Busy networks can be slow and costly, so check the fee before you send, and some networks are cheaper for small payments.",
"DeFi basics: decentralised finance uses code instead of banks for lending, trading and saving. Yields can be high because risks are high, including bugs, hacks and sudden losses.",
"NFTs and hype: an NFT is a record that points to a digital item. Prices can collapse quickly, copies of artwork are common, and a record does not always give legal ownership. Treat it as risky."],
["Wallet drainers: fake sites and links ask you to connect a wallet and approve a transaction that empties it. Check the web address, bookmark real sites and never sign something you do not understand.",
"Rug pulls and pump schemes: in a rug pull the founders take investors' money and vanish, and in a pump and dump a group hypes a coin to sell at the top. Anonymous teams and promised returns are warning signs.",
"Hardware wallets and backups: a hardware wallet keeps keys offline. Write your recovery phrase on paper, store copies safely in separate places and never type it into a website or share it.",
"Fake support and social tricks: real support never asks for your recovery phrase or a remote access to your device. Scammers pose as helpers in chats and direct messages, so ignore unexpected offers.",
"Smart contract risk: a smart contract is code that holds money, and bugs can be exploited. Prefer projects that have been audited, have been running a long time and have a record of fixing problems."],
["Sizing your crypto: because prices can swing sharply, only use money you can afford to lose and keep each position small. A rule such as a small percentage of savings protects you from one bad outcome.",
"Dollar cost averaging: buying a fixed amount at regular times spreads your entry across price ups and downs. It reduces the stress of timing, but it does not guarantee profit.",
"Rules in your country: laws on crypto differ widely, from banned to regulated. Learn the rules where you live, use licensed services where required and keep records for taxes.",
"Reading a whitepaper: ask what problem the project solves, who runs it, how coins are shared and released, and how it earns. Vague promises, copied text and no working product are red flags.",
"A safe long term routine: use strong passwords, two step login, a separate email for exchanges, regular software updates and a yearly check of your holdings and plan."]
];
SPLIT.qs["17"]=[
["A blockchain is...|A shared record of transactions|A bank branch|A password","Crypto transfers are usually...|Hard to reverse|Easy to undo|Always free"],
["Market cap equals...|Price times circulating supply|Fees times coins|Age of project","A token is...|Built on another blockchain|Always a bank note|A password"],
["Real support will never ask for...|Your recovery phrase|A ticket number|Your name","A hardware wallet keeps keys...|Offline|On social media|In email"],
["Dollar cost averaging means...|Buying a fixed amount regularly|Buying all at once|Never buying","A whitepaper check asks...|What problem is solved|What colour is the logo|Who has most followers"]
];
SPLIT.more["6"]=[
["How AI learns: AI models learn patterns from very large collections of text, images or sound. They do not understand like people do, so they can repeat mistakes or gaps found in their training material.",
"Chat assistants: tools such as ChatGPT, Gemini, Claude and Copilot answer questions, explain ideas and help write. Try the free version of one assistant first and learn what it does well before adding others.",
"Image tools: image generators turn a written description into a picture. Describe the subject, style, colours and mood, check the result for odd details and follow the terms of use before sharing.",
"Voice and transcription: speech to text tools turn recordings into notes, and text to speech tools read writing aloud. They help with meetings, lectures and accessibility, but check names and numbers.",
"Free and paid plans: free versions are enough to learn, while paid plans often give faster replies, longer inputs and extra features. Pay only when a clear need appears and you will use it regularly.",
"Setting up safely: use a strong password and two step login, read what data the tool stores and keep private details out of your first experiments. Start with simple practice tasks."],
["Translation and language practice: AI can translate and explain phrases and let you practise conversations. Ask for simple wording and check important texts with a fluent speaker.",
"Brainstorming ideas: ask for twenty ideas, then choose the best and ask for variations. AI is good at quantity, and you add judgement, local knowledge and your own taste.",
"Editing and proofreading: paste your own draft and ask for clearer sentences, a friendlier tone or fewer errors. Keep your meaning, and compare the changes so your own voice remains.",
"Meeting notes and summaries: use AI to turn a transcript into key points, decisions and next steps. Check that names, dates and tasks are right before you share the notes with others.",
"Study help: ask AI to explain a topic simply, quiz you or make a revision plan. Use it as a tutor, not as a way to avoid learning, and confirm facts in your textbook.",
"Images for posts: create simple illustrations, backgrounds or mockups, then edit with a design tool. Keep a consistent style and avoid copying the look of a living artist or a protected brand."],
["Spreadsheets with AI: ask AI to explain a formula, suggest one for a task, or clean messy text. Test the formula on a few rows yourself, because AI can write a formula that looks right but is wrong.",
"Presentations with AI: let AI suggest an outline and short bullet points, then add your own examples and pictures. Keep each slide to one idea and rehearse so you can explain it in your own words.",
"Simple workflows: write down the steps of a repeated task, mark which steps AI can help with and which need you. Keep a checklist so the process gives the same quality each time.",
"No code automation: tools that connect apps can move information automatically, such as saving email attachments to a folder. Start with one small automation and watch it for a week.",
"Comparing tools: give the same task to two tools and compare accuracy, clarity and speed. Different tools suit different jobs, and testing saves you from paying for the wrong one.",
"Fact checking: AI can state wrong facts confidently, called hallucination. Check names, numbers, quotes and links against trusted sources, and ask the tool to say when it is unsure."],
["Copyright and ownership: rules about AI content differ by country and tool. Read the terms, do not paste other people's protected work into tools, and credit sources when you use ideas.",
"Bias and fairness: AI can repeat unfair patterns found in data, for example about gender or region. Review outputs for stereotypes and keep a human in charge of decisions about people.",
"Rules at work and school: many places have rules about AI use. Ask what is allowed, say when AI helped if required and never share confidential material with public tools.",
"Deepfakes and false content: AI can create realistic fake images, voices and videos. Check the source, look for odd details, search for the original and pause before sharing anything shocking.",
"AI for a small business: AI can draft product descriptions, answer common questions and plan posts. Keep a human check on prices, promises and customer messages so mistakes do not reach customers.",
"Your personal AI toolkit: choose two or three tools, keep a list of your best prompts and review once a month what saved time and what did not. Keep building your own skills as well."]
];
SPLIT.qs["6"]=[
["AI models learn from...|Patterns in large data|Personal feelings|Magic","A good first step with a new tool is...|Use the free version|Pay for everything|Share passwords"],
["After AI edits your draft you should...|Check the meaning stays|Publish blindly|Delete the original","AI summaries of meetings should be...|Checked before sharing|Never read|Sent to strangers"],
["A hallucination is...|A confident wrong answer|A spelling tool|A slow reply","To compare tools you...|Give the same task to both|Use different tasks|Ignore results"],
["Deepfakes are...|Fake but realistic media|Real news|Spreadsheet tools","Before sharing shocking media...|Check the source|Forward quickly|Add filters"]
];
SPLIT.more["8"]=[
["Clear instructions: say exactly what you want, with a strong action word such as list, compare or rewrite. Vague requests such as help me with marketing give vague answers.",
"Giving context: tell the AI who the answer is for, what the situation is and what you already know. A few lines of background change a generic answer into a useful one.",
"Format and length: ask for the shape you need, such as five bullet points, a table or a 100 word paragraph. Stating format and length saves editing time later.",
"Iterating: treat the first answer as a draft. Reply with specific changes, such as shorter, simpler words or add a local example, and keep improving instead of starting again.",
"Audience and purpose: say who will read the result and what it should achieve, for example explain to a ten year old or persuade a busy manager. The same facts are written differently for each reader.",
"Prompts for common tasks: for writing, give topic, tone and length; for learning, ask for simple explanations and examples; for planning, list your goal, time and limits."],
["Step by step instructions: when a task has stages, number them in your prompt, for example summarise, list risks, then suggest actions. The model follows a clear order better than a long paragraph.",
"Setting a style: give a sample of the voice you want, or describe it with words such as warm, direct and plain. Ask the model to keep the same style through the whole answer.",
"Saying what to avoid: add limits such as no jargon, no made up statistics or do not mention prices. Combine them with what you want, because rules alone can leave gaps.",
"Options and comparisons: ask for three different approaches with pros and cons, then choose. This helps you see choices you had not considered, and your decision stays your own.",
"Summarise and extract: ask the model to pull out dates, names, tasks or key points from a text, and say which format to use. Always check the extract against the original.",
"Rewriting prompts: if an answer is poor, look at your prompt first. Add missing context, remove conflicting instructions and test again, since small edits often fix big problems."],
["Breaking big tasks apart: instead of one huge request, split it into research, outline, draft and edit. Smaller steps are easier to check and give better quality.",
"Ask for a self check: after an answer, prompt the model to review its work against your criteria and point out weak spots. This catches many errors, though it is not a guarantee.",
"Templates with placeholders: write a prompt with blanks such as [audience] and [topic] that you fill each time. Templates save time and give consistent results.",
"Tables and JSON output: asking for a table, list or JSON with named fields makes answers easy to copy into other tools. Give an example of the exact shape you want.",
"Working with long documents: paste the text and ask specific questions, or summarise section by section first. Remind the model to use only the provided text when accuracy matters.",
"Let the model ask questions: tell it to ask you up to five questions before it answers. This surfaces missing details and often produces a better first result."],
["Using a rubric: write simple criteria such as accurate, clear and the right length, and score the outputs against them. A rubric turns a feeling about quality into something you can compare.",
"Handling made up facts: ask the model to cite sources you can check, say what it does not know and give confidence levels. Then verify important claims independently.",
"Prompt injection and privacy: text inside a document or web page can contain hidden instructions that try to change the AI's behaviour. Do not paste secrets, and treat outside content as untrusted.",
"Versioning your prompts: save each version with a date, what changed and how it performed. Notes show which edits helped and let you return to a prompt that worked.",
"Model choice, cost and speed: larger models are often better at hard tasks but slower and costlier. Test a smaller one first for simple jobs and use the larger one where quality matters.",
"Sharing your skills: write short guides with before and after examples so a team can reuse your prompts. Teaching others also reveals gaps in your own understanding."]
];
SPLIT.qs["8"]=[
["A better prompt includes...|Context and a clear task|Only one word|A joke","Why ask for a format?|It saves editing time|It confuses the model|It is required"],
["Numbering steps in a prompt...|Helps the model follow an order|Is not allowed|Removes the need for context","Comparing three approaches helps you...|See choices before deciding|Skip thinking|Avoid reading"],
["A template with placeholders...|Gives consistent results|Makes prompts random|Is only for code","Letting the model ask you questions...|Surfaces missing details|Wastes time always|Is a mistake"],
["Prompt injection means...|Hidden instructions in outside text|A medical shot|A fast model","A rubric helps you...|Score outputs the same way|Hide errors|Pick colours"]
];
SPLIT.more["12"]=[
["Two step login: after your password, a code from an app or a security key proves it is really you. Turn it on for email, banking and social accounts first, because email can reset all your other accounts.",
"Password managers: a manager creates and stores a different strong password for every site, so you remember only one strong master password. This stops one leak from opening all your accounts.",
"Spotting fake websites: check the address carefully, look for small spelling changes, be careful with short links and type known sites yourself. A padlock alone does not prove a site is honest.",
"Privacy on social media: review who can see your posts, your phone number and your location. Oversharing details such as birthdays or travel plans gives criminals useful material.",
"Public and shared devices: avoid logging into important accounts on shared computers. If you must, use a private window, never save passwords and log out and close the browser afterwards.",
"Phone security basics: use a screen lock, install updates, download apps only from official stores and review app permissions. Enable find my phone so you can lock or wipe a lost device."],
["Ransomware: this malware locks your files and demands payment. It often arrives through attachments or bad links. Regular offline backups and updates are your best protection, and paying does not guarantee recovery.",
"Safe downloading: get software from the official site or store, check reviews and avoid cracked programs, which often hide malware. Be cautious of programs that ask for more permissions than they need.",
"Attachments and links: unexpected files and urgent links are common tricks. Hover over links to see the real address, confirm with the sender by another route and open documents only when you expect them.",
"Home Wi‑Fi: change the default router password, use strong encryption such as WPA2 or WPA3, update the router and keep guests on a separate network. A weak router can expose every device at home.",
"Mobile money and online banking: never share your PIN or one time codes, check the number or name before you send and use only official apps. Your provider will never ask for your PIN by call or message.",
"Family safety online: talk with children about what to share, set up parental controls and encourage them to tell you about anything upsetting. Open conversation protects better than secret monitoring."],
["Social engineering: attackers manipulate people instead of hacking machines, using urgency, fear or friendliness. Verify requests for money or access through a known contact before acting.",
"Password attacks: criminals try common passwords, guess quickly or reuse leaked ones from other sites. Long unique passwords and two step login defeat most of these attacks.",
"Firewalls and VPNs: a firewall blocks unwanted connections, and a VPN encrypts traffic between you and a server. A VPN helps on public networks but does not make you anonymous or fix unsafe habits.",
"Least privilege: give each person only the access needed for their job and remove it when roles change. Fewer permissions mean smaller damage if one account is stolen.",
"Logs and monitoring: logs record who did what and when. Reviewing them helps you spot odd sign ins and unusual activity early, before a small problem becomes a major breach.",
"Security for a small business: keep a list of devices and accounts, use two step login, update software, back up data and train staff to spot scams. Simple basics stop most attacks."],
["Reporting incidents: decide in advance who staff should tell and how, and make it safe to report mistakes quickly. Early reporting limits damage, and blaming people discourages honesty.",
"Business continuity: plan how to keep working if systems fail, with backups, spare equipment and clear roles. Test the plan, because untested plans often fail when needed.",
"Data protection and privacy: laws require organisations to protect personal information, collect only what is needed and tell people how it is used. Know the rules that apply where your users live.",
"Awareness training: short, regular training with real examples such as practice phishing messages works better than one long lecture. Celebrate people who spot and report threats.",
"Supplier risk: vendors and partners can be a way in. Check their security practices, share only needed data and review contracts so you know who must act if there is a breach.",
"Careers in security: roles include analyst, tester, engineer and awareness trainer. Learn networking and systems basics, practise in legal labs, and follow ethics and the law at all times."]
];
SPLIT.qs["12"]=[
["Why turn on two step login?|A stolen password alone is not enough|It makes passwords visible|It is slower only","A password manager helps you...|Use a unique password per site|Share passwords|Skip updates"],
["Best defence against ransomware...|Offline backups and updates|Paying quickly|Turning off the phone","Real providers will never ask for...|Your PIN or one time code|Your language|Your city"],
["Social engineering targets...|People through trust or fear|Only servers|Only printers","Least privilege means...|Only the access needed|Access for everyone|No passwords"],
["Early incident reporting...|Limits damage|Is unnecessary|Should be punished","Awareness training works best when...|Short and regular|Once a decade|Secret"]
];
SPLIT.more["10"]=[
["Types of hazards: physical hazards such as noise or machinery, chemical, biological, ergonomic and psychosocial hazards such as stress. Naming the type helps you pick the right control.",
"Slips, trips and falls: wet floors, cables, clutter and poor lighting cause many injuries. Clean spills at once, keep walkways clear, use warning signs and wear suitable footwear.",
"Safety signs and colours: red signs prohibit or show fire equipment, yellow warn, blue instruct and green show exits or first aid. Learn the signs used in your workplace and never block them.",
"Reporting hazards: tell a supervisor about a hazard straight away, in writing if needed, and note where it is. A simple, no blame reporting system catches problems before anyone is hurt.",
"Good housekeeping: tidy, organised workplaces have fewer fires, falls and lost tools. Give every item a place, remove waste regularly and keep exits and equipment clear.",
"Worker rights: workers generally have the right to a safe workplace, information and training, and to raise concerns without punishment. Learn the rules and who to contact where you work."],
["Electrical safety: check cables and plugs for damage, avoid overloaded sockets, keep electricity away from water and let only trained people repair equipment. Know where the main switch is.",
"Working at height: falls from ladders and roofs cause serious injuries. Avoid height work if possible, use the right equipment, check it before use and keep three points of contact on a ladder.",
"Tools and machinery: use equipment only after training, keep guards in place, wear the right protection and switch off and isolate machines before cleaning or repair. Never rush or bypass safety devices.",
"Hazardous substances: labels and safety data sheets explain dangers, safe storage, first aid and spill action. Read them, keep containers closed and labelled and never mix chemicals unless instructed.",
"Noise and vibration: loud noise and shaking tools can slowly damage hearing and circulation. Reduce them at source, limit exposure time and use hearing protection where needed.",
"Workplace first aid: know where first aid kits and trained first aiders are, how to call emergency help and what to do for bleeding and burns. Only give help you are trained to give."],
["Permit to work and lockout: for risky jobs a permit records the task, the hazards and the precautions. Lockout means switching off and locking energy sources so machines cannot start by accident.",
"Confined spaces: tanks, pits and tunnels can lack oxygen or hold toxic gas. Do not enter without training, gas tests, a rescue plan and a watcher outside, and never go in to rescue alone.",
"Driving at work: road crashes are a major cause of work deaths. Plan trips, take rest breaks, never use a phone while driving, check vehicles and secure loads properly.",
"Contractors and visitors: people who do not know your site need an induction, rules, escorts and clear emergency information. Check that contractors have their own safe methods and training.",
"Stress, fatigue and wellbeing: long hours, pressure and lack of sleep raise accident risk and harm health. Fair workloads, breaks and a supportive culture are safety measures too.",
"Emergency drills: practise evacuation regularly so people know the alarm, the route and the meeting point. After each drill, discuss what went well and fix what did not."],
["Audits and legal checks: regular audits compare practice with the law and your own procedures. Record findings, assign owners and deadlines, and check that the actions were completed.",
"Training programmes: plan induction, job specific and refresher training, and keep records of who learned what. Check understanding by watching the work, not only by signing attendance.",
"Near miss reporting: a near miss is an event that could have caused harm. Treating each one as a free lesson helps you fix causes before an injury happens.",
"Safe behaviour: observe work, give kind and specific feedback and discuss why shortcuts happen. Combine this with good equipment and procedures, because behaviour alone cannot fix poor systems.",
"Managing change: new equipment, people or methods can create new hazards. Assess the risks before the change, train affected staff and review afterwards.",
"Continuous improvement: the Plan, Do, Check, Act cycle means set an aim, act, measure results and adjust. Small regular improvements build a safer workplace over time."]
];
SPLIT.qs["10"]=[
["Red safety signs usually...|Prohibit or show fire equipment|Show exits|Show first aid","A spotted hazard should be...|Reported at once|Ignored|Hidden"],
["Before cleaning a machine you should...|Switch off and isolate it|Run it faster|Remove guards","Safety data sheets explain...|Hazards and safe handling|Salaries|Parking"],
["Lockout means...|Locking energy sources off|Locking the exit|Locking the office","A confined space rescue should never be...|Attempted alone|Planned|Practised"],
["A near miss is...|An event that could have caused harm|A finished audit|A new tool","Plan Do Check Act is...|A cycle of improvement|A first aid kit|A sign"]
];
SPLIT.more["14"]=[
["Templates and customising: a template is a ready layout you adapt with your own words, photos and colours. Change enough that it feels like yours, and keep the structure that already works.",
"Guides and spacing: use rulers, guides and the position tool so elements line up. Equal margins and consistent gaps make a design look tidy even when it is simple.",
"Elements and shapes: lines, frames, icons and shapes divide or highlight information. Use a few from the same style rather than many different ones, so the page does not feel messy.",
"Text on photos: text must be easy to read. Place it on a calm area, add a soft overlay or box behind it, and choose strong contrast between letters and background.",
"Saving and exporting: download a PNG for sharp images, JPG for smaller photos and PDF for print and documents. Check the size and quality before sending, and keep an editable copy."],
["Colour and contrast: pick one main colour, one or two supporting colours and a neutral. Check that text stands out clearly from its background so people with weaker eyesight can read it too.",
"Font pairing: combine one clear headline font with a simple body font, such as a bold sans with a plain serif. Limit yourself to two fonts and change size and weight for variety.",
"Backgrounds and cut outs: remove a photo's background to place a product on a clean colour, and use blur or gradients to calm busy pictures. Keep edges neat and shadows natural.",
"Using a brand kit: save your colours, fonts and logo so every design matches. Consistency makes people recognise your work before they read a single word.",
"Simple animation: small movements such as fading text or a moving sticker can attract attention in stories and short videos. Keep it light and let the message stay readable."],
["Sizes for social media: posts, stories, covers and thumbnails need different shapes. Start with the right size so nothing important is cut off, and keep key text away from the edges.",
"Presentations and documents: use consistent layouts, one idea per slide and large readable text. Pictures and simple charts explain better than long paragraphs.",
"Print basics: printed designs need high resolution, extra space called bleed beyond the edge and text kept inside a safe margin. Ask the printer for their size and file requirements.",
"Simple logos: a good logo is clear in one colour, readable when small and fits the business. Avoid copying another brand, and save versions for light and dark backgrounds.",
"Charts and infographics: turn numbers into simple bars, icons and short labels. Show one main message, use consistent colours and always say where the data came from."],
["Finding clients: show your work on social media, offer a small sample project and ask local businesses what they struggle to make. Consistent posting and referrals bring steady enquiries.",
"Design briefs and agreements: ask about the goal, audience, size, deadline and budget before you start. Write down the scope, number of revisions and payment terms to avoid arguments.",
"Licences for images and fonts: only use pictures, music and fonts you are allowed to use commercially, and keep records of licences. Using stolen files can create legal and money problems for you and your client.",
"Working with a team: share designs with view or edit access, use comments for feedback and keep a clear folder structure. Good teamwork speeds up approvals and prevents lost versions.",
"Selling templates and products: create templates for common needs such as menus or invitations and sell them online or print on demand. Test demand, describe them clearly and check each platform's rules."]
];
SPLIT.qs["14"]=[
["What does a template give you?|A ready layout to adapt|A finished brand|A client","Which file suits sharp web images?|PNG|TXT|ZIP"],
["Good text contrast means...|Letters stand out from the background|Letters match the background|Very small text","A brand kit saves...|Colours, fonts and logo|Passwords|Clients"],
["Bleed in print means...|Extra area beyond the edge|A colour mistake|A font type","A good logo is...|Clear even when small|Full of tiny details|Copied from another brand"],
["A design brief asks about...|Goal, audience and deadline|Only colours|Only fonts","You may only use images...|You are licensed to use|Found on any website|Taken from rivals"]
];
SPLIT.more["18"]=[
["Content pillars: choose three to five themes you will post about, such as tips, stories and behind the scenes. Pillars keep your page focused and make it easy to think of new ideas.",
"Planning a first post: decide the goal, the audience and one clear point. A simple plan of hook, main idea and call to action helps you publish before perfectionism stops you.",
"Phone camera basics: clean the lens, hold the phone steady, film in landscape or portrait to match the platform and use natural light. Good basics beat expensive equipment.",
"Writing a hook: the first line or three seconds decide whether people keep watching. Start with a question, a surprising fact or a clear promise, and then deliver on it quickly.",
"An ideas bank: keep a list where you save questions from followers, trends and your own experiences. Whenever you feel stuck you will already have material ready."],
["Storyboarding: sketch your video in simple boxes showing what appears and what you say. Planning shots first saves filming time and makes the final story clearer.",
"Light and sound: face a window for soft light and avoid strong light behind you. Clear sound matters even more than picture, so film in a quiet place and keep the microphone close.",
"Captions and subtitles: many people watch without sound. Add accurate, easy to read captions that help everyone, including viewers who are deaf or learning your language.",
"Thumbnails and covers: a strong cover has a clear subject, big readable words and bright contrast. It should honestly show what the content offers, because misleading covers lose trust.",
"Batch creating: film several pieces in one session, then edit and schedule them together. Batching saves setup time and keeps you consistent even on busy weeks."],
["Working with others: collaborate with creators whose audience overlaps yours but who do not compete directly. Agree what each person does and share the results fairly.",
"Using trends wisely: trends can bring attention, but only join the ones that fit your message and values. Add your own angle instead of copying, and skip anything that feels forced.",
"Community management: reply to comments, answer questions and thank people who support you. Active communities build loyal followers, and clear rules keep conversations respectful.",
"Testing hooks and formats: change one element, such as the opening line or length, and compare views, watch time and saves. Keep what works and drop what does not.",
"Time management: set fixed creating hours, use a checklist and decide when you will respond to messages. A sustainable schedule matters more than occasional bursts of effort."],
["Your media kit: a one page summary of who you are, your audience, your best work and how to contact you. Brands use it to decide whether to work with you, so keep the numbers honest.",
"Brand deals and fair pricing: agree on deliverables, usage rights, deadlines and payment in writing. Work only with products you believe in and mark paid content clearly.",
"Digital products: guides, templates, courses or presets package your knowledge into something people can buy. Start by solving one problem well and listen to your audience's questions.",
"Staying safe online: protect personal details, use strong passwords, block and report harassment and think before posting your location. Your safety and privacy come before views.",
"Avoiding burnout: creating nonstop can be draining. Take planned breaks, keep a backlog for emergencies and remember why you started. A rested creator makes better content."]
];
SPLIT.qs["18"]=[
["Content pillars are...|Main themes you post about|Camera brands|Paid ads","A strong hook...|Gets attention in seconds|Is always long|Hides the topic"],
["Which matters most in video?|Clear sound|Expensive lights|Long intros","Captions help...|Viewers who watch without sound|Only editors|Nobody"],
["When testing content you should change...|One element at a time|Everything|Nothing","A good collaboration is...|Fair for both creators|Secret|One sided"],
["A media kit shows...|Who you are and your audience|Your passwords|Your bills","Paid posts should be...|Clearly marked|Hidden|Deleted"]
];
SPLIT.more["15"]=[
["Finding suppliers: compare several suppliers on price, quality, minimum orders and delivery time. Order samples first, and ask other sellers about their experience with the same supplier.",
"Testing demand: before buying large stock, show the product to friends and online groups, take pre orders or start with a small batch. Real interest is worth more than good guesses.",
"Starting costs and goals: write down how much you can invest, what each item costs and what profit you want per month. A goal such as 20 sales a month keeps your effort focused.",
"Product photos: use daylight, a plain background and several angles, including a size reference. Honest, clear photos reduce returns and make customers more confident.",
"Business name and basics: choose a clear name, check that it is not already used, open a separate account for business money and learn what registration your country requires."],
["Descriptions that sell: list the size, material, colour, price, delivery time and what the buyer gets. Then explain the benefit in simple words. Clear details answer questions before they are asked.",
"Packing and delivery: pack items so they arrive safe and look good, include a thank you note and give an honest delivery time. Late or damaged parcels are the quickest way to lose customers.",
"Avoiding payment scams: confirm that money has truly arrived in your own account before sending goods. Be wary of fake payment screenshots, overpayments and requests to use unusual channels.",
"Return and refund policy: write a simple, fair policy that says what can be returned, within how many days and who pays shipping. Clear rules build confidence and prevent disputes.",
"Message templates: save short replies for common questions such as price, size and delivery. Fast, polite replies turn many enquiries into sales."],
["Using ads as a seller: start with a small daily budget, show real product photos to a defined audience and measure the cost for each sale. Stop ads that cost more than they earn.",
"Handling complaints: listen, apologise where fair, offer a clear fix such as a replacement or refund, and follow up. A well handled problem can create a loyal customer.",
"Tracking stock: record what you buy, what you sell and what is left, using a notebook or spreadsheet. Good records help you reorder in time and spot items that do not sell.",
"Seasonal selling: holidays and school terms change what people buy. Prepare stock and content early, and plan how to sell leftovers after the season ends.",
"Repeat customers: thank buyers, share useful tips, offer small loyalty rewards and ask what they want next. Keeping a customer costs far less than finding a new one."],
["Hiring help: when you are too busy, pass on simple repeatable tasks such as packing or replying to common questions. Write clear instructions, check quality and pay fairly.",
"Cash flow: profit on paper is not the same as cash in hand. Track when money comes in and goes out, keep a small reserve and avoid spending your next restock money.",
"Brand and packaging: a consistent name, colours and packaging help people remember you. Good presentation can justify a fair price and makes customers more likely to recommend you.",
"Selling in other places: new cities or countries bring new rules, shipping costs, taxes and currencies. Test with a small order and check import rules and payment options first.",
"Contracts and protection: put important agreements with suppliers and partners in writing. Consider protecting your business name, and keep proof of orders and payments."]
];
SPLIT.qs["15"]=[
["Before buying lots of stock you should...|Test demand with a small batch|Borrow heavily|Skip planning","Good product photos show...|Clear light and several angles|Blurry details|Only the box"],
["Before sending goods you should confirm...|The money reached your account|A screenshot arrived|The buyer is friendly","A return policy should be...|Simple and clear|Hidden|Constantly changing"],
["Ads are worth it when...|Each sale earns more than it costs|They get likes|They are cheap","Stock records help you...|Reorder in time|Avoid customers|Skip taxes"],
["Cash flow is...|Money moving in and out|Total profit on paper|Your logo","Important supplier deals should be...|In writing|Verbal only|Secret"]
];
SPLIT.more["9"]=[
["Network marketing and pyramid schemes: a legal plan earns mainly from selling real products to real customers. A pyramid scheme earns mainly from recruiting and fees, and nearly everyone loses money.",
"Test the product first: before selling, use the product, compare its price with similar items and ask if you would buy it without any income opportunity. A product people want is the foundation.",
"Starter kits and stock: be careful of large upfront purchases and pressure to keep buying stock. Ask about buy back and refund terms and never spend money you cannot afford to lose.",
"Realistic income: most people in direct selling earn little, and many make a loss after costs. Ask for the company's income disclosure and calculate your own costs and time.",
"Checking a company: look at how long it has operated, its leaders, its product reviews, complaints and regulator warnings. Be wary of companies that stress joining over selling.",
"A first 30 day plan: set a small sales goal, list who may truly need the product, learn the facts and write down your costs and time. A plan keeps you honest about results."],
["Asking good questions: begin by asking about people's needs and listening to the answers. Recommend a product only if it actually fits, and be comfortable saying it does not.",
"Handling objections: when someone says it is too expensive or not for me, listen, answer with facts and respect their decision. Never use pressure or guilt.",
"Building a customer list: keep names, contact details permitted by the customer, what they bought and when to follow up. A tidy list helps you serve people better and reorder reminders.",
"Telling your story honestly: share why you use the product and what it did for you, without exaggeration. Authentic, modest stories earn more trust than big promises.",
"Respecting boundaries: friends and family are not a captive audience. Ask permission before pitching, accept a no with kindness and protect your relationships.",
"Time management: part time sellers should schedule fixed hours, track time spent and compare it with earnings. A simple weekly rhythm prevents the business from taking over your life."],
["Helpful content: share tips, tutorials and real customer questions instead of constant sales posts. People follow useful accounts and remember who helped them.",
"Small demos and events: show the product in a short live session or a small gathering, explain honestly what it can and cannot do and leave time for questions.",
"Messaging etiquette: do not add people to groups or send mass messages without permission. Keep conversations polite, short and easy to leave.",
"Customer service: respond quickly, explain delivery and returns clearly and fix mistakes. Good service creates repeat buyers, which is the strongest part of any direct selling business.",
"Careful claims: never promise cures, guaranteed income or lifestyle results. Use only the claims your company and the law allow, and avoid before and after promises you cannot prove.",
"Tracking leads and sales: record who you contacted, what happened and when to follow up, along with orders and costs. Numbers show whether your effort is working."],
["Ethical recruiting: invite people who may genuinely benefit, share honest facts including costs and income data, and give time to decide. Never pressure someone to join.",
"Coaching your team: set a few simple actions, celebrate small progress and listen to challenges. Lead by showing a realistic example rather than by hype.",
"Team goals and rhythm: agree on a weekly check in, a few shared targets and a simple training routine. Clear expectations help people see progress and avoid disappointment.",
"Handling setbacks: some people will quit and some months will be slow. Review what you can control, learn from results and avoid blaming or chasing people.",
"Following the rules: company policies and local laws cover claims, refunds, taxes and data. Read them regularly, follow them in all messages and report problems early.",
"Deciding whether to continue: every few months compare income, expenses, hours and stress. If you are not making a real profit, it is wise to change your approach or stop."]
];
SPLIT.qs["9"]=[
["A legal plan earns mainly from...|Selling real products|Recruiting fees|Secret deals","Before joining you should check...|Income disclosures and costs|Only the slogans|Nothing"],
["When someone says no you should...|Respect it politely|Push harder|Add them to groups","A customer list helps you...|Follow up and serve people|Spam strangers|Skip records"],
["Product claims must be...|Allowed and provable|Exaggerated|Secret","Mass messages should be sent...|Only with permission|Always|Never to anyone"],
["Ethical recruiting means...|Sharing honest facts and costs|Hiding fees|Pressure","Reviewing your results helps you...|Decide whether to continue|Avoid numbers|Quit instantly"]
];

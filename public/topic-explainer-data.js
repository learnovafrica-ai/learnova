/* Topic explainers. Key = course id | words before the first colon of the topic (with the colon).
   rows: [label, text or list, 'ol' for a numbered list]. ex: three [title, text] examples.
   fig: name of a figure in topic-explainer.js (window.TXF). To add a topic, add an entry here. */
window.TX={
 '12|Phishing:':{
  title:'Phishing',fig:'phish',cap:'how a phishing attempt moves, and where you can stop it',
  rows:[
   ['Definition','Phishing is a message that pretends to come from someone you trust so that you click a link, open a file or hand over private details.'],
   ['Purpose','The sender wants your passwords, bank or mobile money details, or access to your device, and wants them before you stop to think.'],
   ['Why it matters','It works on people, not machines, so good software cannot fully stop it. One careless click can open your email, and email can reset your other accounts.'],
   ['How it works',['The attacker copies a real company, bank or friend.','The message creates pressure: a locked account, a prize, a deadline.','You click and land on a fake page that looks real.','What you type goes straight to the attacker.'],'ol'],
   ['Types',['Email phishing: a mass message to thousands of people.','Smishing: the same trick by text message.','Vishing: a phone call pretending to be your bank.','Spear phishing: a message written just for you, using facts about you.']]
  ],
  ex:[
   ['A bank text','"Your account is locked, tap here now." Real banks do not ask you to log in through a text link. Open the bank app yourself instead.'],
   ['A boss asks for gift cards','An email that looks like your manager asks for urgent gift card codes. Check the sender address, then call your manager on a known number.'],
   ['A delivery notice','A short link says a parcel needs a small fee. You are not expecting a parcel. Delete it and report it as spam.']
  ],
  use:['Pause when a message feels urgent or too good to be true.','Read the full sender address and hover over links before you tap.','Go to the site or app yourself, never through the message.','Report it and delete it. If you did click, change that password and turn on two step login.'],
  risk:'Trusting a padlock icon or a familiar logo as proof. Both are easy to copy.'
 },
 '16|Cash flow:':{
  title:'Cash flow',fig:'cash',cap:'money in, money out, and the three possible results',
  rows:[
   ['Definition','Cash flow is the money that comes in and goes out over a set period, such as a week or a month.'],
   ['Purpose','It shows whether you can pay what is due and still keep something back, before a problem turns into debt.'],
   ['Why it matters','You can earn a decent income and still run short if the money arrives later than the bills. Cash flow is about timing as well as totals.'],
   ['How it works',['Write every amount that comes in this week.','Write every amount that goes out, fixed costs first.','Subtract money out from money in.','Read the result: positive, zero or negative.'],'ol'],
   ['Types',['Positive: more comes in than goes out, so you can save.','Zero: you break even, with no room for surprises.','Negative: you spend more than you receive, which leads to borrowing.']]
  ],
  ex:[
   ['A negative week','You receive 100 dollars and spend 120. Cash flow is minus 20. Cut 20 dollars of wants, or find 20 dollars more.'],
   ['A timing gap','Rent of 150 is due on the 1st, but your pay arrives on the 5th. A small cash buffer covers the gap so you do not borrow.'],
   ['Extra income','Selling snacks adds 30 dollars a week. Minus 20 becomes plus 10, and the extra goes to savings.']
  ],
  use:['Keep a simple weekly list of money in and money out.','Mark fixed costs such as rent, then variable costs such as food and airtime.','If the total is negative, fix the biggest variable cost first.','Build a small buffer for the days between bills and pay.'],
  risk:'Forgetting small cash spending, and counting irregular income as if it were certain.'
 },
 '13|Copying formulas:':{
  title:'Copying formulas',fig:'copy',cap:'copying a formula down a column; each copy shifts one row',
  rows:[
   ['Definition','Copying a formula means repeating it in other cells so Excel does the same calculation for every row or column.'],
   ['Purpose','You write the logic once and reuse it, which saves typing and keeps every result calculated the same way.'],
   ['Why it matters','A sheet with hundreds of rows would be slow and error-prone to type by hand. Copying keeps results consistent and easy to update.'],
   ['How it works',['Write the formula in the first cell, for example =B2*C2.','Select that cell and find the small square at its corner, the fill handle.','Drag it down. Excel copies the formula and moves each reference one row.','Check the last cell to confirm it points at the right row.'],'ol'],
   ['Types of reference',['Relative, B2: moves when you copy it. This is the default.','Absolute, $B$2: stays fixed, whichever cell you copy to.','Mixed, B$2 or $B2: locks only the row or only the column.']]
  ],
  ex:[
   ['A total column','Put =B2*C2 in D2 and drag it down. D3 becomes =B3*C3, D4 becomes =B4*C4, and so on.'],
   ['A share of the total','To find each item as a percent of the total in B10, write =B2/$B$10. The $ signs keep the total fixed while B2 moves down.'],
   ['Months across','Write =SUM(B2:B6) under January and drag it right. It becomes =SUM(C2:C6) for February.']
  ],
  use:['Write and test the formula in one cell first.','Drag the fill handle, or double-click it to fill to the end of the data.','Press F4 on a reference to lock it with $ when it must not move.','Spot-check the first, middle and last results.'],
  risk:'Copying a formula that needed an absolute reference, so one cell quietly points at the wrong row.'
 }
};

/* Topics that get 3 practical examples only (no diagram yet). Same key format as window.TX. */
window.TXE={
 /* Cyber Security, level 1 */
 '12|What cyber security protects:':[
  ['Your phone','A thief steals your unlocked phone and opens your email. A screen lock and a find-my-phone setting would have stopped it.'],
  ['Your accounts','Someone guesses a short password and logs into your social account. A long unique passphrase and two step login block that.'],
  ['Your data','A cracked laptop is taken to a repair shop. Backups mean you lose the laptop, not your photos and files.']],
 '12|Strong passwords:':[
  ['A passphrase','Replace "Sam2020!" with four random words such as "candle-river-tomato-seven". It is longer and easier to remember.'],
  ['One site leaks','A small shopping site is hacked. Because your email password is different, only that one account is at risk.'],
  ['Check your list','Open your three most important accounts and change any that share a password. Start with email and banking.']],
 '12|Two step login:':[
  ['Email first','Turn on a code from an authenticator app for your email. Even if someone knows the password, they cannot get in without the code.'],
  ['A stolen password','A phishing page captures your password. The attacker is stopped at the code prompt, and you get an alert to change it.'],
  ['A lost phone','Save your backup codes somewhere safe, away from the phone, so you can still sign in if the phone is lost.']],
 '12|Password managers:':[
  ['Setting up','Install a manager, create one strong master passphrase, then let it generate a new password the next time you sign up anywhere.'],
  ['Moving old logins','Each time you log in to an old account, let the manager save it and replace the old password with a generated one.'],
  ['Spotting a fake','The manager does not offer to fill in a login on a copycat site, because the address does not match. That is a free warning.']],
 '12|Spotting fake websites:':[
  ['A small spelling change','You see "paypa1.com" with the number 1. Close the tab and type the real address yourself.'],
  ['A short link','A text contains a shortened link to "update your bank". Skip it and open the bank app or site directly.'],
  ['A padlock that lies','A scam shop shows a padlock and a big discount. Check reviews and the address, because a padlock only means the connection is encrypted.']],
 '12|Privacy on social media:':[
  ['A birthday post','A public post with your full birth date gives criminals a security answer. Share only the day and month, or nothing.'],
  ['A holiday photo','Posting "away for two weeks" tells burglars your home is empty. Post the photos after you are back.'],
  ['A privacy check','Open the settings, set posts to friends only, hide your phone number and turn off location tags. It takes about ten minutes.']],
 '12|Public and shared devices:':[
  ['A cyber cafe','Open a private window, sign in, finish, then log out and close the whole browser before you leave.'],
  ['Saved password pop-up','If the browser offers to save a password, choose never. The next person could open the account.'],
  ['A borrowed phone','Use it for a quick call or map only. Do not sign in to your email or bank on someone else\'s device.']],
 '12|Phone security basics:':[
  ['A screen lock','Set a six digit PIN or fingerprint with a lock time of 30 seconds. A thief then cannot browse your phone.'],
  ['Updates','A pending update fixes a known security hole. Install it tonight while the phone charges.'],
  ['App permissions','A torch app asks for your contacts and microphone. Deny it, or delete the app and choose a different one from the official store.']],
 /* Financial Literacy, level 1 */
 '16|Why money skills matter:':[
  ['Tracking spending','A student writes down spending for one week and finds 15 dollars a week going on snacks. That is 60 dollars a month saved by choice.'],
  ['A surprise bill','Someone with a small emergency fund pays a 40 dollar repair from savings. Someone without one borrows at a high cost.'],
  ['Knowing where you stand','Adding up income and spending shows you can afford a 10 dollar monthly subscription, or that you cannot.']],
 '16|Income, expenses and net worth:':[
  ['Income and expenses','You earn 300 dollars a month and spend 260. Your monthly surplus is 40 dollars.'],
  ['Net worth','You own a phone worth 120 and have 80 in savings, and you owe a friend 50. Net worth is 120 + 80 - 50 = 150 dollars.'],
  ['Watching it grow','Check net worth every three months. If it goes up, your habits are working, even when the first numbers are small.']],
 '16|Needs, wants and budgeting:':[
  ['Sorting a list','Rent, food and transport are needs. Streaming, takeaway and new shoes are wants. Mark each item in your own list.'],
  ['The 50 30 20 split','On 500 dollars: 250 for needs, 150 for wants, 100 for saving or debt. Adjust the shares to fit your life.'],
  ['A tight month','If needs take 70 percent, shrink wants first and keep a small saving habit, even 5 dollars.']],
 '16|Money and values:':[
  ['Top three goals','You choose family, education and safety. Now a new phone upgrade ranks below a course fee and an emergency fund.'],
  ['Regret test','Before a purchase, ask if you will be glad you bought it next week. Items that fail the test go on a wait list.'],
  ['Matching spending','If travel matters most, cut small daily extras and put the saved amount into a travel fund every month.']],
 '16|How money works:':[
  ['Ways to earn','A person earns wages from a job, profit from selling snacks and rent from a spare room. Each is a different income source.'],
  ['Inflation','If bread costs 1.00 today and prices rise 5 percent a year, it costs 1.05 next year. Cash kept idle buys less.'],
  ['Save or invest','Money for rent next month stays in safe savings. Money you will not need for years can be put to work in investments.']],
 '16|Banks and mobile money:':[
  ['Comparing fees','Two wallets send 50 dollars: one charges 0.50 and the other 1.50. Over 20 transfers, that is a 20 dollar difference.'],
  ['PIN safety','Someone calls claiming to be support and asks for your PIN. Hang up. Real providers never ask for it.'],
  ['The record','Use a statement or transaction history to review last month and spot a charge you do not recognise.']],
 '16|Smart shopping:':[
  ['A list','Write the shopping list before you leave. Items not on it wait until the next trip.'],
  ['The 24 hour rule','You want 60 dollar headphones. Wait a day. If you still want them and they fit your budget, buy them.'],
  ['A sales trick','"Buy 3 for 12" when one costs 5 makes you spend more than you planned. Buy only the one you need.']],
 /* Excel for Work, level 1 */
 '13|The Excel screen:':[
  ['Finding a cell','Look at B3: column B, row 3. Click it, type 25 and press Enter. The highlight moves down to B4.'],
  ['Adding a sheet','Click the plus at the bottom to add a sheet and name them January, February and March.'],
  ['Undo a mistake','You delete a column by accident. Press Ctrl and Z and it returns.']],
 '13|Entering and formatting data:':[
  ['One record per row','A class list has one student per row, with Name, Class and Score in separate columns.'],
  ['Number formats','Select the price column and apply currency format so 5 shows as 5.00 and totals look consistent.'],
  ['Fit the columns','Double-click the edge of a column header so it widens to fit the longest entry.']],
 '13|First formulas:':[
  ['A total','In B8, type =SUM(B2:B7) to add six expenses. It updates when you change any of them.'],
  ['An average','In C2, type =AVERAGE(B2:B6) to see the average of five test scores.'],
  ['Highest and lowest','Use =MAX(B2:B10) and =MIN(B2:B10) to show the best and worst sales day.']],
 '13|Cells, ranges and selecting:':[
  ['Select a range','Click A1, hold Shift and click C5 to select 15 cells in one go.'],
  ['Select everything','Press Ctrl and A to select the whole sheet, then set one font for all of it.'],
  ['Check before acting','Before you press Delete, look at the highlighted area. A wrong selection can clear more than you meant.']],
 '13|Basic formatting:':[
  ['Header row','Make the top row bold with a fill colour so the headings stand out from the data.'],
  ['Percent format','Type 0.25 and apply percent format. It shows 25%, but the stored value is still 0.25.'],
  ['Borders','Select the table and add borders so a printed page is easy to read.']],
 '13|Common functions:':[
  ['COUNT','=COUNT(B2:B20) tells you how many cells in a column contain numbers, for example how many sales were recorded.'],
  ['A mixed set','In a grades sheet: =AVERAGE for the mean, =MAX for the top mark and =MIN for the lowest mark.'],
  ['Typing a range','Type =SUM(, drag across B2 to B10 and press Enter. Excel fills in the range for you.']],
 '13|Saving and printing:':[
  ['A clear file name','Save as "budget-2026" rather than "Book1". You will find it in seconds next month.'],
  ['Fit to one page','Open print settings, choose Fit All Columns on One Page, and check the preview so nothing is cut off.'],
  ['Save often','Press Ctrl and S every few minutes while you work, so a power cut does not lose your changes.']]
};

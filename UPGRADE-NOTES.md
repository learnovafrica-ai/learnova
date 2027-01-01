# More fun acronyms

- More Brain teaser acronyms. Cache `learnova-v287`.

# Fun acronyms for Brain teasers

- Number codes, text slang and surprising acronyms (`public/acronyms.js`). Cache `learnova-v286`.

# Visitor page: bolder offline card

- Orange card with a no-signal mark and a Practise now button (`public/landing.js`). Cache `learnova-v285`.

# Advanced practice by topic

- Every Advanced topic has over 500 questions and can be picked on the Practice page. Cache `learnova-v284`.

# Practice: Normal and Advanced

- The A B C D circles are replaced by a Normal/Advanced switch. Advanced questions are in `public/practice-adv.js` (four core subjects). Cache `learnova-v283`.

# Practice: 500+ questions for three subjects

- English Language, Integrated Science and Social Studies get extra questions from fact tables at the end of `public/practice-gen.js`. Cache `learnova-v282`.

# Practice: more acronym questions

- About 400 more short forms in `public/acronyms.js`, and every one is now also asked in reverse. Cache `learnova-v281`.

# Practice: Acronyms question type

- Asks what letters stand for in the chosen subject. The words are in `public/acronyms.js`. Cache `learnova-v280`.

# Practice subject emojis stay

- `pro.js` no longer removes the icons on Practice subject cards. Cache `learnova-v278`.

# Merchant app

- `/merchant.html` can be installed as its own app, with a learnOVA MERCHANT icon. Cache `learnova-v277`.

# Admin app icon

- The admin app now uses a learnOVA ADMIN icon (`public/img/admin-icon-*.png`). Cache `learnova-v276`.

# Alerts for admin and merchants

- Stars now need a Submit tap.
- Merchants get phone notifications (turned on at `/merchant.html`) and an email (needs `RESEND_API_KEY`) for new deposits, withdrawals and lesson payments.
- Admin: the notifications button is always visible until allowed, and each new alert sounds again. Cache `learnova-v275`.

# Ratings and comments

- Stars and "What do you have to say?" are now two different cards. Each hides once used.
- Public comments show the learner's profile photo (or first initial). Cache `learnova-v274`.

# Visitor page: offline card

- A card under the Jobs and Practice boxes says Practice and some books work offline. Cache `learnova-v273`.

# Offline panel

- With no internet, `public/offline.js` shows a panel with Practice and the built-in E-books. The essay test is hidden while offline. Book covers are saved for offline use. Cache `learnova-v272`.

# Practice page redesign

- Subject cards with question counts, answer-sheet style options and progress, score ring, Surprise me, keys 1-4 or A-D. Code in `public/practice.js` and the end of `public/pc.css`. Cache `learnova-v270`.

# Practice: essay test opens from one tab

- The essay test on the Practice page is closed by default. Tap "Essay test" to open it. Cache `learnova-v269`.

# Practice: Fun and real life has 1,000 questions per set

- `public/fun-gen.js` builds Brain teasers, Money sense, Everyday science and Ghana and Africa up to 1,000 each, including the hand-written ones. Cache `learnova-v268`.
- Country facts are in the `AF` table in that file; update it when a capital or currency changes.

# Certificate QR code

- Each certificate now has a QR code (`public/qr.js`) that opens `/portfolio.html` and says whether the certificate is real (`/api/certificate/check`). Certificates printed before this have no code.

# Visitor page: sign in for company training, and FAQs

- Company training requests now need an account, on the visitor page, on `/training.html` and on the server. After signing in from there, the user lands on the form.
- The visitor page menu has a new FAQs page (answers are in `public/landing.js`). Cache `learnova-v246`.
- Practice on the visitor page opens the app's Practice page without an account. The essay test is hidden there. Cache `learnova-v247`.

# Work tab: Programmes and Guides

- Programmes: a short list of official programme pages (`public/work-programs.js`, checked 31 Dec 2026) plus company submissions. Approve them in Admin > Jobs. They hide after the closing date.
- Guides: getting a job, and starting a small business in Ghana. Recheck the ORC fees from time to time.
- Cache `learnova-v233`.

# Sign in with Google (Gmail)

- New button on the sign in and sign up screen. It appears only when `GOOGLE_CLIENT_ID` is set on the server. Cache `learnova-v231`.

- Fixed: the sign up form had no name box, so email sign up always failed with "Please type your name".

- Added a privacy policy at `/privacy.html`, linked from the sign in screen and the sitemap. Cache `learnova-v232`.

Setup:
1. In Google Cloud Console, open Google Auth Platform and fill in the app name and support email. Set Audience to External and publish the app.
2. Create a client of type "Web application". Under Authorized JavaScript origins add `https://www.learnovafrica.com` and `https://learnovafrica.com`. No redirect URI is needed.
3. Copy the Client ID into the host's environment variables as `GOOGLE_CLIENT_ID`, then redeploy. No client secret is used.

The first time an existing password account uses Google, its old password is replaced and other devices are signed out. "Forgot password" sets a new one.

# Mastery in Trading: full Premium lessons

- Added `premium-lessons/41-0.json` to `41-3.json` (40 lessons). Listed in `public/full-lessons.js`. Cache `learnova-v216`.

# GenAI and LLMs: full Premium lessons

- Added `premium-lessons/40-0.json` to `40-3.json` (8 lessons). Listed in `public/full-lessons.js`. Cache `learnova-v215`.

# Advanced AI Topics: full Premium lessons

- Added `premium-lessons/39-0.json` to `39-3.json` (8 lessons). Listed in `public/full-lessons.js`. Cache `learnova-v214`.

# Deep Learning: full Premium lessons

- Added `premium-lessons/38-0.json` to `38-3.json` (8 lessons). Listed in `public/full-lessons.js`. Cache `learnova-v213`.

# Machine Learning: full Premium lessons

- Added `premium-lessons/37-0.json` to `37-3.json` (40 lessons). Listed in `public/full-lessons.js`. Cache `learnova-v212`.

# Food and Nutrition: full Premium lessons

- Added `premium-lessons/36-0.json` to `36-3.json` (40 lessons). Listed in `public/full-lessons.js`. Cache `learnova-v211`.

# Anime Creation: full Premium lessons

- Added `premium-lessons/35-0.json` to `35-3.json` (40 lessons). Listed in `public/full-lessons.js`. Cache `learnova-v210`.

# Lifestyle and Daily Routines: full Premium lessons

- Added `premium-lessons/34-0.json` to `34-3.json` (40 lessons). Listed in `public/full-lessons.js`. Cache `learnova-v209`.

# Civil Engineering: Premium Level 1

- Added `premium-lessons/33-0.json` (10 lessons) and `33-1.json` to `33-3.json` (40 lessons in all). Listed in `public/full-lessons.js`. Cache `learnova-v208`.

# Agribusiness: full Premium lessons

- Added `premium-lessons/32-0.json` to `32-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v206`.

# Agricultural Science: full Premium lessons

- Added `premium-lessons/31-0.json` to `31-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v205`.

# Data Science: full Premium lessons

- Added `premium-lessons/30-0.json` to `30-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v204`.

# Political Science: full Premium lessons

- Added `premium-lessons/29-0.json` to `29-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v203`.

# Psychology: full Premium lessons

- Added `premium-lessons/28-0.json` to `28-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v202`.

# Health & Pharmaceutical Science: full Premium lessons

- Added `premium-lessons/26-0.json` to `26-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v201`.

# Plumbing Fundamentals: full Premium lessons

- Added `premium-lessons/25-0.json` to `25-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v200`.

# Electrical Fundamentals: full Premium lessons

- Added `premium-lessons/24-0.json` to `24-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v199`.

# Health & Wellbeing: full Premium lessons

- Added `premium-lessons/23-0.json` to `23-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v198`.

# Master Spanish: 10 topics per level

- Added 4 lessons to each level (16 in all), Standard text in `public/course-split.js` and full Premium lessons in `premium-lessons/27-*.json`. The practical stays last (topic 10). Test questions unchanged. Cache `learnova-v197`.

# More core-subject practice questions

- `bot-pq.json` grew from 276 to 625 questions. Senior High Core Mathematics (102), English Language (101), Integrated Science (103) and Social Studies (103). Cache `learnova-v187`.

# Livelier Practice

- New level "Fun and real life" (24 questions in 4 subjects). New question types: Quick fire and True or false.
- Points, streaks, progress bar, one 50:50 per round, personal best, review and retry of missed questions.
- learnOVA comments after every answer and on the final score, aloud or as text. Cache `learnova-v186`.

# Three courses withdrawn

- Network Marketing, Health and Safety and Crypto for Beginners are removed from the Standard and Premium lists, search, Practice and the bot's price list. The server refuses purchases, unlock codes and prizes for them.
- Learners who already own one keep it under My courses. Cache `learnova-v185`.

# Master Chinese: full Premium lessons

- Added `premium-lessons/22-0.json` to `22-3.json` (40 lessons, all four levels). Listed in `public/full-lessons.js`. Cache `learnova-v184`.

# AI Tools Essentials: Premium Levels 3 and 4

- Added `premium-lessons/6-2.json` and `6-3.json` (11 full lessons each), so course 6 now has all four levels. Listed in `public/full-lessons.js`. Cache `learnova-v183`.

# Talking to the bot

- The keyboard no longer opens by itself when the bot opens or the microphone fails. In the full chat, after a spoken question the bot listens again when it finishes answering. Mic problems now say what is wrong. Cache `learnova-v182`.

# Learner emails, E-books and verified badge

- Learners are emailed for deposits, withdrawals, lesson payments, new courses, merchant applications, practical reviews, job and service approvals, marketplace orders and password changes (plus the existing sign up, reset code and course finished emails). Uses `RESEND_API_KEY` and `MAIL_FROM`.
- Library is now E-books, with 11 designed covers in `public/img/covers/`, also used as page 1 of each PDF.
- The verified mark is a blue badge on the profile picture, no longer a tick after the name. Cache `learnova-v181`.

# No old layout on refresh

- A loading screen now stays up until the app has finished arranging itself, so the older 5-tab bar no longer flashes. Cache `learnova-v180`.

# Icons and admin install

- Learner app icons now show the full learnOVA logo (they were cropped). New `favicon.ico` for search results.
- Admin app uses the supplied "Learn Spanish" picture.
- The learner app now lives at `/app` (same app id), so it no longer covers `/admin.html` and both can be installed. Cache `learnova-v179`.

# Install the admin page

- The admin page can be installed as its own app ("LN Admin"): `public/admin.webmanifest`, `public/admin-install.js`, `public/img/admin-192.png`, `admin-512.png`. Cache `learnova-v178`.

# Admin notifications and cedi prices

- Admin page: a Notifications panel (refreshes every 20s) with everything waiting for approval and new learners, plus optional phone notifications. New file `public/admin-alerts.js`.
- Prices and wallet show in cedis by default, with a Cedis/Dollars switch on Courses and Cart. New file `public/currency.js`.
- The cedi rate is set on the admin page (starts at 11.97). Prices are still stored and charged in dollars. Cache `learnova-v177`.

# Emailed reset codes and new Standard prices

- "Forgot password" now emails a 6 digit code to the learner's own sign-up address (new route `/api/forgot`). Codes last 30 minutes; 5 wrong tries cancel a code. Admin-made codes still work.
- Needs `RESEND_API_KEY`, and `MAIL_FROM` on a domain verified in Resend. Resend's test sender only reaches the Resend account owner.
- Standard prices now run from $4.50 to $15 in 50 cent steps. Premium prices unchanged. Cache `learnova-v176`.

# Full lessons in Premium courses

- 54 levels of long-form lessons added in `premium-lessons/` (one file per course level). Upload this folder with the app.
- Premium owners see a "Full lesson" under each topic and "Read the full lessons for this level" in the level outline. New file: `public/full-lessons.js`.
- Locked on the server: new route `/api/lessons` answers only Premium owners (and the admin). Standard courses are unchanged.
- All four levels: courses 1, 2, 3, 4, 5, 7, 8, 11, 12, 13, 14, 18, 20. Levels 1-2 only: course 6. Cache `learnova-v175`.

# Side menu, Feed and Friends

- The bottom bar is Home, Practice, Courses, Work. Tapping the avatar on Home opens a side menu with Social, Learn and Wallet groups. New files: `public/social-menu.js` and `public/social-menu.css`.
- Community moved from the bottom bar into the menu. Feed is back (saved posts show again) and Friends is new (Following, Followers, Find), using the existing `/api/feed/*` routes.
- Reported feed posts show on the admin Reports tab and can be removed there. Cache `learnova-v147`.
- The menu has no logo and no Profile row; the profile page opens from Settings. Cache `learnova-v148`.
- The bottom Profile tab is removed. Cache `learnova-v149`.
- New Home hero card, with the Instagram card directly under it. Cache `learnova-v150`.
- Simpler hero card: date, greeting, search bar. Cache `learnova-v151`.
- Back returns to the previous screen and scroll position, and is on every screen except Home. Cache `learnova-v152`.
- Menu: Home and Courses removed, Wallet group first. Builder mode card removed from Work. Cache `learnova-v153`.
- Community is now Chat: Chats (people you follow) and Groups. People finder, mentors, partners, classes and live sessions are off this screen (their data and routes are kept). Following someone lets you message them. Cache `learnova-v154`.
- Hero card redesigned from a reference image: light card, headline, learner photo, three facts. Cache `learnova-v155`.
- One-time unlock codes: admin page > Codes makes them; learners enter one on a course in the cart (`/api/redeem`). Cache `learnova-v156`.
- Practice: every course is in the Subject list (Beginner only unless owned). Home: Explore cards sit after Daily Challenge. Cache `learnova-v157`.
- The bot knows the new menu, Feed, Friends, Chat and unlock codes (`bot-app-kb.js` and its offline answers). Restart the server to load it. Cache `learnova-v158`.

# Practice tab; games removed

- The Search tab is now Practice (`public/practice.js`): topic, education level, course or subject, question type, number of questions.
- Questions come from the learner's own courses (up to the level reached) and from `bot-pq.json` (Senior High and University), served as `/practice-bank.json`.
- Games are removed from the menus and the bot; an old "games" link opens Practice. Course search stays behind the search button on Home. Cache `learnova-v143`.

# Simple Home screen (replaces the feed)

- Home is now a dashboard: greeting, daily goal, streak, daily challenge, quick actions and My courses. The new file is `public/home-dash.js`; `public/feed.js` is removed.
- The feed, stories, likes, comments, followers and the discovery cards are gone from the screens. Search now finds courses only. The server code and saved posts are untouched.
- The earlier notes below about stories and feed cards no longer apply. Cache `learnova-v142`.

# The bot can open any screen

- "Open ...", "take me to ..." and "show me ..." now reach every screen and tab: Builder mode, wallet, messages, groups, classes, live, marketplace, portfolio, course types and the rest. The list is `PLACES` in `public/index.html`. Cache `learnova-v141`.

# The bot knows the new changes

- `bot-app-kb.js`: new entry for the feed, stories, private story replies and discovery cards; Builder mode entry now says where to find it and that it belongs to Premium courses.
- "Open builder mode" takes the learner there. Cache `learnova-v140`.

# Discovery cards in the feed

- Between posts, every 5 to 10 posts, the feed shows one card in turn: Weekly Builder Challenge, People you may know, Courses to explore.
- People you may know is a row of profile cards (up to 10) that swipes left and right: picture, name, followers, and the learning goal only if that person made their Community profile visible. Cache `learnova-v139`.
- A feed with 5 posts or fewer shows no card. A card with nothing to show (no one left to follow, no challenge) is left out. Cache `learnova-v137`.

# Builder mode wording

- Under the "built" counter and in the empty list it now says to finish all four levels of a Premium course.
- The filter next to Built is now "Premium courses" (was "All courses"). Cache `learnova-v136`.

# Builder mode in the profile menu; course type notes

- Builder mode is now in the profile menu (and the desktop sidebar), as well as the Work tab.
- Courses > Premium says "Fully practical, with Builder mode after each course." Standard shows no note. Cache `learnova-v135`.

# Private story replies and likes

- Stories have no comment button. Other people can like and send a message; the message goes to the poster's chats (Community > Chats) as "Replied to your story: ...".
- Only the person who posted a story sees how many likes it has. The server leaves the number out for everyone else.
- A story reply starts a chat even if the poster has not opted in to messages from the Community page.
- Normal posts are unchanged. Cache `learnova-v133`.

# Updates show on the first open

- Problem: after an update, the first open showed the old design and only the next open showed the new one, because `public/sw.js` served saved CSS and JavaScript first.
- Now pages and code are fetched from the server first; the saved copy is used only when offline or when the server returns an error. Pictures still load from the saved copy.
- `server.js` sends an ETag for code files, so unchanged files are not downloaded again.
- Phones still on the old version reload once by themselves when the new one takes over, unless the learner has already tapped or typed. Cache `learnova-v132`.

# Group voice calls now ring the other members

- Problem: starting a call only added you to a call room. Nobody else was told, so no phone rang and nobody saw a call coming.
- Now, when the first person joins a group or class call, the server rings everyone else in that group: (1) a push notification that vibrates and stays on screen with a Join call button, even when the app is closed (`push.js`, short life and high urgency so it rings now); (2) an **incoming call banner** inside the app on any screen, with a ring tone, vibration, Join and Decline (`public/call-ring.js`, checks `/api/c/ringing` every 5 seconds). When the app is open on screen the banner is used and no second notification is shown.
- It rings once per call (not again if the caller hangs up and calls straight back within 45 seconds), never rings the caller or people outside the group, and the everyone room never rings. People already in the call stop seeing the banner.
- **Settings > Notifications > Group call alerts** (on by default). The first time someone starts a call the app also offers to turn notifications on so friends can ring them when the app is closed; the banner offers it too. Phones that never allow notifications still get the in-app banner while the app is open.
- Class calls ring the teacher and class members in the same way.
- Tests: `test-push.js` now also covers the group call flow. Cache `learnova-v130`.

# Food and Nutrition cover

- The course cover is now the balanced-plate photo (`public/img/photos/food-course.jpg`, set in `CIM` in `public/index.html`) instead of the drawn `c-food.svg`. Cache `learnova-v129`.

# Noise check while reading

- Before the bot reads a course topic, library text or Teacher lesson aloud, it listens to the room for about 2 seconds. If the place is noisy it does not start and says: "Guess you are busy or the place is too noisy. Learning works best in a quiet place. I will be here anytime." (bubble and voice). Tapping Start reading again within 2 minutes reads anyway.
- While it reads, about every 2.5 minutes it pauses for under 2 seconds, listens, and carries on if it is quiet. If it is noisy it stays paused and says the same message; tap Resume when ready.
- Privacy: the microphone is on only for those short moments, only loudness is measured on the device, nothing is recorded, stored or sent. The browser asks permission first; if the learner says no the bot never asks again and just reads. Turn it off in Settings > learnOVA > Noise check while reading.
- Rule: noisy means louder than -45 dB for 60% of the listening time (`NOISY_DB`, `NOISY_SHARE` at the top of `public/quiet-check.js`), so one cough or a short bang does not count. Phone microphones differ, so adjust these two numbers if it is too eager or too relaxed.
- Files: `public/quiet-check.js` (new), `public/index.html`, `public/sw.js` (cache v128), `test-quiet.js` (new; fake microphone).

# Bot voice: reset a stuck speech engine

- Reports said the bot stayed silent when greeting and when replying. None of the Teacher, reminder or card changes touch the voice code (checked file by file against the original upload), so this hardens the voice instead: `speak()` now wakes the engine before talking, and if a line has not started within 1.4 seconds it resets the engine and says it once more. The engine is also reset every time the app comes back to the screen, which is when Android browsers most often leave it stuck. Cache `learnova-v127`.
- If it is still silent: check the speaker button in the chat header is on (it looks dimmed when off), Settings > Voice > test voice, and that the phone's media volume is up and the phone is not on mute.

# Teacher lessons can be read aloud (optional, like courses)

- Every Teacher lesson now starts with the same box as the courses: **Let learnOVA read this to you** with Start reading, Pause, Back a sentence and Start over. It never starts by itself.
- The bot reads the whole lesson: each part, the everyday analogy, the steps of each picture, words to know, mistakes and the recap. It does not read the Test yourself answers, so the test stays a test. Reading pauses on headings, remembers where the learner stopped and continues later.
- While the Teacher window is open the bot is shown above it (bottom right) so the learner sees it read. Closing the window or going Back stops the reading. The small speaker next to each part still reads just that part.
- Uses the course reader (`read-aloud.js`, `LNReadBox`) and the voice and speed chosen in Settings. Cache `learnova-v126`.

# Study reminders about every 6 hours (real push, works with the app closed)

- New setting **Settings > Notifications > Study reminders every 6 hours** (on by default once notifications are allowed). It asks "Have you learnt something today?" or "Continue your lesson" (it names the course and level the learner stopped at), and says "Your lesson is ready" when a paid Teacher lesson is confirmed but not started.
- Sent by the server with Web Push, built with Node's own crypto (`push.js`, no packages, VAPID keys are made once and kept in the data file). The reminder arrives even if the app is closed. No reminder is sent at night (22:00 to 07:00 on the learner's own clock) or within 3 hours of the learner using the app.
- Only real browser push services (Google, Mozilla, Apple, Microsoft) are ever contacted, never an address a user could type in. Dead devices are dropped automatically. One phone belongs to one account at a time.
- The Send a test notification button also sends a real push when this device is subscribed.
- Where push is not available (for example iPhone Safari outside the Home Screen app), the app shows the same reminder every 6 hours while it is running.
- Needs the site on HTTPS (already true on your host). Service worker cache `learnova-v125`.
- Tests: `test-push.js` (subscribes like a phone, decrypts the message, checks the signature, quiet hours, the 6-hour gap and cleanup). `npm test` runs it. Tuning for tests only: `PUSH_GAP_MS`, `PUSH_TICK_MS`, `PUSH_SEEN_MS`.

# Teacher: lessons are made in the background, and failures show their real reason

- Fixes "The lesson could not be made this time". The lesson is now written in the background and the phone checks every 4 seconds, so a slow AI no longer drops the connection. If the AI answer is cut off, empty or in the wrong format, the server retries once with a shorter lesson and a smaller token limit.
- If it still fails, the learner keeps their paid lesson (Try again), the admin gets an email with the real reason, and `/admin.html` > Lessons shows "Last lesson error". Use **Bot AI > Test the AI now** to find the cause (wrong key, URL or model, free limit, or a "thinking" model that spends its whole budget thinking).
- The Teacher button in the chat header no longer wraps onto two lines. Cache `learnova-v121`.

# OVA Teacher: $1 lessons paid to a merchant (not through the wallet)

- **What learners do.** Say "teach me <topic>" to the bot (or tap **Teacher $1** in the chat header). They pick a topic and a merchant, get a code (LSN-XXXXXX), pay the merchant, enter their payment reference and wait. After the merchant confirms, **Start my lesson** writes a full lesson: 7 to 9 sections from the basics to practice, an everyday analogy per section, a picture per section, key words, mistakes, 4 test-yourself questions and a recap. Finished lessons stay under **My lessons** and reopen free. Plain "explain X" questions stay free.
- **Not in the wallet.** Lesson payments are stored as `lessons/LSN-...` records. `wallet()` never reads them, so they add nothing and take nothing: the balance is identical before and after (covered by `test-teacher.js`). They are not shown in wallet or deposit history.
- **Still auditable.** The merchant sees each payment on `/merchant.html` (Teacher lesson payments) and presses **I received the money**. The admin sees every lesson payment on `/admin.html` > **Lessons** with totals collected per merchant, and can confirm or reject too. Learners can text the merchant about a lesson payment like a deposit.
- **Safety for the learner's dollar.** The AI must be switched on or no payment is started. Harmful topics are screened before paying. The lesson is only made after confirmation; if the AI fails the lesson stays paid and can be retried; if the teacher refuses the topic at that point the record becomes "rejected" with a note and the merchant should refund (admin Lessons tab).
- **Illustrations.** The AI returns picture specs (flow, cycle, parts, compare, timeline, tree, bars), validated on the server; `public/bot-teacher.js` draws them as SVG. Nothing the AI writes is run as code, and all text is escaped.
- **Settings.** `TEACH_PRICE` (default 1, minimum 0.5), `TEACH_MAX_TOKENS` (default 6000). Needs the same AI key as the bot.
- **Not handled by the app.** The $1 stays with the merchant. Settling it with you (the platform) is done outside the app; use the admin Lessons totals.
- Files: `server.js`, `bot-brain.js` (`teach`, `vetTopic`), `bot-app-kb.js`, `public/bot-teacher.js` (new), `public/index.html`, `public/merchant.html`, `public/admin.html`, `public/sw.js` (cache v119), `test-teacher.js` (new, 28 checks; `npm test` runs it).
- Known: `test.js` has one failing check ("everyone has the general room...") that fails on the original upload too.

# Admin: "Bot AI" test tab

- Admin page (`/admin.html`, signed in with ADMIN_EMAIL) has a new **Bot AI** tab with a "Test the AI now" button. It sends one tiny message to your AI provider and says in plain words whether it works, or what is wrong: missing key or model, URL not ending in `/chat/completions`, a refused key (401/403), a wrong model or address (404/400), the free limit (429), no answer text, or no network. The key is never shown in full.
- Files: `bot-brain.js` (`diag`), `server.js` (`/api/admin/bottest`, admin only), `public/admin.html`, `public/sw.js` (cache `learnova-v99`), `test-bot.js` (6 new checks).

# Bot: topic and course check-ins stay in the small card

- After a topic is read aloud, a level test is passed or a course is finished, the bot's "Any questions, or shall we proceed?" check-in now opens in the small card beside the bot, not the full-screen chat page. "I have a question" opens the card's typing box, the chips (explain simply, example, quiz me, continue) work in the card, and the microphone does not start by itself. The full chat is still opened by the profile menu and by the "Read it all in the big chat" button. PDF reading still opens the full chat.
- Files: `public/bot-talk.js` (new `ovaOpenMini`, `ovaFocusMini`), `public/bot-topic.js`, `public/sw.js` (cache `learnova-v98`).

# Bot: PDFs are always read by the built-in helper

- Reading a PDF posted on the home feed, and questions about it ("summarize it", "what does the PDF say about X"), no longer call the AI. The phone answers instantly and for free, so it works with no key, a wrong key or an exhausted free tier. The old "I am not connected to my AI brain" message is gone.
- The text extraction (`public/home-pdf.js`) now keeps line breaks, so the helper can tell headings from body text. A summary lists each section as "Heading: first sentence". A question returns the sentences that really contain the asked words (whole words, never headings), or says it could not find it. Scanned or image-only PDFs still cannot be read. Only the first 14 pages / 7,000 characters are used.
- Files: `public/bot-ai.js`, `public/home-pdf.js`, `public/sw.js` (cache `learnova-v97`).

# Bot: deeper explanations, answers that match the question, card that follows the bot

- **Deeper teaching.** Asking the bot to explain the open lesson, a course by name, or a PDF it read now always gets the full teaching answer (plain meaning, why it matters, how it works step by step, worked example, common mistakes, a practice question). Problems get a "find the solution" answer: cause, best fix with steps, alternatives, how to check. Named courses bring their overview and level outlines (never paid lesson text or test answers) so the bot can explain what a course covers. Open-lesson text sent to the bot went from 2,200 to 6,000 characters, lesson notes from 4 x 1,800 to 5 x 2,200, and answer budgets rose (main 1,400 tokens, deep 3,200).
- **Answers that match the question.** (1) The persona has a "STAY ON THE QUESTION" section: sources are found by keyword and may be unrelated, so the bot must ignore them when they do not fit and make its first sentence answer what was asked. (2) Short follow-ups ("why?", "give an example") borrow the topic of the last question when searching. (3) On the phone, a question such as "what is a python library?" no longer triggers the app command "open the Library" (same for story, quiz, game, party, joke, free course): only real commands run app actions. Short "price/cost" lookups no longer hijack explain-type questions. (4) The no-AI fallback no longer returns a loosely matching app fact or a random first sentence: it needs an app cue or real keyword overlap, otherwise it says it is not sure.
- **Card stays with the bot.** The tap-the-bot card (and the welcome speech bubble) now follow the bot frame by frame while it is dragged, flies, wanders, dances or the window is resized or rotated.
- Files: `bot-brain.js`, `public/bot-ai.js`, `public/bot-talk.js`, `public/sw.js` (cache `learnova-v96`), `test-bot.js` (7 new checks, 56 in total pass).
- Not tested against the real Anthropic API from this workspace (no key); the request format is covered by the mock. Watch the first day of logs: deeper answers use more tokens, so check `BOT_TOKENS_PER_DAY` (default 90,000) and `BOT_DEEP_PER_DAY`.

# Home card with a new picture every day (learnOVA)

- The top card on Home is now a picture with "Good morning, <first name>" on it (good morning, afternoon or evening by the clock), plus the date. It cycles through 10 pictures, one per day, so everyone sees the same picture on the same day.
- The streak chip, tip button, course progress, level steps, main button and quick links moved into a panel directly under the picture. Nothing was removed.
- New: `public/home-photo.js`, `public/home-photo.css`, `public/img/hero/h1.jpg` to `h10.jpg`. To change the pictures, replace those files (keep 3:4-ish portrait pictures). To change the order, edit `dayIndex()` in `home-photo.js`.

# Class voice notes, board PDFs and profile pictures (learnOVA)

- **Voice notes**: in a class, open Chat and tap the microphone. Record up to 60 seconds, then Send or Cancel. Everyone in the class can play it (play, pause, progress bar). Voice notes are private to the class: they are not public links.
- **PDF on the class board**: the teacher attaches a PDF (up to 4 MB, max 30 per class) when posting. Students and the teacher see a PDF card with a Download button. Students do not upload to the board.
- **Profile pictures**: Profile, Change picture. Upload a photo (cropped square and shrunk on the device, max 250 KB) or pick one of 21 avatars (16 emoji plus the 5 cartoon avatars that were already in the app). Pictures show in Community (people, chats, partner, class header, members and chat, group chat) and in Work (jobs, marketplace, orders, talent, applicants, public portfolio page) and on the round button at the top.
- **Storage**: files are NOT put in the JSON database. They live in `UPLOAD_DIR` (default `data/uploads`). If Supabase is configured they are also copied to a private Storage bucket (`SUPABASE_BUCKET`, default `learnova-files`, created automatically), so they survive a redeploy on Render free. That Supabase Storage copy could not be tested without network access, so check it once after deploying: upload a photo, redeploy, reload. Without Supabase you need a persistent disk for `data/`.
- **Safety**: file types are checked by their first bytes, not the name the browser gives. Avatar photos are public by an unguessable address; voice notes and PDFs are only served to members of that class. Removing a post, or deleting a class, deletes its files. Voice notes: 8 per minute per person.
- **Security fix (not requested)**: the generic `/api/db` endpoint let any signed-in user read or list any stored document, including class join codes and direct messages. It now allows only the paths the app actually uses.
- New files: `public/community-media.js`, `public/community-media.css`. Edited: `server.js`, `index.html`, `portfolio.html`, `sw.js` (v71).
- Tested in headless Chromium with a fake microphone (record, send, play, cancel, PDF post and download, photo and preset avatars, avatars in Community and Work) and 212 existing checks pass. Not tested: real phone microphones and Supabase Storage.

# Bot show: sing, dance, laugh, jokes (learnOVA)

Ask the bot (typed or by voice, in the big chat or the small tap-the-bot card):
- **Sing**: "sing", "sing happy birthday" (uses the learner's first name), "sing twinkle twinkle", "sing the robot song". Four songs: The Learning Song and Robot Boogie (original), Twinkle Twinkle and Happy Birthday (public domain). Karaoke lyrics on a stage card, a Stop button, the bot's mouth and arms follow the tune.
- **Dance**: "dance", "party" (song and dance together), "beatbox". The bot glides to centre stage and does seven moves in time with a synthesized beat (bounce, wobble, spinner, robot, disco, sprinkler, finale flip).
- **Laugh**: "laugh", or just type "lol" and the bot laughs along. Double-tapping the bot makes it giggle.
- **Jokes with timing**: setup, pause (typing "why?" delivers the punchline early), punchline, "ba-dum-tss", then the bot laughs. "joke about math/music/code/robots" picks a matching joke. "Not funny" gets a sad trombone and a better joke. 24 new jokes (139 total).
- **Knock knock** (either side can start it) and **riddles** (with "hint" and "give up").
- "another", "stop", Escape, tapping the bot, or leaving the tab ends or repeats a performance.
- New files: `public/bot-show.js`, `public/bot-show.css`. Small edits: `index.html` (2 tags), `chat-fun.js` (jokes, `jokesAbout`, help text), `bot-talk.js` (mic stays closed during a show; giggle on double tap), `sw.js` (cache `learnova-v70`).
- No audio files: all sound is synthesized with the Web Audio API. It follows the bot's voice switch (voice off = silent performance with lyrics on screen) and respects reduced-motion settings (static pose instead of moving).
- Tested in headless Chromium (jokes, knock knock, riddles, song, dance, laugh, stop, small card) and the existing 212 server checks still pass. The sound itself could only be checked numerically (pitches match the written notes), not by ear: please listen once on a phone and tell me if any level or voice needs tuning.

# Bot upgrade: deep answers inside and outside the app

- New `bot-brain.js`: classifies each question (light chat, normal, deep), searches the course and app knowledge, builds the prompt, calls the right model with fallbacks, optional live web search, per-learner cost limits.
- New `bot-kb.json` (built by `tools/build-bot-kb.js`): 1,889 searchable passages from all 34 courses, free courses, explainers, career notes and game facts. Paid lesson text is only used for learners who own that course. Test questions are not indexed.
- New `bot-app-kb.js`: verified app fact sheet; fees, minimums and prices come from the server's live settings.
- `server.js`: the old 60-word Haiku call was replaced by the new brain; `/api/bot/chat` now takes `focus` (open lesson) and returns `followups`, `nav`, `tier`.
- `public/bot-ai.js` rewritten: formatted answers (lists, bold, code blocks), follow-up buttons, "Open <screen>" button, "read it all in the big chat", only the opening answer is spoken, "Thinking it through..." status, offline fallback that searches the learner's own lessons and covers deposit and merchant questions.
- Fixed: the "Mentor" voice command opened a blank screen (wrong view id).
- Service worker cache bumped to `learnova-v58`. New tests: `test-bot.js` (43 checks, mock AI). Backend tests still pass.
- Not tested against the real Anthropic API from this workspace (no key or network): the request format is covered by the mock. Watch the first day of logs and spend, and tune the `BOT_*` limits.

# New learnOVA bot (orange helper bot)

The previous bot designs (cube bot, dark humanoid, 3D slice robot) were removed completely and replaced by one new mascot built from the supplied reference image: glossy orange rounded head with a dark visor and two glowing eyes, black ear cups, yellow-tipped antenna, small floating orange body and silver claw hands. No legs; it hovers.

- `public/bot-ova.js` draws the bot as lightweight SVG and defines `bot3d(cls, scale)`, used by the roaming bot, level-complete celebration and game results. It also makes the eyes and head follow the pointer.
- `public/bot-ova.css` holds all bot sizing and animation. States still work through the same classes: `talk` (mouth and open arms), `wave`, `cheer` (happy eyes, arms out, jumps), `hmm` (shake), `sleep` (closed eyes, drooping head), `go`, `fly` (no glow, fire or trails) and `reading`. The bot no longer turns around.
- Removed: `public/bot-turn3d.js`, the old SVG humanoid and cube-bot code in `index.html` and `enhancements.js`, and their CSS in `index.html` and `enhancements.css`.
- Service worker cache bumped to `learnova-v52` so installed apps pick the new bot up.
- Checked in Chromium at 390px wide: no JavaScript errors, bot visible on Home, celebration screen and chat screen work, backend tests all pass.
- Older bot notes further down this file describe designs that no longer exist.

# learnOVA interactive learner upgrade

## Included changes

- Home greeting uses a solid blue background, without a greeting image.
- Home includes “Follow us on Instagram”. The live button opens the owner-provided @learnova_africa profile. Instagram tracking parameters have been removed.
- Rounded, shaded humanoid robot artwork replaces the cube/box robot. It is lightweight animated SVG with a 3D-style appearance, not a WebGL 3D model.
- Topic completions show a congratulations card with a checkmark and optional earned animal cards, without a robot. Passed course levels celebrate with the humanoid robot.
- Profile includes About us and a dedicated “Chat with learnOVA bot” action; the chat fills the desktop or mobile screen.
- The existing offline bot retains jokes, quizzes and app actions, and now answers matching questions from the installed lesson library. It is not a general-purpose online AI service and no AI subscription or key is required.
- Eight original esports-mascot style avatars (wolf, snake, lion, tiger, fox, bear, eagle, panther): bold black outline with light rim, cel-shaded fur, angry slanted eyes with glowing blue irises and fangs. Legacy avatar selections remain readable and fall back to wolf until changed.
- Six new collectible wild-animal cards, with local illustrated animal portraits on earned cards.
- Two additional games: Knowledge Safari and Math Quest. All four games have Beginner, Normal and Advanced difficulty settings. The new games have 225 independently authored question entries, including explanations, source/further-reading links and random ten-question rounds.
- Brain Sprint time allowance: 25 seconds for Beginner, 18 for Normal, 12 for Advanced. Animal Memory Match: 4, 6 or 8 pairs respectively.
- Health & Wellbeing, Electrical Fundamentals and Plumbing Fundamentals added as paid courses, each $15 including four levels. There are 18 paid courses in total. Health and trade courses are educational awareness/theory, not clinical qualifications or trade licences.
- Each new course includes 20 authored core topics, supervised/paper practical activities at every level, five test questions per level, and local labelled learning diagrams. Existing and free-course topic views also include concept illustrations.
- Missing image assets in the supplied archive have been replaced with local vector illustrations. The certificate has a local learnOVA team signature/wordmark asset, a reserved signature region and a fallback. This is an institutional signature, not a fabricated signature of an individual.
- Service-worker version refreshed to pick up the new resources.
- Existing authentication, merchant payments, wallet, referrals, community, administration, portfolio and course-progress features retained.

## Instagram channel — active

The Home “Follow us on Instagram” button now opens the owner-provided **@learnova_africa** profile. No environment setup is needed. The shared tracking query was removed, leaving the clean profile address.

`INSTAGRAM_URL` remains an optional deployment override. HTTPS Instagram profile addresses are validated and tracking parameters are stripped before publishing.

Verification: public configuration returns the correct account; the Home button is enabled, shows @learnova_africa and opens a new tab with safe external-link attributes. No page JavaScript errors were observed. Instagram's external availability was not checked.

## Deployment and data

Use Node.js 18 or newer; the provided Dockerfile uses Node.js 22. Docker sets the public service bind address. Non-Docker deployment should set `HOST=0.0.0.0` as required by the host. Local runs default to loopback.

Keep the existing storage and payment environment settings described in README.md. Back up the deployed database before replacing application files. Do not overwrite a live database with the sample/original `data/db.json` from this archive. Existing uploaded data has been preserved; do not commit production account/session data to a public repository.

Prices for the three new courses are provisional $15 values, consistent between the frontend and server. If you change a price, update both the course JSON and the server price list.

## Verification

- 140 existing backend smoke-test assertions passed on Node.js 22.
- 29 browser checks passed, including course structure, question-bank validity, animal selection, Instagram configuration, full-screen chat, game scoring, topic/level celebration separation, certificate signature loading, image loading and mobile overflow.
- No uncaught browser JavaScript errors were observed in those checks.
- Desktop screenshots used 1440px wide; mobile used 390px wide. Visual review was performed on ten views, with a follow-up for the revised Home grid and certificate text.
- Live financial transfers, production hosting, Instagram external availability, clinical accuracy review by a clinician and trade curriculum review by licensed professionals were not performed. The app does not present the awareness courses as professional credentials.

The preview uses a test learner; it does not expose production credentials and does not demonstrate real payments. The earlier preview predates Instagram activation; the updated ZIP includes the active link.

## Reference-image branding update

- Animal collection now uses perforated passport-stamp cards inspired by the supplied screenshot: yellow/gold collected stamps, dark grey locked stamps, a framed illustration, uppercase animal names and rarity/status text. Milestones, facts and progress remain available in expandable details.
- The supplied graduation-cap/checkmark learnOVA logo is now used in the Home header, desktop sidebar, sign-in, install cards and certificates.
- Installed-app, maskable and Apple touch icons use the same logo on the reference sky-blue background. The original aspect ratio is retained.
- The animal collection remains an animal-based learning reward system, not a travel/currency passport.

## Supplied-logo and Animal Passport revision

- Supplied cap/checkmark learnOVA artwork replaces the app wordmark in Home, navigation, sign-in and certificate branding. App icons and installable-app metadata updated.
- Animal Passport cards now use perforated stamp edges, yellow collected states and grey locked states, uppercase animal names/status labels, animal portraits and expandable facts. All 16 existing collectibles retained.
- Desktop and 390-pixel mobile checks passed: no horizontal page overflow, intact Instagram account link, working expandable card facts, correctly loaded certificate logo/signature, correctly sized icons and no browser JavaScript errors.
- Original application data retained. Temporary browser-test databases and verification artifacts are not included.

## Interactive courses, cart and Instagram spotlight

- The Instagram block on Home is now a full-width gradient spotlight with the Instagram glyph, community wording and a prominent "Follow on Instagram" button. It still opens the live @learnova_africa profile.
- Courses are presented as interactive storefront cards: category and status badges, four clickable level previews, an expandable "Peek inside" panel showing real lesson titles, progress bars for owned courses, hover lift and clear pricing. Search, category filters, grid/list views, and an "Explore all / My learning" switch are included.
- The cart is now a two-column order page: illustrated course rows, per-item removal, a course preview shortcut, live subtotal, referral saving, wallet balance and a disabled-until-valid purchase button. Empty states are actionable.
- After a successful server purchase, the learner is returned to the catalog with a confirmation banner. Newly bought courses appear first, ordered newest to oldest from the saved ownership record, and remain first after reloads. Unpaid or failed purchases never grant access.
- All 18 paid courses and 3 free courses retained. Existing wallet, referral, ownership and course-progress data are unchanged.
- Verified at 1440 px and 390 px: no horizontal overflow, exact referral maths, failed-payment cart retention, purchase ordering after reload, and no browser JavaScript errors. The complete backend smoke suite passes.

## Photos added; animal cards and avatars removed

- Removed: the Animal Passport/cards page and menu entries, card rewards and pop-ups, the animal avatar picker and avatar art, and the Animal Memory Match game (it was built on the cards). Brain Sprint, Knowledge Safari and Math Quest remain. The account button now shows the learner's initial.
- Added 19 supplied photos in `public/img/photos/` (resized and metadata-stripped). Course covers use them for Web Design, Python, Digital Marketing, Freelancing, Business Administration, Content Creation, Selling Online, Financial Literacy, Health, Electrical, Plumbing and the free Study Skills, Money Basics and Digital Skills courses. Cover mapping lives in `CI`/`CIM` in `public/index.html`.
- Topic photos are listed in `public/topic-images.json` (key = courseId-level-lessonIndex). Empty slots keep the built-in diagram. To add more: put files in `public/img/topic-photos/` and run `node tools/match-topic-images.js` (see the README in that folder).
- The community photo appears in the profile "About us" panel.
- Confirm you hold the rights to the supplied photos and add credits in `topic-images.json` if their licences require attribution.
- `.gitignore` added (node_modules, data).

## Added: Spanish and three more free courses

- **Master Spanish** (course id 27, $18, Languages): 4 levels, each with 5 lessons, a speaking/writing practical and 4 test questions. Price is set in the course list in `index.html` and in `PRICES` in `server.js`; keep them matching.
- **Free courses** IT Basics (104), Business Basics (105) and Economics Basics (106), 6 topics each, in `FREE` in `index.html`. Topics with a verified YouTube video show it; the others show a "Search YouTube" link. To pin a specific video, add `v:["VIDEO_ID","Title"]` to that topic.
- Course names added to `admin.html` and `portfolio.html`; service worker bumped to `learnova-v6`.
- Source text for the new courses is in `tools/spanish-course.js` and `tools/free-courses.js`.

## Courses 28-33 added
Psychology (28), Political Science (29), Data Science (30), Agricultural Science (31), Agribusiness (32), Civil Engineering (33).
Each has 4 levels x 5 lessons with a quiz question per lesson, topic diagrams in public/img/topics, slots in topic-images.json,
prices in server.js PRICES, new category chips (Social Science, Data, Agriculture, Engineering) in enhancements.js, and service worker bumped to v7.

## Videos and 10 topics per level for the newer courses
- Courses 23, 24, 25, 26, 28, 29, 30, 31, 32 and 33 now have **10 topics per level** (40 per course, plus the practical activity). The five new topics at each level are added after the existing ones, so saved progress and existing topic diagrams are unchanged. In course 26 the level 4 case study stays last.
- Each level test now has 10 questions (one per topic). The existing rule still applies: every answer must be right to unlock the next level.
- Videos: the courses without any now have 2 or 3 each in the `VID` table in `public/index.html` (the same "Watch and learn" list and in-app player the older courses use). Course 26 already had its videos. Titles were taken from YouTube search listings; whether a given uploader allows embedding could not be tested from the build environment. The player already has an "Open on YouTube" fallback.
- 220 new topic diagrams in `public/img/topics/` (this includes course 26, which had none). `illustrate()` in `public/enhancements.js` now covers topics 1 to 10 instead of 1 to 5. New slots were added to `public/topic-images.json`.
- Service worker bumped to `learnova-v8`.
- Source text: `tools/more-topics-a.js` and `tools/more-topics-b.js`; `node tools/extend-courses.js` applies them (safe to re-run).

## Courses separated again (Dec 2026)
The 7 fused courses are stand-alone again: Python / Bug Fixing, Digital Marketing / Affiliate Marketing, Trading / Crypto, AI Tools / Prompt Engineering, Cyber Security / Health and Safety, Canva / Content Creation, Selling Online / Network Marketing.
Each has 4 levels x 10 topics (9 lessons + 1 practical) and 5+ test questions per level. New text lives in public/course-split.js (SPLIT.more = lessons, SPLIT.qs = questions) and is merged in by growCourses() in index.html. Runtime merging is switched off (MGT and MAPID are empty).
server.js: migrateUnmerge() gives learners who owned a fused course both halves and copies passed levels; in-progress topic ticks are reset. Prices for the 14 courses are in PRICES (provisional).
Videos: VID table in index.html. Every course now has at least 2 videos.
- Health Basics (free course 107): 6 topics, a video each.

## Added: Pharmacology Basics and videos on every free topic
- New free course **Pharmacology Basics** (108): 6 topics (what pharmacology is, ADME, how drugs act, routes and forms, side effects and interactions, using medicines safely), each with a hands-on task and an embedded YouTube video. Educational only, not medical advice.
- IT Basics (104), Business Basics (105) and Economics Basics (106) now have an embedded video on all 6 topics; the earlier "Search YouTube" links were replaced. All 8 free courses now have a video on every topic.
- Video ids come from YouTube search results. Playback was not tested here; if a video is removed or blocks embedding, edit its `v` entry in `FREE` in `public/index.html` (and `tools/free-courses.js`).
- The Free courses tab badge now shows 8. Service-worker cache bumped to `learnova-v14`.

## Changed: course prices
- Most paid courses are now $12 to $30; Health & Pharmaceutical Science (26), Civil Engineering (33), Agribusiness (32), Data Science (30), AI Tools Essentials (6) and Prompt Engineering (8) are $35 to $45. Old prices were kept in order and scaled into the new ranges, rounded to whole dollars.
- Prices are set in three places that must match: `PRICES` in `server.js` (used at checkout), the `courses` list in `public/index.html`, and `public/new-courses.json`. The struck-through "was" price is now the price plus 30%.
- Health & Wellbeing (23), Health and Safety (10) and Agricultural Science (31) are not in the premium group. Free courses are unchanged. test.js now expects the course 1 price of $24.
- Course image URLs for Data Science and Master Spanish now carry `?v=2` (in `CIM`, `public/index.html`) so devices holding an old or broken cached copy fetch them again. Service-worker cache is `learnova-v16`. If you change either picture later, bump that number.
- Crypto for Beginners (17) and Master Spanish (27) now use your own pictures: `public/img/photos/crypto-trading.jpg` and `public/img/photos/learn-spanish.jpg` (keys `p_crypto`, `p_spanish` in `CI`, `CIM`, `CPOS`). The old drawn covers `c-crypto.svg` and `c-spanish.svg` are no longer used. Service-worker cache is `learnova-v17`.
- Buttons that continue a course ("Continue →", "Certificate ↗" on bought courses and "Continue" on free courses) are green (`.mini.go` in `interactive-ui.css`), different from the blue "Start learning" / "Start free" buttons and the "Add to cart" button. Service-worker cache is `learnova-v18`.
- Course card buttons: "Start learning" / "Start free" are red (`.mini.start`); "Continue" and "Certificate" stay green (`.mini.go`) and, on bought and free cards, are large full-width buttons (`.buy-owned`) with a soft pulse, hover lift and press effect (switched off for reduced-motion users). Bought cards also show an encouraging line under the progress bar (`.course-nudge`). Service-worker cache is `learnova-v19`.
- Fixed: in the previous build the Continue / Start learning / Start free buttons carried a doubled quote (`data-open=""`), so tapping them opened course 0 and showed a blank screen. Markup corrected in `interactive-ui.js` and `index.html` (3 places). Service-worker cache is `learnova-v20`. When editing these button strings, check the rendered attribute is `data-open="22"`.

## Correct pronunciation of French, Spanish and Chinese when the bot reads

Problem: read-aloud used one English voice for everything, so Bonjour, Hola or Nǐ hǎo sounded English.

Fix: `public/speech-lang.js` (new, loaded before `read-aloud.js`, cached in `sw.js`, cache bumped to v38).
- Each sentence is split into language runs. Foreign runs use a voice for that language (fr-FR, es-ES, zh-CN), English runs keep the normal bot voice. Foreign runs are spoken about 12 percent slower.
- Chinese pinyin is converted to characters (Nǐ hǎo becomes 你好) because Chinese voices read characters, not pinyin.
- The language comes from the open course: 21 French, 22 Chinese, 27 Spanish. Chinese characters anywhere are always sent to a Chinese voice.
- If the device has no voice for a language, a one-time notice tells the learner to add one in the device's text-to-speech settings.
- To teach it new words, edit the lists at the top of `speech-lang.js`: `FLEX` (foreign words), `AMB` (words that are both English and foreign, such as "a" or "me"), `PIN` (pinyin to characters).

Update: if the device has no voice for French, Spanish or Chinese (or that voice fails), the words are now played from an online voice instead of being read in English. This needs an internet connection. Voice matching also accepts odd language codes and voices that are only labelled by name.

## Illustrations in the Library

All 8 stories and 3 books now have drawn illustrations, and every cover is illustrated.
- `public/library-art.js`: a small drawing engine (SVG, no image files) with people, animals, buildings, space pieces, tools and scenery.
- `public/library-scenes.js`: the scene list. 29 pictures in stories (3 to 5 each) and one for each of the 14 book chapters, each placed after the paragraph it matches, with a caption.
- `public/library.js`: shows the pictures between paragraphs and uses the first scene as the cover. Read-aloud ignores captions.
- To add a picture: `LIBART.add('s3', [{after:4, cap:'caption', spec:{sky:'space', items:[['robot',300,250,1.2]]}}])`. Books use the key `'b1:2'` (book id, chapter number from 0).
- `sw.js` cache bumped to v40.

## Lifestyle and Daily Routines course (id 34)
- New course: daily routines, discipline and habits, exercise, personal money habits, things that drain you (stress, worry, procrastination, phone), must-do lists, before-you-go-out checklists and what to wear. 4 levels x 10 topics, quizzes included. Content source: `tools/lifestyle-course.js`.
- Registered in `new-courses.json`, `server.js` PRICES (23), `index.html` CI/CIM, `enhancements.js` categories (new "Lifestyle" chip), `sw.js` (v41).
- 40 topic diagrams: `public/img/topics/34-*.svg`.
- Course videos: one per level in `level-videos.js` (LVV["34"]), picked from YouTube search results; IDs could not be played offline, so check them once online.
- Lifestyle cover photo: public/img/photos/lifestyle.jpg (supplied by the owner).

## Bot turns in true 3D
- `public/bot-turn3d.js` builds a volumetric humanoid (round head with visor face, chest core, arms, legs, feet, back panels) from stacked slices. During the periodic turn (`#robot.turn`) it replaces the flat drawing, spins a full 360 degrees and shows the back. CSS is at the end of `enhancements.css`; service worker is v44.

## Bot colour
- Bot is now silver-white with an amber/orange glow (eyes, chest core, antenna, jets), in both the normal drawing and the 3D turning model. The 3D model measures the flat drawing at the start of each turn so it keeps the same size. Service worker v46.

## Bot redesign (bare armoured robot)
- New look inspired by the reference photo: boxy dark helmet, black visor with two glowing pink striped eyes, ear cups with orange rings and a side fin, bare mechanical body (no clothes) with a pink chest core, orange accent lines, segmented arms, black mechanical hands, legs and feet. Flat drawing is in `enhancements.js` (bot3d); the matching 3D turning model is `bot-turn3d.js`. Jet flames stay orange. Service worker v47.

## Bot redesign 2 (dark navy astronaut robot)
- Round dark helmet with glossy black visor and two glowing cyan eyes, ear cups with glowing rings, rounded shoulders, chest ring, armoured forearms with light strips, mechanical hands, knee pads and boots. Cyan glow everywhere, including jet flames and trails. Flat drawing in `enhancements.js` (bot3d), turning model in `bot-turn3d.js`. Service worker v48.

## Bot body + no fire
- Body redrawn closer to the reference: big rounded shoulder armour, chest plate with ring, segmented waist and hips, upper arms with elbow joints, forearm bracers with light strips, mechanical hands, thighs, knee guards, shin plates and boots. Turning model (`bot-turn3d.js`) rebuilt to match.
- Flying no longer shows flames, palm fire, trails, rings or sparks (hidden by CSS at the end of `enhancements.css`); it hovers with a soft blue under-glow instead. Service worker v49.

## Improved lessons (Lifestyle course, 40 topics)
- Every Lifestyle lesson is now a sectioned lesson (about 260 words): The basics, Why it matters, Step by step, Example, Common mistake, Go deeper, Try it today, Think about it, Remember. The last topic of each level is a practical task with a report. Examples are labelled as made-up illustrations; no invented statistics. Source: `tools/lifestyle-lessons-1.js`, `tools/lifestyle-lessons-2.js`, `tools/lifestyle-helpers.js`; data rebuilt into `new-courses.json`.
- `index.html`: the "Key takeaway" box is skipped for lessons that already end with a Remember line. `career-boost.js`: the "About this topic" card strips lesson markup.
- Lesson text is HTML: use only <b>, <i> and <br>, and never the pipe character. Service worker v51.

## Read-aloud: full stops, pauses and understanding

Problem: the bot ran headings, list items and sentences together and did not pause at full stops. Text was joined with spaces (`The basics Health is...`, `Step by step 1. Wash hands 2. Eat well`), cut into 120-character blocks, and the voice was left to guess where to stop.

Fix: `public/read-aloud.js` (cache bumped to v65 in `sw.js`).
- Reads the lesson's structure: topic title, headings (The basics, Why it matters...), `<br>` lines, blank lines. Every line now ends with a full stop.
- One sentence per spoken piece, each with its own pause: sentence 420 ms, question 460, line 560, heading 600, paragraph 950, clause 230. Pauses scale with the Voice speed setting (slow x1.35, fast x0.8). Edit `GAP` to tune.
- Numbered lists are read as "Step 1: ...", "Step 2: ..." (or "Number 1: ..."). Steps and the "Remember" line are read about 10% slower.
- Sentence splitting knows Dr., Mr., vs., initials and decimals, so "3.5" is never cut in half and is read "3 point 5". Money, ranges (5-10), dashes, brackets, arrows are read the way a person says them.
- Code and maths symbols are named instead of being dropped: `+` plus, `-` minus, `*` asterisk, `/` slash, `//` double slash, `#` hash, `==` double equals.
- Very long sentences (over 170 characters) get one pause at a natural comma.
- New "Back a sentence" button replays the last sentence.
- Saved "Continue reading" spots from before this change are ignored once (positions changed), then work as normal.

## December referral pop-up

`public/promo.js` (new, loaded from `index.html`, cached in `sw.js`, cache v66) plus `public/img/promo-friend.jpg`.
- Appears right after sign-in (never on the sign-in screen), once each time the app is opened, under half the screen height, with an x at the top right. It also closes with Escape or a tap outside the card.
- Text, end date and key are in the `PROMO` block at the top of the file. It stops showing after 31 Dec 2026. Change `key` to show it again to people who already saw it.
- The button opens the Refer page. The $1 per friend who buys a course matches the server rule in `server.js`.
- The "discount this December" has no amount and no code in the pop-up, and the server has no discount logic yet. Add one before promising a percentage.

## Anime Creation course (id 35)
- New course: how anime is made, free and low-cost tools, drawing and animation basics, sound and editing, copyright and licences, where to publish and show work (YouTube, Vimeo, Internet Archive, Newgrounds, portfolio and webcomic sites, your own free site), festivals, low-cost funding and selling, and jobs. 4 levels x 10 topics, quizzes included, last topic of each level is a practical with a report.
- Content source: `tools/anime-course.js` (titles, quizzes, sources) and `tools/anime-lessons-1.js` (levels 1-2), `tools/anime-lessons-2.js` (levels 3-4). Uses `tools/lifestyle-helpers.js`.
- Installer: `node tools/add-anime-course.js` (safe to run twice, except it bumps the service worker version each run). It writes the course into `new-courses.json`, makes 40 topic diagrams `public/img/topics/35-*.svg`, the cover `public/img/c-anime.svg`, adds the slots to `topic-images.json`, registers the price in `server.js` PRICES (23), the cover in `index.html` (CIM and CI), a new "Creative" chip in `enhancements.js` and bumps `sw.js` to v75.
- Tool names, sites and licences are real, but fees, terms and eligibility change. Lessons tell learners to check current terms. Re-check the named sites once a year.
- Not done: course videos (`level-videos.js` has no entry for 35, since video IDs cannot be verified offline) and the bot knowledge base (`npm run build:kb` reads a live page, so run it after deploying).
- Anime course video: Advanced level (Level 3) has one video in `level-videos.js` LVV["35"]: Noggi, "EVERYTHING About Creating Beautiful 3D Anime (Blender + DaVinci Resolve)", YouTube id xZWxEoa-Dwk. It is a long (about 15 hour) free course, so tell learners to use the chapter list. The other three levels are null (the app shows a search card). Check the video still plays when online.

## Progress card restyle (Home, card after the hero)
- `public/enhancements.js` (`drawLearn`, `lcTitle`, `lcMilestone`, new `lcMono`, `LCI`) and the end of `public/enhancements.css`: formal navy panel with a thin accent line, tick-marked gradient ring ("COMPLETE"), "Learning progress" label, current-course line, level stepper with Passed / Current / Locked states and line icons, "Next milestone" bar, and course monograms instead of emoji. Playful wording and emoji removed. Same ids, classes and click handlers, so behaviour is unchanged. Service worker v77.

## Settings: menu first
- `drawSettings` in `public/index.html` now shows a menu (Appearance, Notifications, Bot) with the current value of each. Tapping a row opens only that section with a "Back to settings" chip; the main Back goes Home. Reset to defaults sits on the menu. State is `SETPG` (reset to the menu whenever Settings is opened). Styles `.sm-*` at the end of `enhancements.css`. Service worker v78.

## Home card 2 is a PDF feed (post PDFs like social media posts)
- The second Home card (right after the photo card) is a feed of PDF posts, PDF only. At the top, "Share a PDF with everyone..." lets any signed-in learner post a PDF with an optional caption (4 MB max, 5 posts a minute, paused users blocked).
- Each post shows the poster's picture and name, how long ago, the caption, and the PDF itself, readable right there by scrolling (no download first), plus Full screen, Save a copy, Like, and Report (or Delete on your own posts). The newest 100 are kept.
- Admin: `/admin.html` > Home PDF can post as admin and remove any post. Reported PDF posts appear under Reports with "Remove post". The old single admin PDF is moved into the feed automatically.
- `public/home-pdf.js` rewritten. PDF.js is bundled in `public/vendor/pdfjs/` (no CDN); browsers without module support fall back to their own PDF viewer. `server.js`: `/api/homepdf` (list), `/api/homepdf/post`, `/like`, `/del`, `/file`; `.mjs` served as JavaScript. Service worker v85.
- Comments and sharing on PDF posts: each post has a Comment button (count, opens the comments with a "Write a comment..." box; the commenter or the post's owner can delete a comment; 300 characters, 10 a minute) and a Share button (the phone's share sheet where available, otherwise copies a link like `/?pdf=ID`; opening that link scrolls to and highlights the post). Learners can like their own posts. New endpoints `/api/homepdf/comment` and `/api/homepdf/comment/del`. Service worker v86.

## Company trainings and workshops
- New public page `/training.html`: a company sees the topics and sends a request without an account. Also linked from Work > Company training.
- Requests appear on `/admin.html` under the **training** tab and in admin alerts, and are emailed if Resend is set up. Mark them contacted, booked or closed, or delete them.
- No prices are shown and nothing is charged. You agree the price with the company.
- Topics are listed in `TRAIN_TOPICS` in `server.js` and in `public/training.html`; change both. Service worker v234.

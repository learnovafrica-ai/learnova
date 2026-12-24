# Interactive upgrade

Read **UPGRADE-NOTES.md** for the new features, verification, Instagram setup and data-preservation guidance.

# learnOVA

Online courses, level tests and referrals. Frontend is in `public/`, backend is `server.js` (Node 18+, no npm install needed).

## Run locally
    node server.js        # open http://localhost:3000

## Deploy
- **Render / Railway / Fly.io:** create a Web Service from this folder (or its Git repo). Start command: `node server.js`. The platform sets `PORT`.
- **VPS:** copy the folder, run `node server.js` under pm2 or systemd, put Nginx or Caddy in front for HTTPS.
- **Docker:** `docker build -t learnova . && docker run -p 3000:3000 -v learnova-data:/app/data learnova`

## Environment variables
- `PORT` (default 3000)
- `DATA_FILE` (default `data/db.json`). Put this on a persistent disk or volume, or data is lost on redeploy.
- `UPLOAD_DIR` (default `data/uploads`): profile photos, class voice notes and class PDFs. Same persistence rule as `DATA_FILE`. With Supabase on, they are also mirrored to the private bucket `SUPABASE_BUCKET` (default `learnova-files`).
- `ADMIN_EMAIL` the account allowed to read mentorship booking requests.

## What it does
Email and password accounts (scrypt hashed), per-user saved purchases, progress and topics, referral codes ($1 when a referred friend buys a course, one code per person, no self-referral), and mentorship booking requests.

## Before real launch
- Payments are simulated (wallet balance). Add Stripe, Paystack or Flutterwave and verify payments on the server.
- Wallet balance and course ownership are still saved from the client, so move them to server-side checks once real money is involved.
- Swap the JSON file for a real database (SQLite or Postgres) as traffic grows, and add HTTPS, password reset and rate limiting.

## Admin page
Open `/admin.html` and sign in with the account whose email equals `ADMIN_EMAIL` (create it first by signing up in the app). It shows learners, purchases, referrals and booking requests, and lets you approve practicals or request a revision with feedback. A revision request unlocks that topic again for the learner, and learners see your feedback inside the practical.

## Wallet, deposits and buying courses
Courses cannot be paid for directly. Learners buy from a **wallet** that is topped up by deposits:
1. **Deposit** (the + button on Home): the learner picks a merchant, enters an amount and gets a deposit code. They send the money to that merchant (using the merchant's payment info) and enter their payment reference.
2. The deposit appears on `/admin.html` under **Deposits**, with the merchant's name and the reference. After you confirm the merchant received the money, press **Approve and credit wallet** (or **Reject**).
3. The wallet is credited and the learner buys courses from the cart. The server checks the balance and unlocks the course, so nothing can be bought without funds.
Wallet balance = approved deposits + referral earnings + sales - purchases - cash outs. The whole wallet can be cashed out. A fee is kept on each cash out (default 1%, change it with `CASHOUT_FEE_PCT`); the merchant pays the learner the amount after the fee. Set `MIN_DEPOSIT` (default 2) for the smallest deposit. Merchants are set up as described below. Course prices live in `PRICES` at the top of `server.js` and must match the app.

## OVA Teacher ($1 lessons)
Learners say "teach me <topic>" and pay `TEACH_PRICE` (default $1) straight to a merchant. The payment is a separate `lessons/` record that the wallet never counts. The merchant confirms it on `/merchant.html`, then the lesson (with drawn pictures) is made. The admin audits them on the **Lessons** tab. See UPGRADE-NOTES.md.

## Password reset
On the Learners tab, press **Make password reset code** and send the 6 digit code to the learner. On the sign-in screen they tap **Forgot password** and enter email, code and a new password. Codes last 24 hours.

## Terms
`public/terms.html` is template text for terms and refunds. Edit it before launch.

## Learning features
Each topic shows reading time, a key takeaway and a notes box (saved to the learner's account). Each level has a progress bar and a downloadable worksheet (checklist, study notes, practical and reflection). Finished courses give a certificate that can be downloaded as a PNG. The Home screen resumes the learner's real course and progress.

## Portfolios and work board
**Portfolio:** after finishing all 4 levels of a course, a learner can build a portfolio in the **Work** tab (headline, bio, skills, projects, optional contact) and import their practicals as projects. When published it gets a public link, `/portfolio.html?u=<id>`, that anyone can open without signing in. Contact details are only shown if the learner chooses.
**Work board:** any signed-in account can post work or a job. Posts stay hidden until you approve them on `/admin.html` (**Jobs** tab). Learners apply with a message, which includes their portfolio link, and the business sees applicants under **Post work > Your posts**. The business contact is shown to a learner only after they apply. The **Talent** tab lists published portfolios for employers.
Course completion is read from the learner's saved progress, so for stricter proof, check practicals on the admin page.

## Verified badge
A course shows **Verified** on a learner's portfolio, the Talent list and job applications only when the learner finished it and you approved a practical at every one of its 4 levels. If a learner edits a practical after approval, its review is cleared and the badge disappears until you review it again. Run `npm test` to check this and other backend rules.

## Cash out through merchants
Withdrawals are handled by **merchants**, not by the admin. On `/admin.html` > **Learners**, press **Make merchant** on any account. That person opens `/merchant.html`, signs in, and sets the name learners will see plus how they pay (for example MTN MoMo, usually within an hour). Only merchants with a name are offered to learners.
When a learner cashes out they pick a merchant, and the request goes only to that merchant. The merchant sends the money themselves, then presses **I have sent the money** (or **Cannot pay this**, which returns the amount to the learner). The learner sees "Paid by <merchant>". The admin still sees every request on the **Payouts** tab.
Learners earn $1 for each friend who signs up with their code and buys a course (once per friend, however many courses they buy), counted on the server for codes the account really owns. `MIN_PAYOUT` (default 5) sets the smallest request. Trust matters here: choose merchants you know, because the app records approvals but cannot move money.

## Community
The **Community** tab is built around chat groups and people:
- **Groups:** group chats like a messaging app. There is an **Everyone** room for the whole school and one room for every course, open only to students who own that course. Messages refresh every 5 seconds while a chat is open. Enter sends a message, Shift+Enter adds a new line.
- **People:** opens on **Chats** (your direct conversations and your accountability partner). **Find people** shows students who opted in with **Show me to other students** and a goal, with people who share your courses and goals first. **Mentors** lists students who finished a course and switched on **I can mentor beginners**, plus anyone you mark with **Make professional mentor** on the admin Learners tab (they get a Professional badge). **Partners** lists students who want an accountability partner: a partner request is a chat message, and when the other student accepts, the two are paired and see each other's progress.
- **Live:** schedule weekly discussions on `/admin.html` under **Live** (title, date and time, host, https join link). Students RSVP, and a Join now button appears 10 minutes before the start. The video call itself happens on the link you provide (Zoom, Google Meet and so on).
Safety: every chat message and every person has a **Report** button. Reports appear on the admin **Reports** tab where you can remove the message or post, pause the user's community access or dismiss the report. Chatting is limited to 30 messages a minute per person. Chats are not end-to-end private: the admin can see reported messages. Review reports often, especially if students under 18 use the app.
The older Feed (posts, likes, replies) is still in the backend API, but the app now uses chat groups instead.

## Jobs and opportunities
Anyone with an account can post work on **Work > Post work** and choose a type: **Freelance**, **Remote jobs**, **Internships**, **Business opportunities** or **Paid projects**. Posts go live after you approve them on `/admin.html` > **Jobs**. Students filter the board by type and apply with a message and their portfolio link.

## Student marketplace
Students who finished all 4 levels of a course can list services in **Work > Sell** (title, description, category, price from $3 to $500, delivery days). Categories are Design, Video, Writing, Web, Marketing and Other. You approve listings on `/admin.html` > **Market** before they appear in **Work > Marketplace**.
Buying is protected by escrow: the price is taken from the buyer's wallet when they order and is held. The seller delivers (a message or link), then the buyer presses **Approve and pay** and the seller's wallet is credited the price minus the platform fee. If the seller declines, the buyer is refunded in full. If the buyer opens a dispute, it appears on `/admin.html` > **Market** and you choose **Release to seller** or **Refund buyer**. Buyers can rate completed work once, and ratings show on the listing. Sales earnings can be cashed out through a merchant like referral earnings.
Set `FEE_PCT` (default 10) for your platform fee. Delivered work is released to the seller automatically if the buyer does not approve or dispute it within `AUTO_RELEASE_DAYS` (default 3), so sellers are never left waiting. Disputed orders are never released automatically: they wait for you on the Market tab.

## Navigation
The bottom bar has Home, Courses, Work and Community. **Mentor** and **Cart** are in the profile menu at the top left. A small orange number on the avatar shows how many courses are in the cart.

## Interests and daily practice
After signing in for the first time, a learner picks the courses they are interested in (they can skip, and change this later from **Account > Profile > Change my interests**). Each day the Home screen shows **Today's practice**: 7 multiple-choice questions and 3 practical tasks taken from those courses (or from the courses the learner owns if they chose none). Questions only come from levels the learner has unlocked, the options are in a fixed order for the day, and the same set shows all day. Answering all 7 builds a day streak, and each practical answer (at least 30 characters) is saved to the learner's account. Nothing is sent to the phone: learners see the new questions when they open the app, and OVA reminds them on the Home screen.

## Wallet menu
The Deposit, Invite and Cash out options sit in a dropdown under the **Learning wallet** at the top right of Home, next to the profile menu on the left.

## Course fusion (22 courses became 15)
Similar courses were fused so each course is broader. Each fused course keeps 4 levels, and each level now has the first course's 5 items followed by the second course's 5 items (two practicals, 4 test questions):
- **Python and Bug Fixing** = Python for Beginners + Bug Fixing
- **Digital and Affiliate Marketing** = Digital Marketing + Affiliate Marketing
- **Trading and Crypto** = Trading for Beginners + Crypto
- **AI Tools and Prompt Engineering** = AI Tools Essentials + Prompt Engineering
- **Content Creation and Design** = Graphic Design with Canva + Content Creation
- **Selling Online and Network Marketing** = Selling Online + Network Marketing
- **Safety and Security** = Cyber Security + Health and Safety
Prices are $12 to $30 for most courses and $35 to $45 for Health & Pharmaceutical Science, Civil Engineering, Agribusiness, Data Science, AI Tools Essentials and Prompt Engineering. On first start the server moves existing learners to the new courses automatically (`migrateMerge` in `server.js`): ownership, level progress (the better of the two), finished topics, notes, practical reports and reviews, interests and chat rooms. Learners who owned either old course now own the whole fused course, and levels they already passed stay passed. Retired courses can no longer be bought.

## Course pictures
Every course except Excel for Work has a cover picture in `public/img/c-*.jpg`, and fused courses show both pictures side by side. The same picture also appears at the top of the course screen. Some of these pictures carry other companies' names or logos (for example French Realm, Villaex Technologies and GRS Inc.) and one is a published book cover, so replace them with pictures you own or have a licence for before you launch publicly.

## Branding
The logo is `public/img/logo-white.png` (for dark backgrounds and the blue sign-in screen) and `logo-blue.png` (for the light theme), with `cap-white.png`, `cap-blue.png`, `icon.png` and `icon-180.png` (app icon) made from the same artwork. The logo sits in the middle of the Home header, on the sign-in screen and at the top of every certificate. The app colors are blue to match the logo: the main blue is `#0a78cc` (buttons and highlights) and the sky blue is `#33aefd` (accents). They are set in the `:root` variables at the top of `public/index.html`, with a separate set for light mode. OVA uses the same blues.

## Install as an app (PWA)
The referral page has a **Download app** button. It uses `public/manifest.webmanifest` and `public/sw.js`, so the site must be served over HTTPS (localhost also works) for the install prompt to appear. On iPhone, Safari has no install prompt, so the button shows the Add to Home Screen steps instead. Referral links look like `https://your-site/?ref=CODE` and pre-fill the friend code box.

## Email alerts (Resend)
You get an email when a user says they have sent money (deposit) and when a user requests a withdrawal (cash out).
Set these environment variables:
- `RESEND_API_KEY` : your Resend API key (starts with `re_`)
- `ADMIN_EMAIL` : the address that receives alerts (or set `NOTIFY_EMAIL` to use a different one)
- `MAIL_FROM` : optional, e.g. `learnOVA <alerts@yourdomain.com>`. Default is Resend's test sender `onboarding@resend.dev`, which can only email the address you signed up to Resend with.
Without `RESEND_API_KEY` the app runs normally and sends no emails.

### Emails to learners
Learners also get an email when they sign up (welcome) and when they finish all 4 levels of a course (once per course). These go to the learner's own address, so Resend's test sender will NOT work for them: verify your domain in Resend and set `MAIL_FROM` (for example `learnOVA <hello@yourdomain.com>`). Set `APP_URL` (your site address) so the emails include a button back to the app. Server logs show `Email sent to learner: ...` or the reason Resend rejected it.

Alert emails include an **Open admin page** button when `APP_URL` is set (Render sets `RENDER_EXTERNAL_URL` automatically, so it works there without extra setup).

## Course videos
Each course page has a **Watch and learn** section with YouTube videos. Tapping one opens a player inside the app, and **Back to course** returns the learner to where they were. Videos they open are marked **Watched** on that device. Thumbnails come from YouTube.
To change the videos, edit the `VID` list in `public/index.html` (course id, then pairs of `[YouTube video id, title]`). The video id is the part after `v=` in a YouTube link. Some owners switch off embedding, so each player also has an **Open on YouTube** link. The assistant is named **OVA**.

## Deeper courses
Every course now has 4 levels (Beginner, Intermediate, Advanced, Mastery) with 10 topics each, written in simple language, plus a practical and a test. The topics live in the `D` list in `public/index.html`. The newest ones are in the `MORE` list, which is added to the courses when the page loads.

## Classes (teachers and students)
In **Community**, the **Classes** tab lets any signed in user be a teacher:
- **Create a class** gives the teacher a 6 character code, such as `K7M 4QX`.
- Students tap **Join with a code**. Spaces, dashes and lowercase letters are fine.
- Each class has a **Board** (the teacher posts announcements and assignments with an optional due date), a class **Chat**, and for the teacher a **Students** page.
- Teachers can remove students, close a class to new students, make a new code (the old one stops working) or delete the class. Students can leave. A teacher can run up to 10 classes and a class holds up to 200 students.
- Class chat messages have a **Report** button. Reports reach the admin page with the other reports.

## Keep your data when Render sleeps (Supabase, free)

Render's free plan wipes local files on every sleep or redeploy. To keep accounts and progress:

1. Create a free project at supabase.com.
2. In the SQL editor run:

```sql
create table if not exists learnova_kv (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table learnova_kv enable row level security;
```

3. In Render, open your service, then Environment, and add:
   - `SUPABASE_URL` = your project URL (Project Settings, API), for example https://abcd.supabase.co
   - `SUPABASE_KEY` = the `service_role` secret key (Project Settings, API). Keep it private. It is only used on the server.
4. Redeploy. The log should say `Storage: loaded N users from Supabase` or `Supabase is empty, saving current data`.

If Supabase cannot be reached at startup the server stops instead of starting empty, so your data is never overwritten.


## Bot brain: answers deep questions inside and outside the app

Tap the bot and talk or type. Quick commands (open games, quiz me, jokes, install) and short price/progress lookups are answered instantly by the offline bot. Everything else goes to `POST /api/bot/chat` (see `bot-brain.js`):

- **Three tiers.** Light chat uses a fast model, normal questions use the main model, and hard "why / how / explain / compare / solve / debug" questions use the strongest model, which first thinks privately and then answers. Replies are no longer capped at 60 words: a deep question gets a structured answer (direct answer first, steps, example, common mistakes), while the bot reads only the opening answer aloud.
- **Knows your courses.** `bot-kb.json` is a search index of every lesson, practical, outline, career note, free topic and explainer. For each question the best passages are found (BM25) and given to the model. **Lesson text is only shown for courses the learner owns** (plus free content); level-test questions are never indexed, so the bot cannot hand out test answers. If a question matches a course the learner does not own, the bot may mention it once.
- **Knows the app.** `bot-app-kb.js` is a fact sheet (wallet, deposits, cash out, referrals, marketplace escrow, community, mentorship, certificates...). Fees and minimums are filled in from the server's real settings, and live course prices are always included, so answers stay correct when you change `PRICES`, `FEE_PCT`, `CASHOUT_FEE_PCT` and so on.
- **Knows what the learner is looking at.** The open lesson, level and screen are sent along, so "explain this" and "I don't get it" work.
- **Live web search** (optional) for news, prices, exchange rates, exam dates and other things that change. Uses Anthropic's web search tool; if your API key or organization does not have it enabled, the bot quietly carries on without it.
- **Richer replies.** Numbered steps, bullets, bold and code blocks are shown properly, with follow-up question buttons and an "Open <screen>" button when the learner wants to go somewhere. Long answers can be opened in the big chat.
- **Fallbacks.** If the strongest model is unavailable the main model answers. If the AI is off or unreachable, the offline bot answers and searches the learner's own lessons.

Set these environment variables on your host:

- `ANTHROPIC_API_KEY` (turns the AI on; without any key the offline bot answers everything)
- **Free option:** use any OpenAI-compatible provider that has a free tier (for example Groq, Google Gemini or OpenRouter). Set `BOT_PROVIDER=openai`, `BOT_API_KEY=<their key>`, `BOT_API_URL=<their chat completions URL>` and `BOT_MODEL=<a free model name>`. One model serves every tier, and web search is off. Free models are weaker and have daily limits, so lower `BOT_PER_DAY` to match.
- `BOT_MODEL` main model (default `claude-sonnet-5-5`), `BOT_FAST_MODEL` light chat (default `claude-haiku-5-5`), `BOT_DEEP_MODEL` hard questions (default `claude-opus-5-5`)
- `BOT_WEB=0` turns off live web search (default on, used only for questions about current events or changing facts)
- Cost controls per learner: `BOT_PER_MIN` (default 10 messages a minute), `BOT_PER_DAY` (default 150 messages), `BOT_TOKENS_PER_DAY` (default 90000 tokens), `BOT_DEEP_PER_DAY` (default 25 deep answers on the strongest model, then the main model takes over)
- `BOT_MAX_CONCURRENT` (default 24 simultaneous AI calls)

**No AI at all (free, no key):** if no key is set, the server answers with a built-in helper: the app fact sheet (with your real fees and prices), the learner's own lessons, a calculator, and Wikipedia summaries for "what is / who is / capital of" questions (needs your server to reach wikipedia.org; the source is always named). It cannot reason through new, open-ended questions. Turn it off with `BOT_LOCAL=0`.

The key stays on the server. Signed-in learners only. The server logs one line per answer (tier, model, time, tokens) and never logs message text.

**After you add or change courses**, rebuild the search index: `npm run build:kb` (needs Playwright with Chromium on your computer). It reads the finished pages, so the bot always matches what learners see. Edit `bot-app-kb.js` when app rules change. Run `npm test` (backend) and `npm run test:bot` (bot, uses a mock AI, no key needed).

## Practice questions in the bot

`bot-pq.json` holds exam-style practice questions (WASSCE-style senior high school subjects and first-year university courses) that the bot uses when a learner asks for past questions, practice or a quiz. They are original questions written in the style of those exams, not copies of real papers.

Each entry: `{"lvl":"shs"|"uni","sub":"Physics","topic":"Heat","q":"...","o":["opt A","opt B","opt C","opt D"],"a":"B","x":"short explanation"}`. Use plain text, no `<` or `>` characters, exactly 4 options and one correct letter. Add entries to the array and redeploy; no code change is needed. The bot matches on the subject name (for example "give me physics questions") and on topic words.

## Builder mode

After a learner finishes all 4 levels of a course, its capstone project unlocks under Home > Start building (or Work > Builder mode). `builder-projects.json` holds one project per course id: steps, guided fields, a checklist, and for code projects a starter file. Kinds: `web` (HTML editor with live preview), `python` (editor with a Run button that loads Pyodide from jsDelivr on demand), `doc` (guided write-up).

Review: with `ANTHROPIC_API_KEY` set, OVA checks the work against the checklist (pass mark 70%; code checks must also match their regex). Without a key a quick key-point check is used (pass mark 80%). A passed build earns a Builder badge, appears on the public portfolio page, and is added to the learner's portfolio items. Learners get 6 reviews per build per day. Builds are stored in `db.docs['builds/<uid>']`. To add or change a project, edit `builder-projects.json` (checks use `kw` keyword lists for written work and `re` regex strings for code).

## Projects library and Weekly Builder Challenge
- Builder mode now opens with four real-world project tiles (Build an app, Start a business, Create a website, Build electronics). Tapping a tile filters the course projects; the mapping is `LIBCATS` in `server.js`.
- A Weekly Builder Challenge (3-day mission, open to everyone) rotates every Monday through `challenges.json`. Students hand in two short answers, OVA reviews them against a checklist (same reviewer as course builds), and a pass adds a "Challenge:" entry to the portfolio. API: `/api/challenge/get|save|submit`. Add more missions by appending to `challenges.json`.

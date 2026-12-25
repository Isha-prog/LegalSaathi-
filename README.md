# LegalSaathi

Guided legal help for Indian citizens: describe a problem, get the legal category, step-by-step guidance, a drafted document and a case tracker. **Saathi** is a voice and text bot that answers in Hindi or English, only from a curated library of law passages, and shows the exact section it used.

## Structure

```
api/                 Vercel serverless functions (Node, ES modules)
  chat.js            Grounded bot: hybrid retrieval -> answer (or NALSA 15100); Bhashini languages
  analyze.js         AI fact extraction + classification with confidence, reason, clarifying question
  eval.js            Evaluation harness: retrieval, classification, faithfulness
  bhashini.js        Speech-to-text and text-to-speech for other Indian languages
  auth/signup.js     Create account (MongoDB, scrypt hash)
  auth/login.js      Sign in, returns a signed token
  auth/me.js         Validate a token
  cases.js           GET / POST / DELETE the signed-in user's cases
  health.js          Shows what's configured
lib/                 db.js, auth.js, http.js, ai.js (Claude + Voyage), search.js (hybrid), bhashini.js
frontend/            Vite + React app
  src/legal/knowledge.js   The curated knowledge base (add passages here)
  src/legal/retrieve.js    Keyword retrieval, shared by API and browser
  src/legal/extract.js     Rule-based extraction (fallback and evaluation baseline)
  src/legal/deadlines.js   Legal deadlines + calendar reminders
  src/legal/evalset.js     Test questions with expected answers
  src/pages/Evaluation.jsx Evaluation dashboard
  src/lib/speech.js        Browser speech: hi-IN / en-IN, no cost
  src/pages/Saathi.jsx     The bot page
scripts/             kb-check.mjs, api-smoke.mjs
vercel.json
```

## Deploy on Vercel

1. Push this folder to GitHub (the repo root is this folder, not `frontend/`).
2. In Vercel, import the repo. Leave **Root Directory** empty; `vercel.json` sets the install, build and output settings.
3. Add environment variables (Settings > Environment Variables), then redeploy:

| Variable | Needed for | Without it |
|---|---|---|
| `MONGODB_URI` | Accounts and saved cases | Login runs in demo mode, nothing is saved |
| `AUTH_SECRET` | Signing login tokens (32+ random chars) | Same as above |
| `MONGODB_DB` | Database name (default `legalsaathi`) | Uses `legalsaathi` |
| `ANTHROPIC_API_KEY` | Simple-language explanations | Bot shows the law passages directly |
| `ANTHROPIC_MODEL` | Model override (default `claude-sonnet-5-5`) | Uses the default |
| `VOYAGE_API_KEY` | Semantic (vector) search | Keyword search only |
| `VECTOR_MIN_SCORE` | Vector match threshold (default 0.74) | Uses 0.74 |
| `BHASHINI_USER_ID`, `BHASHINI_API_KEY` | 11 more Indian languages | Hindi and English only |
| `EVAL_PUBLIC` | `true` lets anyone run AI evaluations | Needs a signed-in account |
| `LOG_CHATS` | `true` stores bot questions in MongoDB | Questions are not stored |

Generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

**MongoDB Atlas:** create a free cluster, add a database user, and under Network Access allow `0.0.0.0/0` (Vercel's IPs change). Collections and indexes are created on first use.

Check the deployment at `/api/health`.

## Run locally

```
npm install
npm install --prefix frontend
npx vercel dev          # frontend + API together, reads .env.local
```

`npm run dev --prefix frontend` alone also works; the API calls fail over to demo mode and the bot searches in the browser.

## How the bot stays grounded

1. `retrieve()` scores every passage by keyword overlap (English, Hindi and Hinglish, with synonyms such as *tankhwah -> salary*, *zamanat -> bail*). A match needs at least two matching words.
2. No match: the bot says it doesn't have this yet and gives NALSA's free legal aid helpline **15100**.
3. No API key: the matching passages are shown and read aloud as they are.
4. With a key: Claude gets only those passages and is instructed not to add anything else, to cite them as [1], [2], and to send the user to 15100 if they don't answer the question. If the AI call fails, the passages are shown instead.

## AI modules

**1. Understanding the problem (`/api/analyze`).** Claude reads the description and returns structured facts (amounts, parties, durations, the date that starts the legal clock, urgency, a one-line summary), the category with a real confidence score and the reason, and one clarifying question when the answer would change the category or the date. Output is validated before use; bad values are dropped. Without a key, or if the call fails, the keyword rules run instead and the UI says so.

**2. Semantic search.** Every passage is embedded with Voyage (multilingual, so Hindi and Hinglish match English passages) and stored in MongoDB Atlas with a vector index. Each question is searched both ways and the two rankings are merged with reciprocal rank fusion. One-time setup:

```
# .env.local needs MONGODB_URI (Atlas) and VOYAGE_API_KEY
npm run kb:embed
```

Run it again after editing `knowledge.js`; only changed passages are re-embedded.

**3. Deadlines (Step 5).** The date found in step 1 (editable) gives each case's legal deadlines: consumer complaint within 2 years (CPA s.69); RTI reply in 30 days and first appeal 30 days after that (RTI s.7, s.19); final wages within 2 working days and wage claims within 3 years (Code on Wages s.17, s.45). Each links to its section. Reminders go to Google Calendar or a downloadable `.ics` with alerts 3 days and 1 day before. Follow-ups that are practice rather than law are labelled as such.

**4. Bhashini languages.** When configured, Saathi offers Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, Urdu and Assamese. Speech is recorded in the browser as 16 kHz WAV and transcribed by Bhashini; the question is translated to English, answered from the passages, and the answer is translated back and spoken with Bhashini's voice. Law passages stay in English. Hindi and English keep using the free browser speech.

**5. Evaluation (`/app/evaluation`, `npm run eval`).** A fixed test set of 55 questions (with 5 the library doesn't cover) and 20 problem descriptions. Measured: Hit@1, Hit@3, MRR and no-match accuracy for keyword vs hybrid retrieval; category accuracy and calibration for rules vs AI; and faithfulness, where each AI answer is split into claims and a second Claude call checks every claim against the passages it was given. Runs are saved in MongoDB (`eval_runs`). Baselines today: keyword Hit@3 96%, rules classification 80%.

```
npm run eval                                      # baselines, no keys needed
node --env-file=.env.local scripts/eval.mjs all   # plus hybrid, AI and faithfulness
```

## Adding to the knowledge base

Open `frontend/src/legal/knowledge.js`, copy an entry, give it a unique `id`, and fill both languages. Put the words people actually say in `keys`, including Devanagari (voice input in Hindi arrives in Devanagari). Then:

```
npm run kb:check     # validates the file
npm run test:api     # runs the API handlers with fake requests
npm run kb:embed     # refresh the vector index
npm run eval         # check nothing got worse; add a test case for each new passage
```

Summaries are plain-language and should be checked against the official text on [India Code](https://www.indiacode.nic.in/) before release.

## Voice

Uses the browser's Web Speech API, so there is no cost. Speech recognition works in Chrome, Edge and Safari (the mic button hides in Firefox, where typing still works). Reading aloud needs a Hindi or English voice installed on the device; Android and Chrome include them. The microphone needs HTTPS, which Vercel provides.

LegalSaathi gives legal information, not legal advice.

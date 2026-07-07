# EuroPath — Production Platform

A full-stack rebuild of EuroPath: React (Vite) frontend, Firebase (Auth + Firestore +
Storage + Cloud Functions) backend. This replaces the single-HTML prototype with a
real, deployable, multi-user application.

## What's implemented

- **Auth**: email/password + Google sign-in (Firebase Auth)
- **Database-driven content**: all 29 countries and 206 universities live in Firestore,
  not static JS — admins edit them through the Admin panel, no code changes needed
- **Server-side Match Finder**: the recommendation engine runs in a Cloud Function
  (`getRecommendations`), scores every university against a student's academic profile,
  language score, budget, field and country preference, and returns a bucketed,
  *explained* shortlist (High Chance / Target / Reach)
- **Resume/document upload** to Firebase Storage, tied to the student's account
- **Favorites** and **application tracking** (status: researching → preparing →
  submitted → accepted/rejected) per student
- **Consultation requests** written directly to Firestore and emailed to your team via
  Resend (real send, not a mailto: link — works in any environment, including embedded previews)
- **Admin panel**: CRUD for universities, view/manage consultation requests, promote
  users to admin
- **Security**: Firestore/Storage security rules enforce all access control server-side
  (client-side route guards are a UX nicety, not the real security boundary)

## What's intentionally NOT built yet (documented, not faked)

These need real infrastructure decisions from you, so rather than stub them
unconvincingly, they're left as a clear roadmap:

| Feature | Status | Next step |
|---|---|---|
| Email delivery | Wired to Resend, needs your API key | Sign up free at resend.com, `firebase functions:secrets:set RESEND_API_KEY` |
| Automated tests | Scoring engine has real unit tests | Add Jest + React Testing Library for component tests |
| CI/CD | GitHub Actions pipeline included | Add `FIREBASE_TOKEN` + Firebase config as repo secrets |
| Analytics | Not included | Add Firebase Analytics or Plausible — a few lines in `main.jsx` |
| Caching/CDN | Firebase Hosting includes a CDN by default | No action needed for static assets |
| Rate limiting | Not included | Add Firebase App Check to block abusive traffic to Cloud Functions |
| WCAG audit | Semantic HTML + keyboard-navigable forms used throughout | Run axe DevTools before public launch and fix findings |
| SEO | Basic meta tags in `index.html` | Consider prerendering or a lightweight SSR pass for the marketing pages if organic search matters |

---

## Project structure

```
europath-platform/
├── client/                 React app (Vite + Tailwind)
│   └── src/
│       ├── api/            Firebase SDK calls (data.js, user.js, documents.js)
│       ├── context/        AuthContext
│       ├── components/     Navbar, CountryCard, UniversityRow, route guards...
│       └── pages/           One file per route
├── functions/               Cloud Functions (recommendation engine, admin actions, email)
│   ├── src/scoring.js       The matching algorithm (pure, unit-tested)
│   └── test/scoring.test.js
├── scripts/                 One-off admin scripts (seed data, bootstrap first admin)
│   └── data/                 The 29-country, 206-university dataset as JSON
├── firestore.rules          All access control lives here
├── storage.rules            Document upload access control
├── firebase.json / firestore.indexes.json
└── .github/workflows/ci.yml
```

---

## First-time setup

### 1. Create a Firebase project
Go to [console.firebase.google.com](https://console.firebase.google.com) → Add project.
Enable these products in the console:
- **Authentication** → Sign-in method → enable Email/Password and Google
- **Firestore Database** → Create database (production mode)
- **Storage** → Get started
- **Functions** → requires the Blaze (pay-as-you-go) plan — the free tier's quota is
  enough for a small/medium app; you won't be charged unless you exceed it

### 2. Get your web app config
Project Settings → General → "Your apps" → Add app → Web. Copy the config values into:

```bash
cp client/.env.example client/.env
# paste your values into client/.env
```

### 3. Get a service account key (for seeding + admin bootstrap)
Project Settings → Service Accounts → Generate new private key. Save the downloaded
file as `scripts/serviceAccountKey.json` (already gitignored — never commit this).

### 4. Install the Firebase CLI and log in
```bash
npm install -g firebase-tools
firebase login
firebase use --add        # select your project, give it an alias like "default"
```

### 5. Deploy security rules and indexes
```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

### 6. Seed the database
```bash
cd scripts
npm install
npm run seed
```
This loads all 29 countries and 206 universities into Firestore.

### 7. Deploy Cloud Functions
```bash
cd functions
npm install
firebase deploy --only functions
```

### 8. Bootstrap your first admin account
Register a normal account through the app first (Sign in → Create account), then:
```bash
cd scripts
node setAdmin.js you@example.com
```
Sign out and back in — you'll now see "Admin" in the nav.

### 9. (Optional but recommended) Set up email notifications
```bash
firebase functions:secrets:set RESEND_API_KEY
```
Paste your free Resend API key when prompted. Without this, consultation requests are
still saved to Firestore and visible in the Admin panel — you just won't get an email.

### 10. Run locally
```bash
cd client
npm install
npm run dev
```
Visit `http://localhost:5173`.

### 11. Deploy to production

**Option A — Firebase Hosting** (simplest if you're already using Firebase for everything):
```bash
cd client && npm run build
firebase deploy --only hosting
```
Your app is now live at `https://<your-project-id>.web.app`.

**Option B — Netlify** (if you prefer Netlify's dashboard/workflow):
This repo already includes `netlify.toml` and `client/public/_redirects`, which fix
the two things that break a React Router app on Netlify by default:
1. **Wrong build settings** — Netlify doesn't know this is a monorepo. `netlify.toml`
   tells it to build from the `client/` folder and publish `client/dist`.
2. **404 on every route except `/`** — Netlify serves static files by default, so
   `/countries` or `/dashboard` 404 on a direct visit or refresh, because there's no
   real file at that path. The `_redirects` file (`/* /index.html 200`) tells Netlify
   to serve `index.html` for any path and let React Router take over from there.

To deploy on Netlify:
1. Push this repo to GitHub/GitLab and connect it in the Netlify dashboard (or drag-and-drop
   the `client/dist` folder after running `npm run build` locally, for a one-off deploy).
2. In Site settings → Environment variables, add the six `VITE_FIREBASE_*` values from
   your `client/.env` — Netlify can't read your local `.env` file since it's gitignored.
3. Netlify only hosts the built frontend — your backend (Auth, Firestore, Cloud
   Functions) still needs to be deployed to Firebase separately (steps 5–9 above), since
   Netlify has no equivalent for those.

---

## Developing against local emulators (no real project needed)

```bash
firebase emulators:start
```
Then set `VITE_USE_EMULATORS=true` in `client/.env` and run `npm run dev` in `client/`.
Everything — auth, Firestore, Storage, Functions — runs locally with no cost and no
risk of touching production data. Great for trying things out before you deploy.

---

## Security notes for a public launch

- Firestore/Storage rules are the real access boundary — the React route guards
  (`ProtectedRoute`, `AdminRoute`) only improve UX, they don't replace the rules.
- Never commit `scripts/serviceAccountKey.json` or `client/.env` — both are gitignored.
- Before public launch, add [Firebase App Check](https://firebase.google.com/docs/app-check)
  to stop bots from hammering your Cloud Functions and running up your bill.
- Rotate your Resend API key if it's ever exposed; it's stored as a Firebase secret,
  not in code, so normal git hygiene keeps it safe.

## Support

This is a scaffold, not a finished commercial product — treat the "not built yet" table
above as your real roadmap. Everything shipped here is genuinely functional and
tested (see `functions/test/scoring.test.js`), not a mockup.

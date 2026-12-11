# StudentHub

Student academic companion built with **Expo + Expo Router + NativeWind (Tailwind) + Firebase Auth + Cloud Firestore**.

Scaffolded with:

```bash
npx rn-new@latest StudentHub --expo-router --tabs --nativewind --firebase --npm --no-git
```

Then customized into a full course project (JSX + Tailwind `className`).

## What the app does

Students can:

1. Register / login and manage profile
2. See a dashboard (today’s classes, pending tasks, notes, announcements)
3. Manage weekly timetable (CRUD)
4. Track assignments with priority + complete filters (CRUD)
5. Keep study notes with search (CRUD)
6. View / post campus announcements

## Tech stack

| Layer | Tech |
|-------|------|
| Mobile | React Native Expo |
| Navigation | Expo Router (tabs) |
| Styling | NativeWind / Tailwind (`className`) |
| Auth | Firebase Authentication (email/password) |
| Database | Cloud Firestore |
| Language | JavaScript (JSX) |

No separate Node/Express backend. The Expo app talks to Firebase directly.

## Project structure

```text
StudentHub/
├── app/
│   ├── _layout.jsx
│   ├── index.jsx
│   ├── (auth)/login.jsx, register.jsx
│   └── (tabs)/
│       ├── index.jsx          # Dashboard
│       ├── timetable.jsx
│       ├── tasks.jsx
│       ├── notes.jsx
│       ├── announcements.jsx
│       └── profile.jsx
├── components/                # Shared UI (Button, Input, Card, …)
├── context/AuthContext.jsx
├── utils/
│   ├── firebase.js            # Firebase init from .env
│   ├── bootstrap.js           # Auto-creates schema + sample announcements
│   ├── auth.js
│   ├── timetable.js
│   ├── tasks.js
│   ├── notes.js
│   └── announcements.js
├── constants/theme.js
├── .env.example
├── firestore.rules.example
└── CONTRIBUTORS.md
```

## Firestore collections (auto-initialized)

On **first successful login**, `utils/bootstrap.js` writes `_meta/schema` and seeds sample announcements if the project is empty.

| Collection | Fields |
|------------|--------|
| `users` | name, email, university, createdAt, updatedAt |
| `timetables` | userId, subject, teacher, room, day, startTime, endTime, createdAt |
| `tasks` | userId, title, description, dueDate, priority, completed, createdAt, updatedAt |
| `notes` | userId, title, content, subject, createdAt, updatedAt |
| `announcements` | title, description, createdBy, createdByName, createdAt |
| `_meta/schema` | version + documented field map |

Personal data is scoped by `userId`. Announcements are shared for all signed-in students.

---

## Friend setup (step by step)

### 1. Prerequisites

- Node.js 18+ (LTS recommended)
- Expo Go app on phone (Android/iOS)
- Google account for Firebase

### 2. Install project

```bash
cd Mobile-App-Assign
npm install
```

### 3. Create Firebase project

**Option A – Firebase Console (recommended)**

1. Open [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** → name it (e.g. `StudentHub`)
3. Disable Google Analytics if you want (optional) → Create project

**Option B – Firebase Studio**

1. Open [Firebase Studio](https://studio.firebase.google.com/) / Firebase console project workspace
2. Create or open the same project
3. You still need the **Web app config keys** from Project settings (same as Console)

### 4. Register a Web app (required for Expo)

1. Project Overview → gear → **Project settings**
2. Under **Your apps** → click **Web** (`</>`)
3. App nickname: `StudentHub Expo`
4. Register app
5. Copy the `firebaseConfig` object values

### 5. Enable Email/Password Auth

1. Build → **Authentication** → Get started
2. Sign-in method → **Email/Password** → Enable → Save

### 5b. Enable Firebase Storage (for profile photos)

1. Build → **Storage** → Get started
2. Start in test mode for demo → Done
3. Rules can stay open for class demo, e.g. `allow read, write: if request.auth != null;`

### 6. Create Cloud Firestore

1. Build → **Firestore Database** → Create database
2. Start in **test mode** for the demo (or production + paste rules below)
3. Choose any region → Enable

### 7. Paste security rules

1. Firestore → **Rules**
2. Replace with contents of [`firestore.rules.example`](firestore.rules.example)
3. Publish

### 8. Add keys to `.env`

```bash
cp .env.example .env
```

Edit `.env`:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

**Important:** never put a Firebase **service account private key** in this app. Only the public web config.

### 9. Run the app

```bash
npx expo start -c
```

- Press `a` for Android emulator, or
- Scan QR code with **Expo Go**

### 10. First login = DB bootstrap

1. Open app → **Create account**
2. Register any email/password
3. App automatically:
   - creates `users/{uid}`
   - writes `_meta/schema`
   - seeds sample announcements
4. Then use Timetable / Tasks / Notes / Announcements normally

If you point `.env` at a **different** Firebase project, the same bootstrap runs again on first login for that project.

---

## Demo script (viva)

1. Register + login
2. Dashboard overview
3. Add a class in Timetable
4. Create a High-priority task and mark complete
5. Add a note and search it
6. Post an announcement
7. Edit profile + logout

## Troubleshooting

| Issue | Fix |
|-------|-----|
| “Firebase not configured” banner | Fill real values in `.env`, restart with `npx expo start -c` |
| Auth / Firestore permission errors | Enable Email/Password; publish `firestore.rules.example` |
| Styles not applying | Confirm `global.css` import in `app/_layout.jsx` and restart with `-c` |
| Env changes not picked up | Always restart Expo after editing `.env` (`-c` clears cache) |
| Expo Go can’t connect | Same Wi-Fi as PC, or use tunnel: `npx expo start --tunnel` |

## Group members

See [`CONTRIBUTORS.md`](CONTRIBUTORS.md).

# StudentHub – 5 Member Division

Everyone works in the same Expo repo. Keep changes inside your module files so merges stay clean.

| Member | Module | Files |
|--------|--------|-------|
| 1 | Authentication & Profile | `app/(auth)/*`, `app/(tabs)/profile.jsx`, `utils/auth.js`, `context/AuthContext.jsx` |
| 2 | Timetable | `app/(tabs)/timetable.jsx`, `utils/timetable.js` |
| 3 | Tasks / Assignments | `app/(tabs)/tasks.jsx`, `utils/tasks.js` |
| 4 | Notes | `app/(tabs)/notes.jsx`, `utils/notes.js` |
| 5 | Dashboard & Announcements | `app/(tabs)/index.jsx`, `app/(tabs)/announcements.jsx`, `utils/announcements.js`, `app/(tabs)/_layout.jsx` |

## Shared (do not break casually)

- `utils/firebase.js` – Firebase init
- `utils/bootstrap.js` – first-login schema seed
- `components/*` – shared UI
- `constants/theme.js` – colors / days / priorities
- `.env` – Firebase keys (local only, never commit)

## Demo tip

Each member should be able to show Create / Edit / Delete for their module after login.

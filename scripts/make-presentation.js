/**
 * StudentHub MAD course presentation generator
 */
const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SHOTS = path.join(ROOT, 'docs', 'screenshots');
const OUT = path.join(ROOT, 'docs', 'StudentHub_MAD_Presentation.pptx');

const C = {
  bg: 'F4F3F8',
  white: 'FFFFFF',
  ink: '1C1B2E',
  inkSoft: '5C5A72',
  muted: '9B98B0',
  purple: '8B7CFF',
  purpleSoft: 'EDE9FF',
  purpleDeep: '6C5CE7',
  mint: 'C8F5E4',
  peach: 'FFE1C7',
  lilac: 'E4D9FF',
  nav: '1F1E2E',
};

function shot(name) {
  const p = path.join(SHOTS, name);
  return fs.existsSync(p) ? p : null;
}

async function main() {
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: 'WIDE', width: 13.333, height: 7.5 });
  pptx.layout = 'WIDE';
  pptx.author = 'StudentHub Team';
  pptx.title = 'StudentHub — MAD Course Project';

  // 1 Title
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 0.35, h: 7.5, fill: { color: C.purple } });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 0.8, y: 1.3, w: 2.2, h: 0.45, fill: { color: C.purpleSoft }, rectRadius: 0.2,
    });
    s.addText('MAD COURSE PROJECT', {
      x: 0.8, y: 1.35, w: 2.2, h: 0.35, fontSize: 11, fontFace: 'Arial',
      color: C.purpleDeep, align: 'center', bold: true,
    });
    s.addText('StudentHub', {
      x: 0.8, y: 2.1, w: 7, h: 1, fontSize: 54, fontFace: 'Arial', color: C.ink, bold: true,
    });
    s.addText('Your academic life — schedule, tasks, notes, notices & study groups — in one calm student portal.', {
      x: 0.8, y: 3.2, w: 7.2, h: 0.9, fontSize: 18, fontFace: 'Arial', color: C.inkSoft,
    });
    s.addText('Expo · React Native · Firebase\nPresented by Abdul Samad  ·  SMIU  ·  5th Semester', {
      x: 0.8, y: 5.5, w: 7, h: 0.8, fontSize: 14, fontFace: 'Arial', color: C.muted,
    });
    const home = shot('02_home.png');
    if (home) {
      s.addImage({ path: home, x: 8.6, y: 0.7, w: 3.9, h: 6.1, shadow: { type: 'outer', color: '1C1B2E', blur: 18, opacity: 0.18 } });
    }
  }

  // 2 Agenda
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addText('Agenda', { x: 0.8, y: 0.5, w: 10, h: 0.7, fontSize: 36, bold: true, color: C.ink, fontFace: 'Arial' });
    const items = [
      ['01', 'Problem & motivation'],
      ['02', 'What StudentHub does'],
      ['03', 'Tech stack & why we chose it'],
      ['04', 'How the system works'],
      ['05', 'Feature walkthrough + screens'],
      ['06', 'Demo, APK & closing'],
    ];
    items.forEach((it, i) => {
      const y = 1.5 + i * 0.85;
      s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
        x: 0.8, y, w: 11.5, h: 0.7, fill: { color: C.white }, rectRadius: 0.18,
      });
      s.addText(it[0], { x: 1.0, y: y + 0.15, w: 1, h: 0.4, fontSize: 18, bold: true, color: C.purpleDeep, fontFace: 'Arial' });
      s.addText(it[1], { x: 2.2, y: y + 0.15, w: 9, h: 0.4, fontSize: 18, color: C.ink, fontFace: 'Arial' });
    });
  }

  // 3 Problem
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addText('The problem', { x: 0.8, y: 0.5, w: 10, h: 0.7, fontSize: 36, bold: true, color: C.ink, fontFace: 'Arial' });
    s.addText('Students juggle class times, deadlines, notes, campus notices and group work across chats, notebooks and random apps.', {
      x: 0.8, y: 1.3, w: 11.5, h: 0.7, fontSize: 18, color: C.inkSoft, fontFace: 'Arial',
    });
    const pains = [
      { t: 'Scattered tools', d: 'Timetable in one place, tasks in another, notices in WhatsApp.', c: C.peach },
      { t: 'Missed deadlines', d: 'Hard to see what is due today vs later this week.', c: C.lilac },
      { t: 'Group friction', d: 'Sharing files and joining teams without clear ownership.', c: C.mint },
    ];
    pains.forEach((p, i) => {
      const x = 0.8 + i * 4;
      s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
        x, y: 2.5, w: 3.7, h: 3.5, fill: { color: p.c }, rectRadius: 0.25,
      });
      s.addText(p.t, { x: x + 0.3, y: 2.9, w: 3.1, h: 0.8, fontSize: 22, bold: true, color: C.ink, fontFace: 'Arial' });
      s.addText(p.d, { x: x + 0.3, y: 3.9, w: 3.1, h: 1.5, fontSize: 15, color: C.inkSoft, fontFace: 'Arial' });
    });
  }

  // 4 Solution
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addText('Our solution — StudentHub', { x: 0.8, y: 0.5, w: 12, h: 0.7, fontSize: 34, bold: true, color: C.ink, fontFace: 'Arial' });
    s.addText('One mobile student portal that keeps academic day-to-day work together — calm UI, cloud sync, ready for campus demo.', {
      x: 0.8, y: 1.3, w: 7, h: 1, fontSize: 17, color: C.inkSoft, fontFace: 'Arial',
    });
    const feats = [
      'Secure email login',
      'Live weekly schedule',
      'Tasks & priorities',
      'Study notebook',
      'Campus notices',
      'Study groups + invites',
    ];
    feats.forEach((f, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 0.8 + col * 3.6;
      const y = 2.6 + row * 1.1;
      s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
        x, y, w: 3.3, h: 0.85, fill: { color: C.white }, rectRadius: 0.2,
      });
      s.addShape(pptx.shapes.OVAL, {
        x: x + 0.2, y: y + 0.22, w: 0.4, h: 0.4, fill: { color: C.purpleSoft },
      });
      s.addText(f, { x: x + 0.8, y: y + 0.22, w: 2.3, h: 0.45, fontSize: 15, color: C.ink, fontFace: 'Arial', bold: true });
    });
    const home = shot('02_home.png');
    if (home) s.addImage({ path: home, x: 8.5, y: 1.2, w: 4.1, h: 5.5 });
  }

  // 5 Tech stack
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addText('Tech stack', { x: 0.8, y: 0.45, w: 10, h: 0.6, fontSize: 34, bold: true, color: C.ink, fontFace: 'Arial' });
    s.addText('Chosen for product quality, speed of iteration, and a real cloud backend — not a throwaway prototype.', {
      x: 0.8, y: 1.15, w: 11.5, h: 0.5, fontSize: 15, color: C.inkSoft, fontFace: 'Arial',
    });
    const stack = [
      { t: 'Expo + React Native', d: 'Cross-platform UI, Expo Router navigation, fast demos on emulator & devices.', c: C.purpleSoft },
      { t: 'NativeWind / design system', d: 'Consistent spacing, typography and pastel student-portal look.', c: C.lilac },
      { t: 'Firebase Auth', d: 'Email/password accounts with secure session handling on device.', c: C.mint },
      { t: 'Cloud Firestore', d: 'Realtime academic data — classes, tasks, notes, groups, invites.', c: C.peach },
      { t: 'Firebase Storage', d: 'Profile photos without running our own file servers.', c: C.purpleSoft },
      { t: 'No custom Express API', d: 'Less infra to host; Firebase security rules protect student data.', c: C.lilac },
    ];
    stack.forEach((item, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 0.8 + col * 4;
      const y = 1.9 + row * 2.5;
      s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
        x, y, w: 3.75, h: 2.2, fill: { color: item.c }, rectRadius: 0.22,
      });
      s.addText(item.t, { x: x + 0.25, y: y + 0.35, w: 3.25, h: 0.55, fontSize: 16, bold: true, color: C.ink, fontFace: 'Arial' });
      s.addText(item.d, { x: x + 0.25, y: y + 1.0, w: 3.25, h: 0.9, fontSize: 13, color: C.inkSoft, fontFace: 'Arial' });
    });
  }

  // 6 Why
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addText('Why this stack fits MAD', { x: 0.8, y: 0.5, w: 12, h: 0.7, fontSize: 34, bold: true, color: C.ink, fontFace: 'Arial' });
    const why = [
      ['Mobile-first learning outcomes', 'We ship a real Android experience with navigation, forms, media and offline-friendly patterns.'],
      ['Cloud as the source of truth', 'Any teammate or classmate can use the same live data — laptop does not need to stay on.'],
      ['Polish under deadline pressure', 'Expo + Firebase let us spend time on UX (schedule, groups, toasts) instead of server ops.'],
      ['Demo-friendly', 'Expo Go for development; installable APK for presentation day handoff.'],
    ];
    why.forEach((w, i) => {
      const y = 1.5 + i * 1.3;
      s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
        x: 0.8, y, w: 11.7, h: 1.1, fill: { color: i % 2 ? C.purpleSoft : C.white }, rectRadius: 0.2,
      });
      s.addText(w[0], { x: 1.1, y: y + 0.18, w: 11, h: 0.35, fontSize: 16, bold: true, color: C.ink, fontFace: 'Arial' });
      s.addText(w[1], { x: 1.1, y: y + 0.55, w: 11, h: 0.4, fontSize: 14, color: C.inkSoft, fontFace: 'Arial' });
    });
  }

  // 7 Architecture
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addText('How it works', { x: 0.8, y: 0.45, w: 12, h: 0.6, fontSize: 34, bold: true, color: C.ink, fontFace: 'Arial' });
    const boxes = [
      { t: '1. App UI', d: 'Expo Router screens\nTabs + stack pages', c: C.mint },
      { t: '2. Auth', d: 'Firebase Auth\nSession on device', c: C.lilac },
      { t: '3. Data', d: 'Firestore docs\nusers, tasks, groups…', c: C.peach },
      { t: '4. Media', d: 'Storage bucket\nprofile photos', c: C.purpleSoft },
    ];
    boxes.forEach((b, i) => {
      const x = 0.7 + i * 3.15;
      s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
        x, y: 1.5, w: 2.95, h: 2.8, fill: { color: b.c }, rectRadius: 0.22,
      });
      s.addText(b.t, { x: x + 0.2, y: 1.8, w: 2.55, h: 0.6, fontSize: 18, bold: true, color: C.ink, fontFace: 'Arial' });
      s.addText(b.d, { x: x + 0.2, y: 2.6, w: 2.55, h: 1.3, fontSize: 14, color: C.inkSoft, fontFace: 'Arial' });
      if (i < 3) {
        s.addText('→', { x: x + 2.75, y: 2.5, w: 0.5, h: 0.5, fontSize: 24, color: C.purpleDeep, fontFace: 'Arial' });
      }
    });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 0.8, y: 4.7, w: 11.7, h: 2.1, fill: { color: C.white }, rectRadius: 0.22,
    });
    s.addText('Groups flow', {
      x: 1.1, y: 4.95, w: 11, h: 0.4, fontSize: 16, bold: true, color: C.ink, fontFace: 'Arial',
    });
    s.addText('Create group (you become admin) → share Group ID → classmate sends join request → admin Accept/Reject.\nInvite by email → classmate must Accept before joining. Share Drive/Docs links inside the group.', {
      x: 1.1, y: 5.45, w: 11, h: 1.1, fontSize: 14, color: C.inkSoft, fontFace: 'Arial',
    });
  }

  function featureSlide(title, subtitle, bullets, imgName, tint) {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
      x: 0.6, y: 0.5, w: 7.3, h: 6.5, fill: { color: tint }, rectRadius: 0.28,
    });
    s.addText(title, { x: 0.95, y: 0.9, w: 6.6, h: 0.7, fontSize: 30, bold: true, color: C.ink, fontFace: 'Arial' });
    s.addText(subtitle, { x: 0.95, y: 1.6, w: 6.6, h: 0.5, fontSize: 15, color: C.inkSoft, fontFace: 'Arial' });
    bullets.forEach((b, i) => {
      s.addText('●  ' + b, {
        x: 0.95, y: 2.4 + i * 0.7, w: 6.6, h: 0.55, fontSize: 16, color: C.ink, fontFace: 'Arial',
      });
    });
    const img = shot(imgName);
    if (img) s.addImage({ path: img, x: 8.4, y: 0.6, w: 4.2, h: 6.3 });
  }

  featureSlide(
    'Home dashboard',
    'Greeting, today’s pulse, quick access',
    [
      'Time-based greeting with profile avatar',
      'Today’s classes & pending task counts',
      'Shortcuts to Schedule, Tasks, Notes, Groups',
      'Bell opens campus notifications',
    ],
    '02_home.png',
    C.white
  );

  featureSlide(
    'My schedule',
    'Real week strip + class cards',
    [
      'Week days show actual calendar dates',
      'Swipe weeks; jump back to this week',
      'Times shown with AM / PM',
      'Soft timeline cards with room & teacher',
    ],
    '03_schedule.png',
    C.mint
  );

  featureSlide(
    'Tasks',
    'Priorities students actually use',
    [
      'Filters: All, To do, In progress, Done',
      'Due dates and progress cues',
      'Trash icon delete (clean UX)',
      'Synced to Firestore per student',
    ],
    '04_tasks.png',
    C.peach
  );

  featureSlide(
    'Study groups',
    'Create, request, invite, share',
    [
      'Create group → you are admin',
      'Join with Group ID (admin approval)',
      'Email invite must be accepted',
      'Share links, docs and notes inside',
    ],
    '05_groups.png',
    C.lilac
  );

  featureSlide(
    'Notifications',
    'Campus notices in one place',
    [
      'Seeded + student-posted announcements',
      'Readable pastel cards',
      'Own notices can be removed (trash)',
      'Opened from the home bell',
    ],
    '01_home.png',
    C.purpleSoft
  );

  featureSlide(
    'Profile & notes',
    'Identity + study notebook',
    [
      'Name, university, semester, section',
      'Optional profile photo via Storage',
      'Notes searchable by subject/content',
      'Friendly error toasts (no raw Firebase codes)',
    ],
    '06_profile.png',
    C.white
  );

  // Demo / APK
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.bg } });
    s.addText('Demo & distribution', { x: 0.8, y: 0.5, w: 12, h: 0.7, fontSize: 34, bold: true, color: C.ink, fontFace: 'Arial' });
    const cards = [
      { t: 'Does it work if my laptop is off?', d: 'Yes. Auth and data live in Firebase cloud. Anyone with the APK (or Expo Go + project) can use StudentHub on their phone with internet.' },
      { t: 'How we demo', d: 'Android emulator / device → login → walk Home → Schedule → Tasks → Groups → Notices → Profile.' },
      { t: 'What classmates need', d: 'Install the APK we share, create an account (or use a demo login), and they are on the same cloud backend.' },
    ];
    cards.forEach((c, i) => {
      const y = 1.5 + i * 1.7;
      s.addShape(pptx.shapes.ROUNDED_RECTANGLE, {
        x: 0.8, y, w: 11.7, h: 1.5, fill: { color: i === 0 ? C.mint : C.white }, rectRadius: 0.22,
      });
      s.addText(c.t, { x: 1.15, y: y + 0.25, w: 11, h: 0.4, fontSize: 18, bold: true, color: C.ink, fontFace: 'Arial' });
      s.addText(c.d, { x: 1.15, y: y + 0.75, w: 11, h: 0.55, fontSize: 14, color: C.inkSoft, fontFace: 'Arial' });
    });
  }

  // Thank you
  {
    const s = pptx.addSlide();
    s.addShape(pptx.shapes.RECTANGLE, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: C.nav } });
    s.addText('Thank you', {
      x: 0.8, y: 2.2, w: 11.5, h: 1, fontSize: 48, bold: true, color: C.white, fontFace: 'Arial', align: 'center',
    });
    s.addText('StudentHub  ·  MAD Course Project  ·  Questions welcome', {
      x: 0.8, y: 3.5, w: 11.5, h: 0.6, fontSize: 18, color: C.lilac, fontFace: 'Arial', align: 'center',
    });
    s.addText('Expo · React Native · Firebase Auth · Firestore · Storage', {
      x: 0.8, y: 5.2, w: 11.5, h: 0.4, fontSize: 14, color: 'C8C6D6', fontFace: 'Arial', align: 'center',
    });
  }

  await pptx.writeFile({ fileName: OUT });
  const notes = `# StudentHub presentation — speaker notes

File: docs/StudentHub_MAD_Presentation.pptx

## Flow (keep under ~8–10 minutes)
1. Title — introduce StudentHub as MAD project
2. Agenda — roadmap
3. Problem — scattered student tools
4. Solution — one portal
5. Tech stack — Expo + Firebase (quality reasons)
6. Why it fits MAD — mobile outcomes + cloud demo
7. How it works — Auth → Firestore → UI; groups approve flow
8–13. Screens — Home, Schedule, Tasks, Groups, Notices, Profile
14. Demo/APK — works with laptop off (Firebase cloud)
15. Thank you / Q&A

## Talking tips
- Do NOT say “we chose Firebase because we were in a rush”
- Say: managed auth+db+storage, secure rules, multi-device sync
- Show Group ID + admin accept as the “clever” collaboration bit
- Mention AM/PM schedule + friendly error toasts as polish
`;
  fs.writeFileSync(path.join(ROOT, 'docs', 'PRESENTATION_NOTES.md'), notes);
  console.log('Wrote', OUT);
  console.log('Slides:', pptx._slides ? pptx._slides.length : 'see file');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

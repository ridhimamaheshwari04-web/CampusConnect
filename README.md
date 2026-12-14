# CampusConnect — React Capstone SPA

A production-ready React + Vite Single Page Application (SPA) built for campus collaboration, study analytics, peer matching, and validated student registrations.

## Setup, Testing & Deployment

```bash
npm install
cp .env.example .env
npm run dev
```

### Run Jest & React Testing Library Suite
```bash
npm test
npm run test:coverage
```

### Production Build & Preview
```bash
npm run build
npm run preview
```

### Deployment (Vercel / Netlify)
- **Vercel:** Configured via `vercel.json` with SPA fallback rewrites to `/index.html`.
- **Netlify:** Configured via `netlify.toml` with `publish = "dist"` and `200` SPA redirect.
- **Environment Variables:** Configure `VITE_*` variables from `.env.example` in your hosting dashboard (`src/config/env.js`).

---

## Team Contribution Matrix (Mapped to Rubrics)

Every team member owns dedicated pages, state slices, REST API integrations, routing, validation, optimizations, and Jest/RTL tests:

| Rubric Area | Person 1 (`Login`, `Notes`, `Discussion`, `AnonProblems`) | Person 2 (`Dashboard`, `NoticeBoard`, `SkillSwap`, `RegistrationForm`) | Person 3 (`Flashcards`, `Pomodoro`, `Tasks`, `StudyMatch`) |
| --- | --- | --- | --- |
| **Semantic HTML5, Responsive CSS3 & ES6+** | `<main>`, `<aside>`, `<header>`, `<article>`, `async/await`, `Promise`, destructuring | `<section>`, `<header>`, `<article>`, `<blockquote>`, `async/await`, spread/rest | `<section>`, `<header>`, `<article>`, `<blockquote>`, `async/await`, ES modules |
| **React Hooks (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`)** | All 5 hooks across `Login`, `Notes`, `Discussion`, `AnonProblems` | All 5 hooks across `Dashboard`, `NoticeBoard`, `SkillSwap`, `RegistrationForm` | All 5 hooks across `Flashcards`, `Pomodoro`, `Tasks`, `StudyMatch` |
| **Nested & Dynamic Routing** | `/notes/:subject`, `/discuss/:postId` | `/register/:category` (`academic` / `sports`) | `/flashcards/:deck`, `/tasks/:status` |
| **State Management & Controlled Validation** | Redux (`authSlice`, `notesSlice`, `discussionsSlice`, `problemsSlice`) + Context + inline field validation | Redux (`noticesSlice`, `skillsSlice`, `tasksSlice`, `pomodoroSlice`) + multi-step form validation | Redux (`flashcardsSlice`, `pomodoroSlice`, `tasksSlice`, `skillsSlice`) + inline validation |
| **REST API (`axios` & `fetch` + Loading/Success/Empty/Error)** | — | `campusApi.js`: Dashboard Quotes (`axios`) | `practiceApi.js`: Flashcards Open Trivia DB (`axios`), Tasks Study Todos (`fetch`) |
| **Performance Optimization** | `React.lazy` + `Suspense`, `React.memo` (`NoteCard`, `PostCard`, `ProblemCard`) | `React.lazy` + `Suspense`, `React.memo` (`StatCard`, `NoticeCard`, `SkillPoolRow`, `RegistrationCard`) | `React.lazy` + `Suspense`, `React.memo` (`FlashcardItem`, `TaskRow`, `PeerCard`) |
| **Jest & React Testing Library** | `Login.test.jsx`, `Notes.test.jsx`, `Discussion.test.jsx` | `Dashboard.test.jsx` (tested dashboard component set), `NoticeBoard.test.jsx`, `RegistrationForm.test.jsx` | `Flashcards.test.jsx`, `Pomodoro.test.jsx`, `Tasks.test.jsx` |

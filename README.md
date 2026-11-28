# ExamPrepAI 🎓🤖

An intelligent, AI-powered MERN stack study planner and exam preparation platform designed for college students and presentations.

---

## 🌟 Key Features

1. **Intelligent Study Planner**
   - Configure exam date, subjects, topics, difficulty ratings (1–5), previous test scores (0–100%), and daily available hours.
   - Built-in heuristic scheduling algorithm that calculates priority weights: `weight = difficulty × (100 - previousScore) / 100`, prioritizing the student's weakest and most challenging topics first.

2. **Interactive Study Room & Session Lifecycle**
   - **Start, Pause & Resume Sessions**: Real-time elapsed timer synced with MongoDB (`timeSpentSeconds`, `lastStartedAt`).
   - **StudyRoomModal**: Built-in revision notes, practice questions, personal student notes, and confirmation-gated session completion.
   - **Auto-Rescheduling Missed & Overdue Topics**: Automatically detects overdue sessions on load or via manual trigger and redistributes them across future available days without exceeding daily study hour limits.

3. **Real-time Modern Dashboard & Analytics**
   - Countdown timer displaying exact days remaining until exam.
   - SVG Donut chart for syllabus completion and 7-day planned vs. actual hours bar chart.
   - Today's tasks, upcoming sessions, recent quiz performance, and weak-topic identification powered by real MongoDB data.

4. **Dynamic AI & Question-Bank Quizzes**
   - Generate topic-specific MCQs via Gemini API (`GEMINI_API_KEY`, optional) with automatic fallback to a curated CS question bank (**Java**, **DSA**, **DBMS**, **Operating Systems**, and plan topics).
   - Server-side evaluation with `quizToken` and detailed conceptual explanations.

5. **Learning & Performance Analytics**
   - Aggregated metrics across all study plans: total scheduled, completed, in-progress, and rescheduled sessions.
   - Quiz score tracking with performance history and readiness ratings.

6. **Automatic Demo Mode Fallback**
   - If local MongoDB is offline or unavailable, ExamPrepAI automatically switches to **Demo Mode** with simulated in-memory state.
   - Displays a clear yellow banner at the top of the interface: *"Demo Mode — MongoDB is unavailable. Data will not be persisted."*
   - Never falsely claims data was saved when MongoDB is offline.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, React Router v6, Axios, Modern Plain CSS (Zero Tailwind / Zero external CSS framework dependencies).
- **Backend**: Node.js, Express.js, CORS, Dotenv.
- **Database**: MongoDB & Mongoose ORM.
- **API Communication**: REST APIs with JSON payloads.

---

## 📁 Project Structure

```
C:\ExamPrepAI\
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection & Demo mode detector
│   ├── controllers/
│   │   ├── studyPlanController.js# AI scheduling algorithm & plans CRUD
│   │   ├── sessionController.js  # Session states & auto-rescheduling engine
│   │   └── quizController.js     # Quiz evaluation & history
│   ├── data/
│   │   └── sampleQuestions.js    # 40 college-level MCQs (Java, DSA, DBMS, OS)
│   ├── models/
│   │   ├── StudyPlan.js          # Plan schema
│   │   ├── Session.js            # Day-wise session schema
│   │   └── QuizResult.js         # Evaluated quiz results schema
│   ├── routes/
│   │   ├── studyPlanRoutes.js    # /api/study-plans routes
│   │   ├── sessionRoutes.js      # /api/sessions routes
│   │   └── quizRoutes.js         # /api/quizzes routes
│   ├── .env                      # Environment configuration
│   ├── .env.example              # Template environment variables
│   ├── package.json              # Backend dependencies
│   └── server.js                 # Express server entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DemoBanner.jsx / .css  # Sticky demo warning banner
│   │   │   └── Sidebar.jsx / .css     # Responsive navigation sidebar
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx / .css   # Exam countdown, stats, today's tasks
│   │   │   ├── StudyPlanner.jsx / .css# Form for generating AI study plan
│   │   │   ├── StudyPlan.jsx / .css   # Day-by-day interactive calendar
│   │   │   ├── Quiz.jsx / .css        # Topic-wise practice quizzes
│   │   │   └── Progress.jsx / .css    # Comprehensive analytics
│   │   ├── services/
│   │   │   └── api.js                 # Axios API client
│   │   ├── App.jsx / .css             # Core routing layout
│   │   ├── index.css                  # CSS custom tokens & resets
│   │   └── main.jsx                   # React root mount
│   ├── index.html
│   ├── package.json
│   └── vite.config.js                 # Vite dev proxy configuration
│
└── README.md
```

---

## 🚀 Windows Setup and Startup Commands

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally at `mongodb://127.0.0.1:27017` *(Optional: if MongoDB is not running, the application smoothly runs in Demo Mode)*.

---

### Step 1: Open Terminal (PowerShell or Command Prompt)

Navigate to the project root:
```powershell
cd C:\ExamPrepAI
```

---

### Step 2: Backend Setup & Startup

1. Open a new terminal window and navigate to the backend:
```powershell
cd C:\ExamPrepAI\backend
```

2. Install dependencies (if not already installed):
```powershell
npm install
```

3. Create `.env` from the template (required — without it the app falls back to Demo Mode):
```powershell
copy .env.example .env
```
Default contents:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/examprepai
GEMINI_API_KEY=   # Optional: enables AI-generated topic quizzes (falls back to question bank if unset)
GROQ_API_KEY=     # Optional: backup AI provider, tried when Gemini fails
```
Make sure the **MongoDB** Windows service is running (`Get-Service MongoDB`). When connected, the backend logs `LIVE MODE (MongoDB connected)` and no yellow Demo banner appears.

4. Start the backend server:
```powershell
npm start
```
*The backend server will run on [http://localhost:5000](http://localhost:5000).*

---

### Step 3: Frontend Setup & Startup

1. Open a second terminal window and navigate to the frontend:
```powershell
cd C:\ExamPrepAI\frontend
```

2. Install dependencies (if not already installed):
```powershell
npm install
```

3. Start the Vite development server:
```powershell
npm run dev
```
*The React frontend will be accessible at [http://localhost:3000](http://localhost:3000).*

---

## 🧪 Running Tests

```powershell
cd C:UsersRAHULExamPrepAiackend
npm test
```
Tests use Jest + Supertest and run against the in-memory Demo Mode store, so MongoDB is not required.

---

## 📡 REST API Reference

**Authentication:** when MongoDB is connected, every endpoint except `/api/status` and `/api/auth/register|login` needs an `Authorization: Bearer <token>` header, and each student only sees their own plans, sessions and quiz results. In Demo Mode no login is needed.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Creates an account `{ name, email, password }` and returns a token |
| `POST` | `/api/auth/login` | Logs in `{ email, password }` and returns a token |
| `GET` | `/api/auth/me` | Returns the logged-in user |
| `GET` | `/api/status` | Checks server health & MongoDB/Demo mode status |
| `GET` | `/api/dashboard` | Returns exam countdown, syllabus %, charts data, and today's tasks |
| `GET` | `/api/analytics` | Returns cross-plan session stats, 7-day hours, quiz accuracy & weak topics |
| `GET` | `/api/syllabi` | Returns preset syllabus templates |
| `POST` | `/api/study-plans` | Generates a prioritized study plan with day-wise sessions & study material |
| `GET` | `/api/study-plans` | Lists all created study plans with sessions |
| `GET` | `/api/study-plans/:id` | Returns a specific study plan and auto-reschedules overdue sessions |
| `POST` | `/api/study-plans/:id/reschedule` | Manually triggers overdue session rescheduling |
| `PATCH` | `/api/sessions/:id/start` | Starts session and sets `lastStartedAt` |
| `PATCH` | `/api/sessions/:id/pause` | Pauses session and accumulates `timeSpentSeconds` |
| `PATCH` | `/api/sessions/:id/resume` | Resumes paused session |
| `PATCH` | `/api/sessions/:id/complete`| Completes session after user confirmation and logs `timeSpentSeconds` |
| `PATCH` | `/api/sessions/:id/miss` | Marks session as `missed` and auto-reschedules topic |
| `GET` | `/api/quizzes/topics` | Lists dynamic plan topics and core subjects |
| `POST` | `/api/quizzes/generate` | Generates topic-specific quiz (Gemini AI or question-bank fallback) |
| `GET` | `/api/quizzes/questions?subject=...` | Fetches randomized questions for a given subject |
| `POST` | `/api/quizzes/submit` | Evaluates submitted answers (supports `quizToken`) and returns explanations |
| `GET` | `/api/quizzes/results` | Returns history of quiz attempts |

---

## 🧪 Testing User Flows

1. **Creating a Plan**:
   - Go to **Study Planner** (`/planner`).
   - Click **"⚡ Load Demo Preset"** to populate realistic computer science exam data in 1 click, or fill out custom subjects.
   - Click **"🚀 Generate AI Study Plan"**.
   - You will be automatically redirected to the **Day-by-Day Study Schedule** (`/plan/:id`).

2. **Session Actions & Rescheduling**:
   - Click **"▶ Start"** on any pending session.
   - Click **"✓ Complete"** to record progress.
   - Click **"Missed"** on any session — confirm the prompt, and the AI will auto-reschedule it to the next available slot within your daily hour limits.

3. **Take a Quiz**:
   - Navigate to **Quiz** (`/quiz`).
   - Select **Java**, **DSA**, **DBMS**, or **Operating Systems**.
   - Answer the multiple-choice questions and click **"✓ Submit Quiz"**.
   - Review your score and read detailed conceptual explanations for each answer.

4. **Review Progress**:
   - Navigate to **Progress** (`/progress`) to inspect overall completion rates, session distribution, and quiz attempt history.

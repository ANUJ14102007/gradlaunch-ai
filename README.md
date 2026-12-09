
# 🎓 GradLaunch AI

## From Classroom to Career

GradLaunch AI is an AI-powered career intelligence platform designed to help students and fresh graduates navigate their career journey through personalized guidance, skill development, learning roadmaps, resume analysis, and interview preparation.

Powered by the UnoRouter API.

---

## 🚀 Key Features

### 1. AI Career Advisor

- Personalized career recommendations
- Career opportunities based on skills and education
- Professional development guidance

### 2. Skill Gap Analyzer

- Current skills assessment
- Missing skills identification
- Skill priority classification
- Recommended learning resources

### 3. Roadmap Generator

- Personalized learning roadmaps
- Phase-by-phase learning plans
- Weekly learning schedules
- Practical project recommendations

### 4. AI Resume Analyzer

- Resume evaluation
- Estimated ATS compatibility score
- Keyword analysis
- Resume improvement suggestions

### 5. Mock Interview

- Role-specific interview questions
- AI-powered practice feedback
- Interview preparation

### 6. AI Chat Assistant

- Interactive career guidance
- Conversational AI assistance
- Career and technical learning support

### 7. Student Dashboard

- Centralized student workspace
- Easy feature navigation
- Modern dark-themed interface

### 8. Settings

- Personalized preferences
- Local browser storage
- Privacy and security information

---

## 🛠️ Technology Stack

| Technology | Purpose |
| ------------ | --------- |
| React | Frontend Development |
| TypeScript | Type-Safe Programming |
| Vite | Build Tool |
| Tailwind CSS | User Interface Styling |
| Lucide React | Icons |
| React Markdown | AI Response Formatting |
| Remark GFM | Markdown Table Rendering |
| Node.js | Backend Runtime |
| Express.js | REST API Development |
| UnoRouter API | AI Integration |
| Git | Version Control |
| Postman | API Testing |

---

## 🏗️ System Architecture

Student
→ React Frontend
→ Express Backend
→ UnoRouter API
→ AI Model
→ Formatted AI Response
→ Student Dashboard

---

## 📂 Project Structure

```text
gradlaunch-ai/
├── backend/
│   ├── routes/
│   │   └── ai.js
│   ├── services/
│   │   └── unorouter.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CareerAdvisor.tsx
│   │   │   ├── SkillGapAnalyzer.tsx
│   │   │   ├── RoadmapGenerator.tsx
│   │   │   ├── ResumeAnalyzer.tsx
│   │   │   ├── MockInterview.tsx
│   │   │   ├── AIChatAssistant.tsx
│   │   │   └── SettingsPage.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   └── App.tsx
│   └── package.json
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- UnoRouter API credentials

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using the `.env.example` file as a reference.

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
UNOROUTER_API_URL=https://api.unorouter.com/v1/chat/completions
UNOROUTER_MODEL=gpt-oss-20b:free
UNOROUTER_API_KEY=YOUR_API_KEY
```

Start the backend:

```bash
node server.js
```

Backend URL:

<http://localhost:5000>

### Frontend Setup

Open a separate terminal from the project root.

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

<http://localhost:5173>

---

## 📦 Production Build

```bash
cd frontend
npm run build
npm run preview
```

---

## 🤖 UnoRouter AI Integration

GradLaunch AI integrates the UnoRouter API through a Node.js and Express backend to generate personalized career recommendations, skill assessments, learning roadmaps, resume feedback, mock interviews, and conversational AI responses.

API credentials are maintained on the backend using environment variables.

---

## 🔐 Privacy and Security

- API credentials are stored in backend environment variables.
- Sensitive environment files are excluded through Git ignore rules.
- AI requests are processed by external AI providers.
- Users should remove sensitive personal information before submitting resumes.
- ATS compatibility scores are AI-generated estimates, not verified employer scores.
- AI-generated recommendations may contain inaccuracies.

---

## 🌍 Project Vision

GradLaunch AI aims to bridge the gap between academic education and professional careers by making personalized AI-powered career guidance accessible to students.

---

## 🔮 Future Enhancements

- User authentication
- Cloud database integration
- PDF resume uploads
- Voice-based mock interviews
- Progress tracking
- Internship recommendations
- Downloadable career reports
- Mobile application

---

## 👨‍💻 Developer

### Anuj Goyal

B.Tech Computer Science and Engineering Student

Passionate about Artificial Intelligence, Cloud Computing,
Software Development, and emerging technologies.

---

## ❤️ Acknowledgements

- UnoRouter
- React
- Node.js
- Open-source developer community

---

**GradLaunch AI — Empowering Students. Building Careers.**

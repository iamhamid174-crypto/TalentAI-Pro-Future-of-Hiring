# TalentAI Pro v2.0 🚀

AI-Powered Hiring Platform with Anti-Cheat Proctoring & Admin Dashboard.

---

## ⚡ Run Locally (Windows PowerShell)

```powershell
cd backend
npm install
node server.js
```

Open browser: http://localhost:3001
Admin Panel:  http://localhost:3001/admin.html

Admin Login: admin / admin123

---

## 🐳 Docker

```bash
docker-compose up -d
```

---

## ☁️ Deploy to Railway (Free)

1. Push to GitHub
2. railway.app → New Project → Deploy from GitHub
3. Set env var: JWT_SECRET = any-long-string
4. Deploy ✅

---

## ☁️ Deploy to Render (Free)

1. Push to GitHub
2. render.com → New Web Service
3. Build Command: `cd backend && npm install`
4. Start Command: `node backend/server.js`
5. Deploy ✅

---

## ✨ Features

### Candidate Side
- Neon Cursor & Animated Background
- AI Typing Effect Hero
- Sound Effects on interactions
- Glass Navbar with scroll effect
- 3D Hover Job Cards
- AI Chatbot Assistant
- Resume Score Meter
- Fullscreen Secure Test Mode
- Webcam Face Detection (simulated)
- Anti-Cheat: Tab switch, blur, fullscreen exit, keyboard shortcuts
- Real-time violation tracking
- Instant AI-scored results

### Admin Panel
- Secure JWT login
- Dashboard with live stats
- AI Candidate Ranking
- Manage Jobs (Add/Delete)
- Candidates: View, Ban, Delete, Update Status
- View AI Scores & Violations
- Hiring Pipeline visualization
- Candidate Heatmap (by hour)
- Revenue Analytics with charts
- Activity Logs (all events)
- Auto-refresh every 30 seconds

---

## 📡 API

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/jobs | No | List jobs |
| POST | /api/jobs | Admin | Add job |
| DELETE | /api/jobs/:id | Admin | Delete job |
| POST | /api/applications | No | Apply |
| GET | /api/applications | Admin | All candidates |
| PATCH | /api/applications/:id/status | Admin | Update status |
| POST | /api/applications/:id/ban | Admin | Ban candidate |
| DELETE | /api/applications/:id | Admin | Delete candidate |
| POST | /api/tests/start | No | Start test |
| POST | /api/tests/submit | No | Submit answers |
| POST | /api/tests/violation | No | Log violation |
| POST | /api/auth/login | No | Admin login |
| GET | /api/admin/stats | Admin | Full analytics |
| GET | /api/admin/logs | Admin | Activity logs |
| GET | /api/admin/pipeline | Admin | Pipeline data |
| POST | /api/chat | No | AI chatbot |
| GET | /api/stats | No | Public stats |
| GET | /health | No | Health check |

---

## 📁 Structure

```
talentai2/
├── backend/
│   ├── server.js
│   ├── data/store.js
│   ├── middleware/auth.js
│   └── routes/api.js
├── frontend/
│   ├── index.html      ← Main site
│   └── admin.html      ← Admin panel
├── Dockerfile
├── docker-compose.yml
└── README.md
```

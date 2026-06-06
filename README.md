# 🌉 EduBridge — Server

> Express.js backend for EduBridge — handles sync, auth middleware, and Supabase integration.

## 🛠 Tech Stack
| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase JWT middleware |
| Sync | Custom delta-sync engine |

## 📁 Project Structure
```
src/
├── config/
│   └── supabase.js          # Supabase service role client
├── middleware/
│   └── auth.js              # JWT verification via Supabase
├── controllers/
│   └── sync.controller.js   # Offline sync endpoint
├── routes/
│   └── sync.routes.js       # /api/v1/sync routes
└── app.js                   # Express app entry point
```

See [edubridge-client](https://github.com/Jai-Shankar1033/edubridge-client) for the full Frontend part
## ⚙️ Setup

### 1. Clone & Install
```bash
git clone https://github.com/Jai-Shankar1033/edubridge-server.git
cd edubridge-server
npm install
```

### 2. Environment Variables
```bash
cp .env.example .env
```
Fill in your Supabase credentials.

### 3. Database Setup
Go to your Supabase project → SQL Editor → run these in order:
1. `sql/schema.sql` — creates all tables
2. `sql/seed_data.sql` — adds 3 courses + 10 lessons

### 4. Run
```bash
# Development
npm run dev

# Production
npm start
```
Server runs at `http://localhost:5000`

## 🔌 API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/sync` | Sync offline progress to Supabase |
| GET | `/api/v1/sync/status` | Check sync status |

## 👤 Author
**Jai Shankar** —  Project, 2026

## 📄 License
MIT

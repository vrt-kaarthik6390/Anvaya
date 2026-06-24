<div align="center">

<br/>

```
 █████╗ ███╗   ██╗██╗   ██╗ █████╗ ██╗   ██╗ █████╗ 
██╔══██╗████╗  ██║██║   ██║██╔══██╗╚██╗ ██╔╝██╔══██╗
███████║██╔██╗ ██║██║   ██║███████║ ╚████╔╝ ███████║
██╔══██║██║╚██╗██║╚██╗ ██╔╝██╔══██║  ╚██╔╝  ██╔══██║
██║  ██║██║ ╚████║ ╚████╔╝ ██║  ██║   ██║   ██║  ██║
╚═╝  ╚═╝╚═╝  ╚═══╝  ╚═══╝  ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝
```

**Anvaya — Where Learners Evolve**

*A full-stack, AI-moderated learning community platform*

<br/>

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Latest-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-Upstash-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.x-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

</div>

---

## 🌟 What is Anvaya?

**Anvaya** is a modern, real-time learning community chat platform with a built-in **5-layer AI moderation engine**. It allows learners to join topic-focused rooms, communicate in real-time, and get AI-powered assistance — all while maintaining a safe, spam-free, and focused learning environment enforced by intelligent automated moderation.

Whether you're a **learner** looking to connect with peers, a **mentor** looking to guide others, or an **admin** who wants to manage content policies — Anvaya has you covered.

---

## 🏗️ Architecture Overview

```
┌─────────────────────┐      ┌─────────────────────┐
│   LEARNER APP       │      │   ADMIN PANEL        │
│   React + Vite      │      │   React + Vite       │
│   :5173             │      │   :5174              │
└────────┬────────────┘      └──────────┬───────────┘
         │                              │
         │      Socket.IO / REST        │
         └──────────────┬───────────────┘
                        ▼
         ┌──────────────────────────────┐
         │        CHAT SERVER           │
         │    Node.js + Express         │
         │    Socket.IO + JWT Auth      │
         │    :5000                     │
         └──────────────┬───────────────┘
                        │
             POST /validate (every message)
                        │
                        ▼
         ┌──────────────────────────────┐
         │        AI SERVICE            │
         │    Python + FastAPI          │
         │    5-Layer Moderation        │
         │    RAG Chatbot               │
         │    :8000                     │
         └──────────────────────────────┘
                        │
              ┌─────────┴─────────┐
              ▼                   ▼
      ┌───────────────┐  ┌──────────────┐
      │  MongoDB      │  │   Redis      │
      │  Atlas        │  │   Upstash    │
      │  (Persistent) │  │   (Cache)    │
      └───────────────┘  └──────────────┘
```

---

## ✨ Key Features

### 🤖 5-Layer AI Moderation Engine

Every single message passes through a 5-stage pipeline before it reaches the room. If **any** layer flags the message, it is blocked and the sender receives constructive feedback — never a harsh ban.

| Layer | Name | What It Catches |
|-------|------|-----------------|
| **1** | 🔒 PII & Regex | Phone numbers, emails, URLs, Aadhaar, PAN, passwords |
| **2** | 🚫 Keyword / Boundary | Custom admin-defined keywords + regex patterns |
| **3** | ☣️ Toxicity | Toxic, offensive, or hateful language (ML-scored) |
| **4** | 🎯 Topic Detector | Off-topic messages that don't match the room's subject |
| **5** | 🧠 LLM Reasoning | Context-aware reasoning via Groq LLM (final safety net) |

### 🛡️ Smart Violation & Mute System

- **Every violation** is logged with the reason and the layer that triggered it.
- **Escalating mutes** kick in automatically:
  - 3 violations → **30-minute mute**
  - 5 violations → **2-hour mute**
- Violation history is maintained (last 20 entries per user).

### 💬 Real-Time Chat with Socket.IO

- Join topic-focused learning rooms instantly.
- Messages are **validated before broadcast** — the room never sees blocked content.
- JWT-secured WebSocket connections — no anonymous users.

### 🧭 RAG Chatbot (Phase 3)

- **Room mode**: Answers questions using the room's embedded knowledge base (ChromaDB vector store).
- **Personal mode**: A personal learning guide that knows all active rooms and helps learners navigate the platform.
- Powered by **Groq LLM** with **ChromaDB** for semantic retrieval.

### 🎛️ Admin Panel

- **Boundary Management** — Create, update, and delete content policy rules (keywords + regex).
- **User Management** — View users, violation counts, and mute status.
- **Mentor Approval** — Approve or reject mentor applications.
- **Room Management** — Create, activate, and manage learning rooms.
- Changes to boundaries **immediately invalidate the Redis cache** so the AI service picks them up on the very next message.

### 🎓 Learner App

- Register / Login with JWT-secured sessions.
- Browse and join active learning rooms.
- Real-time chat with instant AI feedback on blocked messages.
- Apply for mentor status from within the app.

### 🔐 Authentication & Roles

| Role | Capabilities |
|------|--------------|
| `learner` | Join rooms, chat, apply for mentor status |
| `mentor` | All learner capabilities + moderation tools (upcoming) |
| `admin` | Full access — manage users, rooms, boundaries, system health |

---

## 🗂️ Project Structure

```
anvaya/
├── admin-panel/          # React + Vite — Admin dashboard
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── pages/        # Admin page views
│       ├── context/      # Global state / auth context
│       └── utils/        # API helpers
│
├── learner-app/          # React + Vite — Learner-facing UI
│   └── src/
│       ├── components/   # Chat, Room, Nav components
│       ├── pages/        # Login, Register, Room, Dashboard
│       ├── context/      # Auth + Socket context
│       └── utils/        # API + socket helpers
│
├── chat-server/          # Node.js + Express + Socket.IO
│   ├── models/           # Mongoose schemas
│   │   ├── User.js       # User model (roles, violations, mutes)
│   │   ├── Room.js       # Chat room model
│   │   ├── Message.js    # Persisted messages
│   │   ├── Boundary.js   # Content policy rules
│   │   ├── RoomRequest.js  # Join / mentor requests
│   │   └── ViolationLog.js # Blocked message audit log
│   ├── routes/
│   │   ├── auth.js       # Register + Login
│   │   ├── rooms.js      # Room CRUD
│   │   ├── requests.js   # Room join / mentor requests
│   │   ├── boundaries.js # Boundary CRUD
│   │   └── admin.js      # Admin dashboard endpoints
│   ├── middleware/        # Auth middleware (JWT verify)
│   └── server.js         # Main entry point + Socket.IO logic
│
└── ai-service/           # Python + FastAPI — AI Moderation
    ├── main.py            # FastAPI app + route definitions
    ├── moderation_engine.py  # 5-layer pipeline orchestrator
    ├── pii_checker.py     # Layer 1 — PII & Regex
    ├── keyword_checker.py # Layer 2 — Keyword / Boundary (Redis-cached)
    ├── toxicity.py        # Layer 3 — Toxicity scoring
    ├── topic_detector.py  # Layer 4 — Topic similarity
    ├── llm_layer.py       # Layer 5 — Groq LLM reasoning
    ├── chatbot.py         # RAG room bot + personal assistant
    ├── embedder.py        # ChromaDB knowledge embedding
    ├── mongo_client.py    # Shared MongoDB client
    ├── feedback.py        # User-friendly feedback message templates
    ├── models.py          # Pydantic schema models
    ├── requirements.txt   # Python dependencies
    └── .env               # Environment variables
```

---

## 🚀 Running Locally

You'll need to run **4 services** simultaneously. Use separate terminal windows for each.

### Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| **Node.js** | v20+ | [nodejs.org](https://nodejs.org/) |
| **Python** | 3.11 or 3.12 | [python.org](https://python.org/) |
| **npm** | v9+ | Included with Node.js |
| **MongoDB** | Atlas (cloud) | [mongodb.com](https://www.mongodb.com/cloud/atlas) |
| **Redis** | Upstash (cloud) | [upstash.com](https://upstash.com/) |
| **Groq API Key** | Free tier | [console.groq.com](https://console.groq.com/) |

---

### Step 1 — Clone the repo

```powershell
git clone <your-repo-url>
cd "wele main"
```

---

### Step 2 — Set up Environment Variables

#### `chat-server/.env`

```env
MONGODB_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<a long random string>
AI_SERVICE_URL=http://localhost:8000
LEARNER_APP_URL=http://localhost:5173
ADMIN_PANEL_URL=http://localhost:5174
PORT=5000
```

#### `ai-service/.env`

```env
GROQ_API_KEY=<your Groq API key>
MONGODB_URI=<same MongoDB Atlas connection string>
REDIS_URL=<your Upstash Redis connection string>
SIMILARITY_THRESHOLD=0.65
```

---

### Step 3 — Start the AI Service (Terminal 1)

```powershell
cd "ai-service"

# Create a virtual environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Download spaCy English model (first time only)
python -m spacy download en_core_web_sm

# Start the FastAPI server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

✅ AI Service runs at: `http://localhost:8000`

---

### Step 4 — Start the Chat Server (Terminal 2)

```powershell
cd "chat-server"
npm install
npm start
```

✅ Chat Server runs at: `http://localhost:5000`

---

### Step 5 — Start the Learner App (Terminal 3)

```powershell
cd "learner-app"
npm install
npm run dev
```

✅ Learner App runs at: `http://localhost:5173`

---

### Step 6 — Start the Admin Panel (Terminal 4)

```powershell
cd "admin-panel"
npm install
npm run dev
```

✅ Admin Panel runs at: `http://localhost:5174`

---

### Step 7 — Verify Everything is Running

```powershell
# AI Service health check
Invoke-RestMethod http://localhost:8000/health
# Expected: { "status": "ok", "service": "anvaya-ai" }

# Chat Server health check
Invoke-RestMethod http://localhost:5000/health
# Expected: { "status": "ok", "time": "..." }
```

---

## 🌐 API Reference

### 🔐 Auth API (`/api/auth`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user (learner / mentor applicant) |
| `POST` | `/api/auth/login` | Login and receive a JWT token |

### 🏠 Rooms API (`/api/rooms`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/rooms` | List all active rooms |
| `POST` | `/api/rooms` | Create a new room (admin) |
| `GET` | `/api/rooms/:id` | Get a specific room + message history |
| `PUT` | `/api/rooms/:id` | Update room details (admin) |
| `DELETE` | `/api/rooms/:id` | Delete a room (admin) |

### 🚧 Boundaries API (`/api/boundaries`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/boundaries` | List all boundary rules |
| `POST` | `/api/boundaries` | Create a new rule |
| `PUT` | `/api/boundaries/:id` | Update a rule |
| `DELETE` | `/api/boundaries/:id` | Delete a rule |

### 👑 Admin API (`/api/admin`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/users` | List all users with stats |
| `PUT` | `/api/admin/users/:id/mute` | Manually mute a user |
| `PUT` | `/api/admin/users/:id/role` | Change user role |
| `GET` | `/api/admin/violations` | View violation logs |
| `GET` | `/api/admin/mentor-requests` | View pending mentor applications |
| `PUT` | `/api/admin/mentor-requests/:id` | Approve or reject a mentor |

### 🤖 AI Service API (`:8000`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/validate` | Run 5-layer moderation on a message |
| `POST` | `/chatbot` | Query room bot or personal assistant |
| `POST` | `/embed-knowledge` | Embed room knowledge into ChromaDB |
| `GET` | `/invalidate-cache` | Clear Redis boundary cache |
| `GET` | `/health` | Service health check |

---

## ⚡ Socket.IO Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `join_room` | `{ room_id }` | Join a chat room |
| `send_message` | `{ content, room_id, token }` | Send a message (AI-validated) |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `user_joined` | `{ room_id, message }` | Confirmation of room join |
| `new_message` | `{ _id, content, username, user_id, topic_tag, created_at }` | Broadcast of an allowed message |
| `message_blocked` | `{ feedback, suggestion, reason, layer_triggered }` | Private — blocked message feedback |
| `message_success` | `{ message }` | Confirmation of successful post |
| `muted_warning` | `{ until, message }` | Sent when a muted user tries to chat |
| `error` | `{ message }` | Generic error event |

---

## 🔒 Security Features

- **JWT Authentication** — All API routes and WebSocket connections are secured.
- **bcrypt Password Hashing** — Passwords are hashed with a salt round of 10.
- **PII Detection** — Automatic blocking of Indian phone numbers, emails, URLs, Aadhaar, and PAN numbers.
- **Escalating Mutes** — Progressive discipline (mute instead of immediate ban).
- **Audit Log** — Every blocked message is logged with the reason and triggering layer.
- **CORS Whitelist** — Only approved origins can connect to the chat server.
- **Fail Open AI** — If the AI service is unreachable, messages are allowed through (no single point of failure).
- **Redis Cache Invalidation** — Boundary changes propagate to the AI service within milliseconds.

---

## 🛠️ Tech Stack Summary

| Category | Technology |
|----------|-----------|
| **Frontend** | React 18, Vite 5, Socket.IO client |
| **Backend** | Node.js 20, Express, Socket.IO 4 |
| **AI Service** | Python 3.11+, FastAPI, Uvicorn |
| **NLP / AI** | spaCy, sentence-transformers, Detoxify, Groq LLM |
| **Vector DB** | ChromaDB |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Cache** | Redis (Upstash, serverless) |
| **Authentication** | JWT (jsonwebtoken), bcryptjs |
| **Dev Tooling** | ESLint, python-dotenv, nodemon |

---

## 🗺️ Project Roadmap

| Phase | Status | Description |
|-------|--------|-------------|
| **Phase 1** | ✅ Done | Basic Socket.IO join/send, auth routes, MongoDB models, admin seed |
| **Phase 2** | ✅ Done | Boundary rules, Redis caching, cache invalidation endpoint |
| **Phase 3** | ✅ Done | Knowledge embedding, ChromaDB, RAG chatbot, personal assistant |
| **Phase 4** | ✅ Done | Full AI moderation pipeline wired into WebSocket message flow |
| **Phase 5** | 🔄 In Progress | UI polish, admin panel features, learner app UX |
| **Phase 6** | 🔄 In Progress | Production deployment, monitoring, analytics dashboard |

---

## 🐛 Troubleshooting

### `pip install` fails with Cython / BLIS build errors

This usually means `pip` is trying to compile native packages from source. Use `>=` version constraints (already set up in `requirements.txt`) and ensure you have **Python 3.11 or 3.12** installed. Python 3.13 may have compatibility issues with some older wheels.

```powershell
# Check your Python version
python --version
```

### `uvicorn` is not recognized

The virtual environment may not be activated. Run:

```powershell
.\.venv\Scripts\Activate.ps1
```

You should see `(.venv)` in your prompt. Then run `uvicorn --version` to verify.

### MongoDB connection fails

- Make sure your IP address is whitelisted in MongoDB Atlas Network Access.
- Double-check the connection string in both `.env` files.

### AI Service not moderation messages

- Verify the AI service is running on port `8000`.
- Check `AI_SERVICE_URL=http://localhost:8000` is set in `chat-server/.env`.
- The chat server **fails open** if the AI service is unreachable, so messages will still go through.

---

## 👥 User Roles

```
Admin ──────────── Full system access
  │                  └── Manage users, rooms, boundaries, violations
  │
Mentor ─────────── Elevated community trust
  │                  └── Guide learners (approval required)
  │
Learner ────────── Default role for all new users
                     └── Join rooms, chat, apply for mentor
```

---

## 📝 Default Seeded Data

On first startup, the chat server automatically seeds:

**Admin Account:**
- Email: `vrtkaarthik6@gmail.com`
- Password: `hello123`

**Default Boundary Rules:**
| Category | Examples |
|----------|---------|
| `abuse` | idiot, stupid, hate, dumb |
| `politics` | election, bjp, congress, modi |
| `pii` | Phone numbers, emails, Aadhaar, PAN |
| `spam` | buy now, free money, click here |
| `social_media` | instagram, youtube, tiktok |

---

## 📄 License

This project is private and proprietary. All rights reserved © 2025 Anvaya Team.

---

<div align="center">

Built with ❤️ by **VRT Kaarthik** & the Anvaya Team

*"Where Learners Evolve"*

</div>

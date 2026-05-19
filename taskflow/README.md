# ✦ TaskFlow – Team Task Manager

A full-stack task management web application with role-based access control, built with React, Node.js, Express, and SQLite.

---

## 📸 Screenshots

> Add screenshots here after running the app locally.

---

## ✨ Features

### Authentication
- Signup & Login with JWT
- Passwords hashed with bcrypt
- Token stored in localStorage
- Auto-redirect on expired token

### Roles
| Feature | Admin | Member |
|---|---|---|
| Create projects | ✅ | ❌ |
| Create tasks | ✅ | ❌ |
| Assign tasks | ✅ | ❌ |
| View all users | ✅ | ❌ |
| View all tasks | ✅ | ❌ |
| View assigned tasks | ✅ | ✅ |
| Update task status | ✅ | ✅ (own tasks) |

### Dashboard
- Total tasks count
- Completed tasks count
- In Progress tasks count
- Pending tasks count
- Overdue tasks count
- Recent tasks table

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Routing | React Router DOM v6 |
| HTTP Client | Axios |
| State | Context API |
| Backend | Node.js + Express |
| Database | SQLite via Prisma ORM |
| Auth | JWT + bcryptjs |
| Styling | Plain CSS |

---

## 📁 Folder Structure

```
taskflow/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma       # Database schema
│   ├── src/
│   │   ├── lib/
│   │   │   └── prisma.js       # Prisma client singleton
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT verify + role check
│   │   ├── routes/
│   │   │   ├── auth.js         # /api/auth/signup, /api/auth/login
│   │   │   ├── projects.js     # /api/projects
│   │   │   ├── tasks.js        # /api/tasks
│   │   │   └── users.js        # /api/users
│   │   └── index.js            # Express app entry point
│   ├── .env                    # Environment variables (not committed)
│   ├── .env.example            # Example env file
│   ├── railway.json            # Railway deployment config
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js        # Axios instance with interceptors
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── TaskCard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Auth state + login/logout
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── ProjectsPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   ├── TasksPage.jsx
│   │   │   └── UsersPage.jsx
│   │   ├── styles/
│   │   │   └── global.css      # All styles (plain CSS)
│   │   ├── App.jsx             # Routes setup
│   │   └── main.jsx            # React entry point
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000
```

> In production, set `VITE_API_URL` to your Railway backend URL.

---

## 🚀 Local Installation

### Prerequisites
- Node.js v18+
- npm v9+

### Step 1 – Clone the repo

```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow
```

### Step 2 – Set up the backend

```bash
cd backend
npm install
```

Copy the example env file and edit it:
```bash
cp .env.example .env
```

Set up the database:
```bash
npm run db:generate   # generates Prisma client
npm run db:push       # creates the SQLite database
npm run db:seed       # optional: adds demo users, projects, and tasks
```

Start the backend:
```bash
npm run dev
```

The API will be running at `http://localhost:5000`

### Step 3 – Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app will be running at `http://localhost:5173`

### Step 4 – Create your first admin account

1. Open `http://localhost:5173/signup`
2. Fill in your details and select **Admin** as the role
3. You're in!

### Demo accounts

After running `npm run db:seed` in the backend folder, you can log in with:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@taskflow.demo` | `demo1234` |
| Member | `maya@taskflow.demo` | `demo1234` |

---

## 🚂 Deploy Backend on Railway

1. Push your code to GitHub
2. Go to [railway.app](https://railway.app) and create a new project
3. Click **Deploy from GitHub repo** and select your repo
4. Set the **Root Directory** to `backend`
5. Add these environment variables in Railway dashboard:
   ```
   PORT=5000
   DATABASE_URL=file:./dev.db
   JWT_SECRET=your_strong_random_secret_here
   CLIENT_URL=https://your-vercel-app.vercel.app
   ```
6. Railway will auto-detect the `railway.json` and run:
   ```
   npx prisma generate && npx prisma db push && node src/index.js
   ```
7. Copy your Railway backend URL (e.g. `https://taskflow-backend.up.railway.app`)

---

## ▲ Deploy Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) and create a new project
2. Import your GitHub repo
3. Set the **Root Directory** to `frontend`
4. Add this environment variable:
   ```
   VITE_API_URL=https://your-railway-backend-url.up.railway.app
   ```
5. Click **Deploy**

> After deploying, go back to Railway and update `CLIENT_URL` to your Vercel URL.

---

## 📡 API Routes

### Auth
| Method | Route | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | Register new user | Public |
| POST | `/api/auth/login` | Login | Public |

### Projects
| Method | Route | Description | Auth |
|---|---|---|---|
| GET | `/api/projects` | Get all projects | Any user |
| POST | `/api/projects` | Create project | Admin only |

### Tasks
| Method | Route | Description | Auth |
|---|---|---|---|
| GET | `/api/tasks` | Get tasks | Any user |
| POST | `/api/tasks` | Create task | Admin only |
| PUT | `/api/tasks/:id` | Update task | Any user* |

> *Members can only update status of their own tasks

### Users
| Method | Route | Description | Auth |
|---|---|---|---|
| GET | `/api/users` | Get all users | Admin only |

---

## 🔑 Request Examples

### Signup
```json
POST /api/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "admin"
}
```

### Login
```json
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "secret123"
}
```

### Create Task (Admin)
```json
POST /api/tasks
Authorization: Bearer <token>
{
  "title": "Design homepage",
  "description": "Create mockups for the new homepage",
  "projectId": 1,
  "assignedToId": 2,
  "dueDate": "2025-06-01"
}
```

### Update Task Status
```json
PUT /api/tasks/1
Authorization: Bearer <token>
{
  "status": "in_progress"
}
```

---

## 📝 License

MIT

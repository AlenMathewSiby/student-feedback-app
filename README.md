# Student Feedback Form – Full Stack Application

A secure full-stack web application that allows authenticated users to submit, view, and manage feedback.  
This project demonstrates frontend–backend separation, JWT-based authentication, and secure database access using Supabase.

---

## 🚀 Features

- Email & password authentication using Supabase Auth
- Submit feedback with:
  - Rating (1–5)
  - Category
  - Comment (minimum 20 characters)
  - Optional recommendation (Yes / No)
- View feedback history (user-specific)
- Delete own feedback entries
- JWT-protected REST APIs
- Secure database access with Row Level Security (RLS)

---

## 🛠 Tech Stack

### Frontend
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend
- Node.js
- Express.js
- REST APIs secured with JWT Bearer tokens

### Database & Authentication
- Supabase (PostgreSQL)
- Supabase Auth
- Row Level Security (RLS)

---

## 🧱 Architecture

Frontend (Next.js)
|
| Authorization: Bearer <JWT>
v
Backend (Express API)
|
v
Supabase (PostgreSQL + RLS)

- Users authenticate on the frontend using Supabase Auth
- The Supabase access token is sent to the backend as a Bearer token
- The backend validates the token using Supabase Auth APIs
- All database operations are handled by the backend only

---

## 🔐 Authentication & Security

- Supabase Auth handles user signup and login
- All backend API routes are protected
- JWT is validated on every request using `supabase.auth.getUser(token)`
- Users can only access and modify their own feedback
- Database-level protection is enforced using RLS

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|------|---------|-------------|
| POST | `/api/feedback` | Submit feedback |
| GET | `/api/feedback` | Get feedback for logged-in user |
| DELETE | `/api/feedback/:id` | Delete feedback by ID |

All endpoints require:
Authorization: Bearer <access_token>


## 🗄 Database Schema

### `feedback` table

| Column | Type |
|------|------|
| id | UUID |
| user_id | UUID |
| rating | INTEGER (1–5) |
| category | TEXT |
| comment | TEXT |
| would_recommend | BOOLEAN |
| created_at | TIMESTAMP |

Row Level Security ensures users only see and manage their own feedback.

---

## ⚙️ Environment Variables

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
Backend (backend/.env)
env
Copy code
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
⚠️ Do not commit .env or .env.local files to GitHub.

▶️ Running the Project Locally
Backend

cd backend
npm install
node server.js
Backend runs on:

arduino
Copy code
http://localhost:5000
Frontend

npm install
npm run dev
Frontend runs on:

arduino
Copy code
http://localhost:3000
🧪 Behavior Verification
Backend running → feedback is saved successfully

Backend stopped → submission fails with error

Users cannot view or delete others’ feedback

Feedback persists across refreshes

🎯 What This Project Demonstrates
Full-stack development fundamentals

Secure REST API design

JWT-based authentication

Supabase Auth & PostgreSQL integration

Proper separation of frontend and backend responsibilities

Real-world debugging and security handling

📜 License
MIT
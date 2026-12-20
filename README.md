# 💕 Our Little World — Full Stack Romantic Website

A beautiful, full-stack romantic website for you and your girlfriend. Built with React + Node.js + WebSocket + Neon (PostgreSQL) + Prisma.

---

## 🗂 Project Structure

```
romantic-website/
├── backend/          ← Node.js + Express + Prisma + WebSocket
│   ├── src/
│   │   ├── index.js         ← Server entry point
│   │   ├── routes/          ← API routes
│   │   ├── middleware/       ← Auth middleware
│   │   └── utils/           ← WebSocket, Prisma client
│   └── prisma/schema.prisma ← Database schema
└── frontend/         ← React + Vite
    └── src/
        ├── pages/    ← All pages
        ├── components/ ← Shared components
        ├── contexts/ ← Auth + Theme context
        ├── hooks/    ← WebSocket hook
        └── utils/    ← Axios API client
```

---

## 🚀 LOCAL SETUP (Step by Step)

### Step 1 — Install Node.js
Download from: https://nodejs.org (use v18 or v20)

### Step 2 — Set up Neon (Free PostgreSQL Database)

1. Go to https://neon.tech
2. Sign up for free
3. Create a new project (name it anything, e.g. "romantic-db")
4. Copy your **Connection string** — it looks like:
   ```
   postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Step 3 — Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in:
```env
DATABASE_URL="your-neon-connection-string-here"
JWT_SECRET="make-up-any-long-random-string-like-abc123xyz456"
PORT=5000
FRONTEND_URL="http://localhost:5173"

ADMIN_PASSWORD="choose-your-admin-password"
GIRLFRIEND_SECRET_NAME="your-secret-name"
GIRLFRIEND_START_DATE="DD/MM/YYYY"
```

### Step 4 — Install dependencies and set up DB

```bash
# In the backend folder:
cd backend
npm install
npx prisma generate
npx prisma db push
```

You should see: `✔ Your database is now in sync with your Prisma schema`

### Step 5 — Configure Frontend

```bash
cd ../frontend
cp .env.example .env
```

The default `.env` works for local dev:
```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=ws://localhost:5000
```

### Step 6 — Install frontend deps

```bash
cd frontend
npm install
```

### Step 7 — Run both servers

Open **two terminals**:

**Terminal 1 (backend):**
```bash
cd backend
npm run dev
```
You'll see: `💕 Romantic server running on port 5000`

**Terminal 2 (frontend):**
```bash
cd frontend
npm run dev
```
You'll see: `Local: http://localhost:5173`

Open http://localhost:5173 in your browser! 🎉

---

## 🔐 Login Credentials

**Girlfriend Login:**
- Answer 1: `your-secret-name` (the name you gave her)
- Answer 2: `DD/MM/YYYY` (relationship start date)

**Admin Login:**
- Go to: http://localhost:5173/admin/login
- Password: whatever you set as `ADMIN_PASSWORD` in `.env`

---

## 🌐 FREE DEPLOYMENT

### Option A — Backend on Render.com (Free)

1. Push your project to GitHub:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   # Create repo on github.com, then:
   git remote add origin https://github.com/yourusername/romantic-website
   git push -u origin main
   ```

2. Go to https://render.com → Sign up → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npx prisma generate`
   - **Start Command:** `node src/index.js`
   - **Environment:** Node

5. Add Environment Variables (same as your .env):
   - `DATABASE_URL` → your Neon URL
   - `JWT_SECRET` → your secret
   - `FRONTEND_URL` → your Vercel URL (add after step below)
   - `ADMIN_PASSWORD` → your admin password
   - `GIRLFRIEND_SECRET_NAME` → your-secret-name
   - `GIRLFRIEND_START_DATE` → DD/MM/YYYY
   - `NODE_VERSION` → 20

6. Click **Deploy** — you'll get a URL like `https://romantic-backend.onrender.com`

7. After deploy, run DB push:
   - In Render dashboard → your service → Shell tab:
   ```bash
   npx prisma db push
   ```

### Option B — Frontend on Vercel (Free)

1. Go to https://vercel.com → Sign up → New Project
2. Import your GitHub repo
3. Settings:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

4. Add Environment Variables:
   - `VITE_API_URL` → `https://your-render-backend-url.onrender.com`
   - `VITE_WS_URL` → `wss://your-render-backend-url.onrender.com`

5. Click **Deploy** — you'll get a URL like `https://romantic-website.vercel.app`

6. Go back to Render and update `FRONTEND_URL` to your Vercel URL, then redeploy backend.

---

## ✨ Features

| Feature | Details |
|---|---|
| 💌 Daily Messages | Admin posts love messages daily for girlfriend to read |
| 📔 Private Diary | Girlfriend can write diary entries with mood tracking |
| 📸 Memories | Photo gallery of your moments together |
| 🎵 Music Player | Add songs with album art, full player controls |
| 💬 Real-time Chat | WebSocket-powered chat with typing indicators |
| 🎨 Themes | Switch themes for festivals (Eid, Diwali, etc.) |
| ⚙️ Admin Panel | Full CMS to manage everything |
| ⏱ Love Timer | Live counter showing time since relationship start |
| 🔐 Custom Login | Girlfriend logs in with her pet name + start date |
| 📱 Mobile Friendly | Fully responsive on all screen sizes |

---

## 🛠 Customization

### Change login answers:
Edit `backend/.env`:
```env
GIRLFRIEND_SECRET_NAME="your-secret-name"       ← change this
GIRLFRIEND_START_DATE="DD/MM/YYYY"     ← change this
```

### Change relationship start date for the timer:
Go to Admin → Settings → change the start date

### Add songs:
Go to Admin → Songs → Add Song (paste a direct .mp3 URL or hosted audio link)

---

## 💡 Tips

- For song URLs, use hosted MP3 links (Google Drive direct links, Cloudinary, etc.)
- For memory images, use any image hosting like imgbb.com (free)
- The Neon free tier gives you 500MB storage — more than enough
- Render free tier sleeps after inactivity — first load may take ~30s to wake up
- Upgrade to Render paid ($7/mo) for always-on backend

---

Made with 💕 for the most special person in your world.
# shareable-repo

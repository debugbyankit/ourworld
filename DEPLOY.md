> **NOTE (newer instructions):** the deployment steps in the bundle's README.md replace the Render parts of this guide:
> Build Command `npm install --include=dev`, Start Command `node src/index.js`, do NOT set NODE_ENV or PORT, use a SEPARATE Neon database,
> and create the tables from your own computer with `npx prisma db push` (Render's free plan has no Shell).

# 🚀 Complete Deployment Guide

## Overview
- **Database** → Neon.tech (free PostgreSQL)
- **Backend** → Render.com (free Node.js hosting)
- **Frontend** → Vercel.com (free React hosting)

Total cost: **₹0 / $0** forever on free tier.

---

## STEP 1 — Upload Your Code to GitHub

You need GitHub to deploy anywhere. Do this first.

### 1a. Create a GitHub account
Go to https://github.com → Sign up (free)

### 1b. Create a new repository
1. Click the **+** button (top right) → **New repository**
2. Name it: `our-romantic-website`
3. Set to **Private** (important — keep it secret!)
4. Click **Create repository**

### 1c. Push your code

Open a terminal in your `romantic-website` folder and run:

```bash
git init
git add .
git commit -m "first commit 💕"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/our-romantic-website.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

---

## STEP 2 — Set Up Neon Database (Free PostgreSQL)

### 2a. Create account
1. Go to https://neon.tech
2. Click **Sign up** → use GitHub login (easiest)

### 2b. Create a project
1. Click **New Project**
2. Name: `romantic-db`
3. Region: **Asia Pacific (Singapore)** (closest to India)
4. Click **Create Project**

### 2c. Copy your connection string
1. In your Neon dashboard, click your project
2. Click **Connection Details** (or **Dashboard** tab)
3. Copy the **Connection string** — it looks like:
   ```
   postgresql://user:abc123@ep-cool-name-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
4. **Save this** — you'll need it in the next step

---

## STEP 3 — Deploy Backend to Render

### 3a. Create account
1. Go to https://render.com
2. Click **Get Started** → Sign up with GitHub

### 3b. Create a Web Service
1. Click **New +** → **Web Service**
2. Select **Build and deploy from a Git repository**
3. Connect GitHub → select your `our-romantic-website` repo
4. Click **Connect**

### 3c. Configure the service
Fill in these settings exactly:

| Setting | Value |
|---|---|
| **Name** | `romantic-backend` |
| **Region** | Singapore (closest to India) |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node src/index.js` |
| **Instance Type** | Free |

### 3d. Add Environment Variables
Scroll down to **Environment Variables** and add these one by one:

| Key | Value |
|---|---|
| `DATABASE_URL` | Your Neon connection string from Step 2c |
| `JWT_SECRET` | Type any long random string, e.g. `mySecret2026romantic!@#xyz789` |
| `PORT` | `5000` |
| `NODE_ENV` | `production` |
| `FRONTEND_URL` | `https://placeholder.vercel.app` (update after Step 4) |
| `ADMIN_PASSWORD` | Your chosen admin password |
| `GIRLFRIEND_SECRET_NAME` | `your-secret-name` |
| `GIRLFRIEND_START_DATE` | `DD/MM/YYYY` |

### 3e. Deploy
1. Click **Create Web Service**
2. Wait 3–5 minutes for first deploy
3. Watch the logs — look for: `💕 Server running on port 5000`
4. **Copy your backend URL** — it looks like: `https://romantic-backend.onrender.com`

### 3f. Push your database schema
After the backend is live, you need to create the database tables:

1. In Render dashboard → your service → **Shell** tab
2. Run:
   ```bash
   npx prisma db push
   ```
3. You should see: `Your database is now in sync`

---

## STEP 4 — Deploy Frontend to Vercel

### 4a. Create account
1. Go to https://vercel.com
2. Click **Sign Up** → Continue with GitHub

### 4b. Import your project
1. Click **Add New** → **Project**
2. Find your `our-romantic-website` repo → click **Import**

### 4c. Configure the project
Fill in:

| Setting | Value |
|---|---|
| **Framework Preset** | Vite |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

### 4d. Add Environment Variables
Click **Environment Variables** and add:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://romantic-backend.onrender.com` (your Render URL) |
| `VITE_WS_URL` | `wss://romantic-backend.onrender.com` (same URL, wss not https!) |

### 4e. Deploy
1. Click **Deploy**
2. Wait 2–3 minutes
3. **Copy your frontend URL** — like: `https://our-romantic-website.vercel.app`

---

## STEP 5 — Connect Frontend URL to Backend

Now update the `FRONTEND_URL` in Render with your real Vercel URL:

1. Go to Render → your `romantic-backend` service
2. Click **Environment** tab
3. Find `FRONTEND_URL` → click Edit
4. Change `https://placeholder.vercel.app` to your actual Vercel URL
5. Click **Save Changes** → Render will auto-redeploy

---

## STEP 6 — Test Everything

1. Open your Vercel URL in browser
2. Try **Girlfriend login**: name = `your-secret-name`, date = `DD/MM/YYYY`
3. Try **Admin login**: go to `/admin/login`, use your `ADMIN_PASSWORD`
4. In Admin → post a message, add a song, add a memory
5. Open chat on two different browsers (one as admin, one as girlfriend) → test real-time chat

---

## ✅ You're Live!

Share the Vercel URL with your girlfriend 💕

---

## 🔧 Common Issues & Fixes

### "Build failed" on Render
- Check that **Root Directory** is set to `backend` (not the whole repo)
- Check logs for the exact error

### "Cannot connect to database"
- Double-check your `DATABASE_URL` in Render env vars
- Make sure it has `?sslmode=require` at the end

### "CORS error" in browser console
- Make sure `FRONTEND_URL` in Render exactly matches your Vercel URL (no trailing slash)

### Chat not connecting (WebSocket)
- Make sure `VITE_WS_URL` starts with `wss://` (not `ws://` or `https://`)

### Backend sleeps after 15 minutes (Render Free)
- First request after sleep takes ~30 seconds — this is normal on free tier
- Fix: upgrade to Render Starter ($7/mo) for always-on, OR
- Use https://cron-job.org to ping your `/api/health` endpoint every 10 minutes (free)

### Images/videos not persisting after redeploy
- Render free tier has ephemeral storage — uploaded files are lost on redeploy
- Fix: integrate Cloudinary (free 25GB) — see CLOUDINARY.md

---

## 📱 Share with Girlfriend

Send her this message:
> "I made something special for you 💕 Open this link: [your-vercel-url]
> Enter your special name and the date we started 🤍"

She'll figure it out 😊

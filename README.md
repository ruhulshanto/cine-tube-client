# 🎬 CineTube - Movie & Series Rating Portal (Client)

A modern Movie & Series Rating and Streaming platform where users can explore, review, rate, and interact with content.

## 🚀 Live Site

* Frontend: https://cine-tube-client.vercel.app
* Backend: https://cine-tube-server.vercel.app

---

## 🔐 Demo Credentials

### 👑 Admin

* Email: [admin@gmail.com](mailto:admin@gmail.com)
* Password: Admin123


* Email: [shanto@gmail.com](mailto:shanto@gmail.com)
* Password: Shanto123

---

## ✨ Features

### 👤 User Features

* Register & Login (JWT Authentication)
* Browse Movies & Series
* Search & Filter (Genre, Rating, Platform)
* Add to Watchlist
* Submit Reviews (1–10 rating)
* Like & Comment on Reviews
* Purchase / Subscription System

### 👑 Admin Features

* Add / Edit / Delete Movies
* Approve or Unpublish Reviews
* Manage Users & Content
* View Analytics

---

## ⚡ UX Improvements

* Full Loading System (Spinner + Skeleton)
* Smooth filtering with loading overlay
* Button loading states (Login, Review submit)
* Full-page loader on refresh
* Clean & responsive UI

---

## 🛠️ Tech Stack

* Next.js
* Tailwind CSS
* Axios
* React Query / Fetch API

---

## ⚙️ Installation

Use Node.js 22.x for this project.

```bash
git clone https://github.com/ruhulshanto/cine-tube-client.git
cd client-repo
pnpm install
pnpm dev
```

---

## 🌐 Environment Variables

Copy `.env.example` to `.env.local` and set the backend URL for your environment:

```env
NEXT_PUBLIC_API_BASE_URL=/api
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

`NEXT_PUBLIC_API_BASE_URL` sends frontend requests through the Next.js `/api` rewrites. `NEXT_PUBLIC_BACKEND_URL` is the backend origin used by those rewrites.

---

## 📌 Notes

* Fully responsive (Mobile, Tablet, Desktop)
* Optimized for performance and UX
* Production-ready UI

---

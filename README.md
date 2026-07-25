# SkillSphere

**SkillSphere** is a full-stack, intelligent freelance marketplace built on the MERN stack. It connects clients with freelancers through AI-powered skill matching, real-time collaboration, secure payments, and a complete proposal-to-payment workflow — all wrapped in role-based dashboards for clients, freelancers, and admins.

Built as a solo/team college internship project over several months, with a strong focus on production-style architecture: proper auth, real external API integrations, and iterative debugging of real-world issues (race conditions, route ordering, third-party API migrations, and more).

---

## ✨ Key Features

### 🔐 Authentication & Roles
- JWT-based authentication with role-based access control (Client / Freelancer / Admin)
- Google OAuth login (linked to existing accounts only — no silent account creation)
- Email verification via real SMTP, password reset with expiring tokens

### 🤖 AI-Powered Job Matching
- Skill-similarity scoring using Hugging Face sentence-transformer embeddings + cosine similarity
- Personalized freelancer recommendations for clients, ranked by skill match + reputation
- Personalized gig recommendations for freelancers based on their skill profile
- Trending skills detection across recent gig postings

### 👤 Freelancer Professional Profiles
- Skills with proficiency levels, portfolio gallery, resume upload (Cloudinary)
- Work experience timeline, certifications
- Self-serve verification request flow with admin approval and a public verification badge

### 💼 Gig Marketplace & Proposals
- Post gigs with budget ranges, attach documents, invite specific freelancers
- Full proposal & multi-round negotiation system (counter-offers in both directions)
- Two-stage task tracker (freelancer marks done → client verifies) with activity logs, file attachments, and automated deadline reminders (cron job)

### 💬 Real-Time Chat
- Instant messaging via Socket.IO with typing indicators
- File and image sharing
- Live single/double-tick read receipts

### 💳 Payments
- Razorpay integration (test mode) with signature verification
- Transaction history for both clients and freelancers
- Admin-facing payment monitoring dashboard

### ⭐ Reputation & Reviews
- Gig-linked reviews (no drive-by reviews) with auto-calculated weighted reputation scores
- Rating breakdown and feedback analytics

### 🛠️ Admin Dashboard
- User management (suspend/unsuspend), freelancer verification queue
- Platform-wide analytics: revenue, active freelancers, job success rate, top categories

### 🔔 Notifications
- Real-time in-app notifications (proposals, payments, invites, task updates, deadlines) via Socket.IO

### 📊 Freelancer Analytics
- Profile views, proposal stats, earnings, monthly revenue chart, client feedback breakdown

---

## 🧱 Tech Stack

**Frontend:** React (Vite), Redux Toolkit, React Router, Tailwind CSS, Socket.IO Client
**Backend:** Node.js, Express, MongoDB (Mongoose), Socket.IO
**Auth:** JWT, Passport.js (Google OAuth)
**Integrations:** Razorpay (payments), Cloudinary (file storage), Nodemailer (email), Hugging Face Inference API (AI matching)
**Scheduled Jobs:** node-cron (deadline reminders)

---

## 📁 Project Structure

```
skillsphere/
├── client/          # React frontend (Vite + Redux Toolkit + Tailwind)
└── server/          # Node/Express backend
    ├── config/       # DB, Cloudinary, Razorpay, Passport configs
    ├── controllers/  # Route logic per feature
    ├── models/       # Mongoose schemas
    ├── routes/       # API route definitions
    ├── middleware/    # Auth, RBAC, file uploads
    ├── services/     # Email, notifications, AI matching
    ├── sockets/       # Socket.IO real-time logic
    └── jobs/          # Scheduled cron jobs
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js
- MongoDB Atlas account
- API keys: Cloudinary, Razorpay (test mode), Hugging Face, Google OAuth credentials, SMTP email

### Backend Setup
```bash
cd server
npm install
# Create a .env file — see .env.example for required variables
npm run dev
```

### Frontend Setup
```bash
cd client
npm install
# Create a .env file with VITE_API_URL and VITE_RAZORPAY_KEY_ID
npm run dev
```

---

## 📌 Known Scope Limitations

Built under a real deadline, so a few features from the original spec were deliberately deprioritized:
- Two-Factor Authentication (2FA)
- Freelancer availability scheduler
- Dispute resolution system
- Full escrow/automatic payout splitting (payments currently process as direct transactions)
- Dedicated search engine (Atlas Search/ElasticSearch) — current search uses MongoDB filtering

---

## 🙋 About This Project

Built as part of a full-stack development internship, this project involved integrating multiple real third-party services end-to-end (not mocked), debugging genuine production-style issues along the way — Express route ordering conflicts, React 18 StrictMode double-invocation bugs, Mongoose middleware migration issues, Hugging Face API endpoint deprecation, and Razorpay field constraints, among others.
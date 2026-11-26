# 🎯 Interview Hub

> A modern, full-stack platform empowering university students and software engineers to share, discover, and learn from real, verified technical interview experiences across top tech companies.

![Tech Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20TailwindCSS-indigo)
![Node](https://img.shields.io/badge/Node-v18%2B-green)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

- **🏢 Company Directory:** Explore leading product companies, IT services, and high-growth startups with aggregated interview statistics (average difficulty rating, candidate acceptance rate).
- **📋 Round-by-Round Breakdown:** In-depth evaluation stages including Online Assessments (OA), Technical Coding, System Design, Behavioral/HR, and Managerial Fit.
- **❓ Interview Question Banks:** Real problem statements, algorithmic challenges, and situational questions faced by candidates.
- **🔍 Multi-Criteria Search & Filter:** Filter by company, role (SDE, Frontend, Backend, etc.), offer type (Internship vs Full-time), interview outcome (Selected, Rejected, Waiting), and difficulty (1–5 stars).
- **👍 Upvoting System:** Community-driven upvoting to highlight the most insightful and high-quality debriefs.
- **🛡️ Moderator Review Queue:** Secure Admin portal to review pending student submissions, approve with one click, or reject with constructive feedback.
- **🔒 Privacy & Anonymity:** Option to share debriefs anonymously while maintaining authenticated ownership and editing rights.
- **👤 Student Dashboard:** Track your submission statuses (`Pending Review`, `Approved`, `Rejected`), read moderator feedback, manage your academic profile, and update account credentials.

---

## 🛠️ Technology Stack

### Frontend (`client/`)
- **Framework:** [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) (Lightning-fast HMR and bundling)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Routing:** [React Router v6](https://reactrouter.com/)
- **API Client:** [Axios](https://axios-http.com/) with automated JWT bearer interceptors

### Backend (`server/`)
- **Runtime:** Node.js (ES Modules, `"type": "module"`)
- **Framework:** [Express.js 5](https://expressjs.com/)
- **Database:** [MongoDB](https://www.mongodb.com/) via [Mongoose 9](https://mongoosejs.com/)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` password hashing
- **Security & Utilities:** `cors`, `morgan`, `dotenv`

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js:** v18.0.0 or higher
- **MongoDB:** Local instance running on port `27017` or a MongoDB Atlas URI

### 2. Clone & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/dineshydv01/interview-hub.git
cd interview-hub

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Configure Environment Variables

Create `.env` in `server/` (based on `server/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/interview_hub
JWT_SECRET=super_secret_interview_hub_jwt_key_2026_dev
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 4. Seed the Database

Populate your database with tech companies (Google, Microsoft, Amazon, Uber, Razorpay, TCS, Zomato), verified interview experiences, and test accounts:

```bash
cd server
npm run seed
```

### 5. Run the Application

In two separate terminals:

**Terminal 1 (Backend Server):**
```bash
cd server
npm run dev
# Server runs on http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
# Client runs on http://localhost:5173
```

Visit **http://localhost:5173** in your browser!

---

## 🔑 Demo Credentials

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@interviewhub.com` | `adminpassword123` | Full access, moderation review queue, company management, user role management |
| **Student** | `arjun@example.com` | `password123` | Student dashboard, experience submission, profile settings, upvoting |

*(Note: The login page includes quick-fill buttons for both demo accounts for easy testing!)*

---

## 📡 API Endpoints Overview

### Authentication (`/api/auth`)
- `POST /register` - Register a new candidate
- `POST /login` - Sign in and receive JWT token
- `GET /me` - Get authenticated profile
- `PUT /profile` - Update academic branch, graduation year, avatar
- `PUT /password` - Change account password

### Companies (`/api/companies`)
- `GET /` - List all companies (supports `?search=&type=`)
- `GET /:slug` - Get company profile with placement acceptance rate & average difficulty
- `POST /` - Create company *(Admin only)*
- `PUT /id/:id` - Update company *(Admin only)*
- `DELETE /id/:id` - Delete company *(Admin only)*

### Experiences (`/api/experiences`)
- `GET /` - Public feed with pagination, search, sorting & filters
- `GET /my` - Candidate's personal submissions with review status & feedback
- `GET /:id` - Detailed round breakdown and questions
- `POST /` - Submit interview experience *(Requires login, sets status to pending)*
- `PUT /:id` - Update own experience *(Resets status to pending for re-review)*
- `DELETE /:id` - Delete experience *(Owner or Admin)*
- `POST /:id/upvote` - Toggle upvote / like on an experience

### Admin Moderation (`/api/admin`)
- `GET /stats` - Platform analytics (Pending reviews, total experiences, users)
- `GET /experiences` - Moderation queue (supports `?status=pending|approved|rejected`)
- `PUT /experiences/:id/status` - Approve or reject with mandatory feedback reason
- `GET /users` - User directory with authored review counts
- `PUT /users/:id/role` - Promote/demote user between `student` and `admin`

---

## 📦 Production Build

To build the client for production:

```bash
cd client
npm run build
```

The optimized static bundle will be generated in `client/dist`.

---

## 📄 License
This project is licensed under the MIT License.

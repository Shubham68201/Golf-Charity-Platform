# CharityDraw — Subscription-Based Charitable Lottery Platform

> A full-stack web application where users subscribe to monthly draws, log their lucky numbers, and direct a portion of their subscription fee to a charity of their choice.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Redux](https://img.shields.io/badge/State-Redux_Toolkit-764ABC?style=flat&logo=redux&logoColor=white)

---

## Overview

**CharityDraw** is a MERN stack web application built as a full-stack capstone project. It demonstrates end-to-end implementation of authentication, payment integration, role-based access control, file uploads, automated email notifications, and an admin control panel — all within a real-world product concept.

Users pay a recurring subscription, choose up to 5 numbers (1–45), and participate in a monthly lottery draw. Winners are determined automatically on draw publication, and a configurable percentage of every subscription is donated to a user-selected charity partner.

---

## Key Features

### User-Facing
| Feature | Details |
|--------|---------|
| Authentication | JWT via httpOnly cookies — register, login, logout, session persistence |
| Subscriptions | Monthly and yearly plans via Razorpay payment gateway |
| Score Logging | Log up to 5 numbers per cycle; visualised with a Chart.js trend graph |
| Draw Participation | Automatic matching on draw publish — 3, 4, or 5 number match tiers |
| Winnings Dashboard | View win history, matched numbers, prize amount, and upload claim proof |
| Charity Selection | Choose a charity partner and set contribution percentage (min 10%) |
| Email Notifications | Draw results, win confirmation, proof approval/rejection via Nodemailer |

### Admin Panel
| Feature | Details |
|--------|---------|
| User Management | View all users, override scores |
| Draw Engine | Simulate, run, and publish monthly draws (random or algorithmic mode) |
| Winner Verification | Review uploaded proofs, verify or reject, mark as paid |
| Charity Management | Full CRUD for charity partners with Cloudinary image upload |
| Analytics Dashboard | Subscriber counts, revenue estimates, prize distribution, charity contributions, user growth trend |

---

## Tech Stack

### Frontend
- **React 18** with Vite
- **Redux Toolkit** for global state management
- **React Router v6** with protected and role-based routes
- **Tailwind CSS** + **DaisyUI** for UI components
- **Chart.js** for data visualisation
- **Axios** for HTTP requests

### Backend
- **Node.js** + **Express.js** REST API
- **MongoDB** + **Mongoose** ODM
- **JWT** authentication with httpOnly cookie sessions
- **Razorpay** for payment order creation and verification
- **Cloudinary** for image/file storage
- **Nodemailer** for transactional emails

---

## System Architecture

```
Client (React + Redux)
        │
        │  REST API (JSON over HTTP)
        ▼
Express Server
  ├── Auth Middleware (JWT cookie)
  ├── Admin Middleware (role check)
  ├── Subscription Middleware (active plan check)
        │
        ▼
  Controllers → Services → MongoDB (Mongoose)
                     │
                     ├── drawService     (random / algorithmic draw generation)
                     ├── prizeService    (pool calculation, prize splitting)
                     └── emailService    (transactional notifications)
```

---

## Draw Algorithm

Two draw modes are supported:

- **Pure Random** — uniform distribution, all numbers 1–45 equally likely
- **Algorithmic** — inverted frequency weighting; numbers submitted less frequently by users are assigned higher probability, reducing clustering and improving fairness over time

---

## Winner Claim Flow

```
Draw Published
    └─► Numbers matched against all active users
            └─► Winner records created (status: pending)
                    └─► User receives win notification email
                            └─► User uploads proof document (Dashboard)
                                    └─► Admin reviews and verifies/rejects
                                                └─► Admin marks as paid
                                                        └─► User notified
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster
- Razorpay account (test mode supported)
- Cloudinary account
- SMTP email credentials

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/charity-draw.git
cd charity-draw

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### Environment Variables

**`/server/.env`**
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password
EMAIL_FROM="CharityDraw <noreply@charitydraw.in>"
```

**`/client/.env`**
```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### Running the Application

```bash
# Start backend server (from /server)
npm run dev

# Start frontend dev server (from /client)
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

---

## Project Structure

```
charity-draw/
├── client/
│   └── src/
│       ├── features/           # Redux slices
│       │   ├── auth/
│       │   ├── charity/
│       │   ├── draw/
│       │   ├── scores/
│       │   └── winners/
│       ├── pages/
│       │   ├── admin/          # Admin-only pages
│       │   └── ...             # Public and user pages
│       ├── components/         # Reusable UI components
│       └── services/           # Axios instance and API config
│
└── server/
    ├── controllers/            # Request handlers
    ├── models/                 # Mongoose schemas (User, Draw, Winner, Charity)
    ├── routes/                 # Express route definitions
    ├── middleware/             # Auth, admin, subscription guards
    ├── services/               # Business logic (draw, prize, email)
    └── config/                 # DB connection, Cloudinary setup
```

---

## API Endpoints Summary

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Auth | Get current user |
| GET | `/api/draws` | Public | All published draws |
| GET | `/api/draws/latest` | Public | Latest published draw |
| POST | `/api/draws/run` | Admin | Run and save a draw |
| POST | `/api/draws/publish/:id` | Admin | Publish draw and detect winners |
| GET | `/api/winners/me` | Auth | Get current user's winnings |
| POST | `/api/winners/:id/upload-proof` | Auth | Upload claim proof |
| POST | `/api/charities/select` | Auth + Active | Select a charity |
| DELETE | `/api/charities/select` | Auth + Active | Unselect charity |
| GET | `/api/admin/analytics` | Admin | Platform analytics |

---

## Academic Notes

This project was developed to demonstrate proficiency in:

- Full-stack JavaScript development (MERN)
- RESTful API design with role-based access control
- State management using Redux Toolkit with async thunks
- Third-party API integration (Razorpay, Cloudinary, SMTP)
- Separation of concerns across controllers, services, and middleware
- Responsive UI development with component-based architecture

---

## License

MIT License — developed for academic submission purposes.
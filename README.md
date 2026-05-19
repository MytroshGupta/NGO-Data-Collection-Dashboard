# 📊 NGO Data Collection Dashboard

A full-stack, AI-powered field data collection and management platform built for NGOs. Field workers can submit beneficiary reports via a mobile-friendly interface, while administrators can review submissions, approve payments, and gain insights through AI-generated summaries and interactive analytics.

---

## ✨ Features

### 👷 Field Workers
- Submit reports with multiple beneficiary profiles in a single entry
- Voice-to-text input for hands-free data capture (multilingual support)
- View personal report history and status updates
- Mobile-friendly, responsive UI

### 🛡️ Administrators
- Full dashboard with real-time analytics and charts
- Review and approve/reject beneficiary submissions
- Disburse funds directly and track payment history
- AI-generated weekly summaries and intelligent field insights (powered by Gemini API)

### 🔐 Authentication & Security
- JWT-based authentication with role-based access control (admin / field worker)
- Protected routes on both frontend and backend
- Passwords hashed with bcrypt

---

## 🛠️ Tech Stack

| Layer       | Technology                                      |
|-------------|--------------------------------------------------|
| Frontend    | React 19, Vite, Tailwind CSS v4, React Router v7 |
| Charts      | Recharts                                         |
| Icons       | Lucide React                                     |
| HTTP Client | Axios                                            |
| Backend     | Node.js, Express 5                               |
| Database    | MongoDB (Mongoose)                               |
| AI          | Google Gemini API (`@google/genai`)              |
| Auth        | JSON Web Tokens (JWT), bcryptjs                  |

---

## 📁 Project Structure

```
NGO-Data-Collection-Dashboard/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── aiController.js       # Gemini AI integration
│   │   ├── authController.js     # Login / Register
│   │   ├── paymentController.js  # Payment disbursement
│   │   └── reportController.js   # Report CRUD
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── models/
│   │   ├── Payment.js
│   │   ├── Report.js
│   │   └── User.js
│   ├── routes/
│   │   ├── aiRoutes.js
│   │   ├── authRoutes.js
│   │   ├── paymentRoutes.js
│   │   └── reportRoutes.js
│   ├── server.js
│   └── .env                      # ⚠️ Not committed — see setup below
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js           # Axios instance with base URL
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global auth state
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.jsx
    │   │   │   ├── AdminPayments.jsx
    │   │   │   ├── AISummary.jsx
    │   │   │   ├── Analytics.jsx
    │   │   │   └── PaymentHistory.jsx
    │   │   └── worker/
    │   │       ├── WorkerDashboard.jsx
    │   │       ├── SubmitReport.jsx
    │   │       └── MyReports.jsx
    │   ├── App.jsx
    │   └── main.jsx
    └── vite.config.js
```

---

## ⚙️ Getting Started

### Prerequisites

- **Node.js** v18+
- **MongoDB** — local instance or [MongoDB Atlas](https://www.mongodb.com/atlas)
- **Google Gemini API Key** — from [Google AI Studio](https://aistudio.google.com/)

---

### 1. Clone the Repository

```bash
git clone https://github.com/MytroshGupta/NGO-Data-Collection-Dashboard.git
cd NGO-Data-Collection-Dashboard
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_google_gemini_api_key
PORT=5000
```

Start the backend server:

```bash
node server.js
```

The API will be available at `http://localhost:5000`.

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

> **Note:** Make sure the backend is running before starting the frontend. The Axios base URL is configured in `src/api/axios.js`.

---

## 🔌 API Endpoints

| Method | Endpoint                  | Description                        | Auth Required |
|--------|---------------------------|------------------------------------|---------------|
| POST   | `/api/auth/register`      | Register a new user                | No            |
| POST   | `/api/auth/login`         | Login and receive JWT              | No            |
| GET    | `/api/reports/my`         | Get current worker's reports       | Worker        |
| POST   | `/api/reports`            | Submit a new report                | Worker        |
| GET    | `/api/reports`            | Get all reports                    | Admin         |
| PUT    | `/api/reports/:id`        | Update/approve a report            | Admin         |
| DELETE | `/api/reports/:id`        | Delete a report                    | Admin         |
| GET    | `/api/ai/summary`         | Get AI weekly summary              | Admin         |
| POST   | `/api/ai/extract`         | Extract beneficiary data from text | Worker        |
| POST   | `/api/payments/disburse`  | Disburse funds to beneficiary      | Admin         |
| GET    | `/api/payments/history`   | Get all payment records            | Admin         |

---

## 🔒 Environment Variables

> ⚠️ **Never commit your `.env` file.** It is already included in `.gitignore`.

| Variable         | Description                            |
|------------------|----------------------------------------|
| `MONGO_URI`      | MongoDB connection string              |
| `JWT_SECRET`     | Secret key for signing JWTs           |
| `GEMINI_API_KEY` | Google Gemini API key for AI features  |
| `PORT`           | Backend server port (default: `5000`)  |

---

## 🚀 Scripts

### Backend

| Command          | Description              |
|------------------|--------------------------|
| `node server.js` | Start the backend server |

### Frontend

| Command           | Description                        |
|-------------------|------------------------------------|
| `npm run dev`     | Start Vite dev server              |
| `npm run build`   | Build for production               |
| `npm run preview` | Preview the production build       |
| `npm run lint`    | Run ESLint                         |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request
---
# Client Lead Management System (Mini CRM)

A full-stack MERN CRM application for managing client leads, tracking progress, and monitoring conversions.

## Tech Stack
- **Frontend**: React.js (Vite), React Router, Axios, Recharts, React Hot Toast
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas
- **Auth**: JWT + bcrypt

## Project Structure
```
FUTURE_FS_02/
├── client/         # React frontend
└── server/         # Express backend
```

## Getting Started

### 1. Start Backend
```bash
cd server
npm install
npm run dev
# Server runs on http://localhost:5000
```

### 2. Start Frontend
```bash
cd client
npm install
npm run dev
# App runs on http://localhost:5173
```

### 3. Register Your Admin Account
- Open http://localhost:5173/register
- Create your admin account
- Login and start managing leads!

## API Endpoints

| Method | Endpoint                    | Description         | Auth |
|--------|-----------------------------|---------------------|------|
| POST   | /api/auth/register          | Register admin      | No   |
| POST   | /api/auth/login             | Login admin         | No   |
| GET    | /api/auth/me                | Get current admin   | Yes  |
| GET    | /api/leads                  | Get all leads       | Yes  |
| GET    | /api/leads/stats/dashboard  | Dashboard stats     | Yes  |
| GET    | /api/leads/:id              | Get lead + notes    | Yes  |
| POST   | /api/leads                  | Create lead         | Yes  |
| PUT    | /api/leads/:id              | Update lead         | Yes  |
| DELETE | /api/leads/:id              | Delete lead         | Yes  |
| POST   | /api/notes                  | Create note         | Yes  |
| PUT    | /api/notes/:id              | Update note         | Yes  |
| DELETE | /api/notes/:id              | Delete note         | Yes  |

## Features
- ✅ JWT Authentication (Login / Register)
- ✅ Protected dashboard routes
- ✅ Full Lead CRUD (Create, Read, Update, Delete)
- ✅ Lead status tracking with timeline history
- ✅ Follow-up notes (Add, Edit, Delete)
- ✅ Search by name, email, company
- ✅ Filter by status and source
- ✅ Sort by date / name
- ✅ Pagination
- ✅ Analytics dashboard with Recharts (Pie, Bar, Line charts)
- ✅ Responsive mobile-friendly design
- ✅ Toast notifications
- ✅ Loading spinners

## Environment Variables

### server/.env
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
PORT=5000
```

### client/.env
```
VITE_API_URL=http://localhost:5000/api
```

## Deployment

### Backend (Render / Railway)
1. Push server folder to GitHub
2. Set environment variables in dashboard
3. Build command: `npm install`
4. Start command: `npm start`

### Frontend (Vercel / Netlify)
1. Push client folder to GitHub
2. Set `VITE_API_URL` to your deployed backend URL
3. Build command: `npm run build`
4. Output directory: `dist`

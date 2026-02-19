# HRMS Lite — Human Resource Management System

A lightweight, production-ready HR management web application for managing employees and tracking daily attendance.

---

## Live Links

| | URL |
|---|---|
| 🌐 **Frontend** | https://hrms-lite-4v0u0p02n-shrivastavanolos-projects.vercel.app |
| ⚙️ **Backend API** | https://hrms-lite-m9u1.onrender.com |
| 📦 **GitHub** | https://github.com/shrivastavanolo/hrms-lite |

---

## Features

### Core
- ✅ Add employees with ID, full name, email, and department
- ✅ View all employees with search and attendance stats
- ✅ Delete employees (cascades to all attendance records)
- ✅ Mark daily attendance per employee (Present / Absent)
- ✅ View all attendance records with filtering by employee and date range
- ✅ Delete individual attendance records

### Bonus
- ✅ Dashboard with live KPI cards (total employees, today present/absent/unmarked)
- ✅ Department distribution chart
- ✅ Per-employee attendance rate progress bar
- ✅ Employee detail page with full attendance history
- ✅ Filter attendance by employee and date range

### UI/UX
- ✅ Loading, empty, and error states on every page
- ✅ Toast notifications for all actions
- ✅ Confirmation dialog before destructive actions
- ✅ Local timezone support for all timestamps
- ✅ Meaningful validation error messages (not `[object Object]`)

---

## Tech Stack

### Frontend
| Library | Version | Purpose |
|---|---|---|
| React | 18.3 | UI framework |
| Vite | 5.2 | Build tool |
| React Router | 6.23 | Client-side routing |
| Axios | 1.7 | HTTP client |
| React Hot Toast | 2.4 | Notifications |
| Lucide React | 0.390 | Icons |

### Backend
| Library | Version | Purpose |
|---|---|---|
| FastAPI | 0.111 | API framework |
| SQLAlchemy | 2.0 | ORM |
| Pydantic v2 | 2.7 | Validation |
| Uvicorn | 0.29 | ASGI server |
| psycopg2-binary | 2.9 | PostgreSQL driver |
| python-dotenv | 1.0 | Environment config |

### Database
- **PostgreSQL** (production via Render)
- **SQLite** (local development, auto-created, no setup needed)

### Deployment
- **Frontend** → Vercel
- **Backend** → Render
- **Database** → Render PostgreSQL (free tier)

---

## Project Structure

```
hrms-lite/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   └── database.py        # SQLAlchemy engine, session, Base
│   │   ├── models/
│   │   │   ├── employee.py        # Employee ORM model
│   │   │   └── attendance.py      # Attendance ORM model
│   │   ├── routers/
│   │   │   ├── employees.py       # CRUD + attendance stats per employee
│   │   │   ├── attendance.py      # Mark, list, filter, delete attendance
│   │   │   └── dashboard.py       # Summary KPIs and department breakdown
│   │   ├── schemas/
│   │   │   ├── employee.py        # Pydantic schemas for employees
│   │   │   └── attendance.py      # Pydantic schemas for attendance
│   │   └── main.py                # FastAPI app, CORS, router registration
│   ├── requirements.txt
│   ├── render.yaml                # Render deployment config
│   └── check_db.py                # Debug script to inspect DB contents
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── client.js          # Axios instance with error interceptor
    │   │   ├── employees.js       # Employee API calls
    │   │   ├── attendance.js      # Attendance API calls
    │   │   └── dashboard.js       # Dashboard API calls
    │   ├── components/
    │   │   ├── Layout.jsx         # Sidebar + topbar shell
    │   │   └── ui.jsx             # Spinner, Modal, Avatar, StatusBadge, etc.
    │   ├── pages/
    │   │   ├── Dashboard.jsx      # KPI cards, department chart, today summary
    │   │   ├── Employees.jsx      # Employee list, search, add, delete
    │   │   ├── Attendance.jsx     # Attendance records, mark, filter, delete
    │   │   └── EmployeeDetail.jsx # Individual employee profile + history
    │   ├── App.jsx                # Router setup
    │   ├── main.jsx               # React entry point
    │   └── index.css              # Custom design system (CSS variables)
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## API Reference

### Employees
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/employees` | List all employees with attendance stats |
| `POST` | `/api/v1/employees` | Create a new employee |
| `GET` | `/api/v1/employees/{id}` | Get single employee with stats |
| `DELETE` | `/api/v1/employees/{id}` | Delete employee and all their attendance |

### Attendance
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/attendance` | List records (filter by `employee_id`, `date_from`, `date_to`) |
| `POST` | `/api/v1/attendance` | Mark attendance for an employee |
| `PUT` | `/api/v1/attendance/{id}` | Update attendance status |
| `DELETE` | `/api/v1/attendance/{id}` | Delete a record |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/dashboard/summary` | KPIs: total employees, today present/absent/unmarked, departments |

---

## Local Development

### Prerequisites
- Python 3.11+
- Node.js 18+
- Git

### 1. Clone
```bash
git clone https://github.com/your-username/hrms-lite.git
cd hrms-lite
```

### 2. Backend
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Start server (SQLite used automatically, no DB setup needed)
uvicorn app.main:app --reload --port 8000
```

API runs at: `http://localhost:8000`
Swagger docs: `http://localhost:8000/docs`

### 3. Frontend
```bash
cd frontend

npm install

# Create .env file
echo "VITE_API_URL=http://localhost:8000/api/v1" > .env

npm run dev
```

Frontend runs at: `http://localhost:3000`

---

## Deployment

### Backend → Render

1. Push repo to GitHub
2. [render.com](https://render.com) → **New → PostgreSQL** → Free tier → Create → copy **Internal Database URL**
3. **New → Web Service** → connect repo
4. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variable: `DATABASE_URL` → paste the PostgreSQL URL from step 2
6. Deploy

### Frontend → Vercel

1. [vercel.com](https://vercel.com) → **New Project** → import repo
2. Configure:
   - **Root Directory:** `frontend`
   - **Framework:** Vite
3. Add environment variable: `VITE_API_URL` → `https://your-render-app.onrender.com/api/v1`
4. Deploy

---

## Known Limitations

- Single admin user — no authentication or role-based access
- Attendance cannot be marked for future dates (enforced server-side)
- One attendance record per employee per day (duplicate returns 409)
- Render free tier spins down after 15 min inactivity — first request may take ~30s to wake
- Leave management, payroll, and advanced HR features are out of scope
# HRMS Lite — Human Resource Management System

A clean, production-ready Lightweight HRMS web application for managing employees and tracking daily attendance.

🔗 **Live App**: _Deploy and fill in after deployment_  
🔗 **Backend API**: _Deploy and fill in after deployment_  
📦 **GitHub**: https://github.com/shrivastavanolo/hrms-lite

---

## Screenshots

A refined, dark-sidebar professional dashboard featuring:
- Dashboard overview with KPI cards and department breakdown
- Employee list with search, attendance stats, and quick actions
- Attendance management with date/employee filtering
- Employee detail page with full attendance history

---

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | React 18 + Vite, React Router v6  |
| Styling     | Vanilla CSS (custom design system) |
| Backend     | FastAPI (Python 3.11+)            |
| Database    | PostgreSQL (SQLite for local dev) |
| ORM         | SQLAlchemy 2.0                    |
| Validation  | Pydantic v2                       |
| Deployment  | Vercel (frontend) + Render (backend) |

---

## Features

### Core
- ✅ Add, list, and delete employees (ID, name, email, department)
- ✅ Mark attendance per employee (Present / Absent)
- ✅ View all attendance records with filtering

### Bonus
- ✅ Dashboard with summary KPIs (total employees, today's present/absent/unmarked)
- ✅ Department distribution bar chart
- ✅ Total present days per employee with progress bar
- ✅ Filter attendance by employee and date range
- ✅ Employee detail page with full attendance history

---

## Local Development

### Prerequisites
- Python 3.11+
- Node.js 18+
- (Optional) PostgreSQL — SQLite is used by default

### 1. Clone the repo
```bash
git clone https://github.com/your-username/hrms-lite.git
cd hrms-lite
```

### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment (optional — SQLite used by default)
cp .env.example .env
# Edit .env to set DATABASE_URL if using PostgreSQL

# Start the server
uvicorn app.main:app --reload --port 8000
```

API will be running at: `http://localhost:8000`  
Swagger docs: `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000/api/v1 for local dev

# Start dev server
npm run dev
```

Frontend will be at: `http://localhost:3000`

---

## API Reference

### Employees
| Method | Endpoint                  | Description         |
|--------|---------------------------|---------------------|
| GET    | /api/v1/employees         | List all employees  |
| POST   | /api/v1/employees         | Create employee     |
| GET    | /api/v1/employees/{id}    | Get employee detail |
| DELETE | /api/v1/employees/{id}    | Delete employee     |

### Attendance
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/v1/attendance          | List (filterable)        |
| POST   | /api/v1/attendance          | Mark attendance          |
| PUT    | /api/v1/attendance/{id}     | Update record            |
| DELETE | /api/v1/attendance/{id}     | Delete record            |

### Dashboard
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/v1/dashboard/summary   | Summary stats            |

---

## Deployment

### Backend → Render
1. Push code to GitHub
2. Create new **Web Service** on [Render](https://render.com)
3. Set **Build Command**: `pip install -r requirements.txt`
4. Set **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variable: `DATABASE_URL` → your PostgreSQL connection string
6. Render can provision a free PostgreSQL database automatically using `render.yaml`

### Frontend → Vercel
1. Import GitHub repo on [Vercel](https://vercel.com)
2. Set **Root Directory** to `frontend`
3. Set environment variable: `VITE_API_URL` → your Render backend URL + `/api/v1`
4. Deploy

---

## Assumptions & Limitations

- Single admin user — no authentication/authorization
- Attendance cannot be marked for future dates (server-side validation)
- One attendance record per employee per day (duplicates rejected with 409)
- Employee ID is user-defined (not auto-generated) for flexibility
- SQLite is used locally; PostgreSQL is recommended for production
- Leave management, payroll, and role-based access are out of scope

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(typeof message === 'string' ? message : JSON.stringify(message)))
  }
)

// ─── Employees ────────────────────────────────────────────────────────────────
export const getEmployees = () => api.get('/api/employees/').then((r) => r.data)
export const getEmployee = (id) => api.get(`/api/employees/${id}`).then((r) => r.data)
export const createEmployee = (data) => api.post('/api/employees/', data).then((r) => r.data)
export const deleteEmployee = (id) => api.delete(`/api/employees/${id}`)
export const getDashboard = () => api.get('/api/employees/dashboard').then((r) => r.data)

// ─── Attendance ───────────────────────────────────────────────────────────────
export const getAttendance = (params) => api.get('/api/attendance/', { params }).then((r) => r.data)
export const getEmployeeAttendance = (empId, params) =>
  api.get(`/api/attendance/${empId}`, { params }).then((r) => r.data)
export const markAttendance = (data) => api.post('/api/attendance/', data).then((r) => r.data)

export default api

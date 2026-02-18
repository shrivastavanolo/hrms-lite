import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const detail = err.response?.data?.detail

    let msg
    if (!detail) {
      msg = err.message || 'Something went wrong'
    } else if (typeof detail === 'string') {
      // e.g. "Employee with ID 'x' already exists"
      msg = detail
    } else if (Array.isArray(detail)) {
      // FastAPI/Pydantic validation errors — array of {loc, msg, type}
      msg = detail.map((e) => e.msg.replace('Value error, ', '')).join(', ')
    } else {
      msg = JSON.stringify(detail)
    }

    return Promise.reject(new Error(msg))
  }
)

export default client
import { useState } from 'react'
import Modal from './Modal.jsx'
import { createEmployee } from '../utils/api.js'

const DEPARTMENTS = [
  'Engineering', 'Product', 'Design', 'Marketing',
  'Sales', 'Finance', 'Human Resources', 'Operations', 'Legal', 'Other'
]

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

const initialForm = { employee_id: '', full_name: '', email: '', department: '' }

export default function AddEmployeeModal({ onClose, onSuccess }) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.employee_id.trim()) e.employee_id = 'Required'
    if (!form.full_name.trim()) e.full_name = 'Required'
    if (!form.email.trim()) {
      e.email = 'Required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Invalid email address'
    }
    if (!form.department) e.department = 'Required'
    return e
  }

  const handleChange = (field) => (e) => {
    setForm((p) => ({ ...p, [field]: e.target.value }))
    setErrors((p) => ({ ...p, [field]: '' }))
    setApiError('')
  }

  const handleSubmit = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }

    setLoading(true)
    try {
      const emp = await createEmployee(form)
      onSuccess(emp)
    } catch (err) {
      setApiError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title="Add New Employee"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <span className="spinner" /> : <PlusIcon />}
            Add Employee
          </button>
        </>
      }
    >
      {apiError && (
        <div className="error-banner">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
          {apiError}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="emp-id">Employee ID</label>
          <input
            id="emp-id"
            placeholder="e.g. EMP-001"
            value={form.employee_id}
            onChange={handleChange('employee_id')}
          />
          {errors.employee_id && <span className="field-error">{errors.employee_id}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="full-name">Full Name</label>
          <input
            id="full-name"
            placeholder="Jane Smith"
            value={form.full_name}
            onChange={handleChange('full_name')}
          />
          {errors.full_name && <span className="field-error">{errors.full_name}</span>}
        </div>

        <div className="form-group full">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="jane.smith@company.com"
            value={form.email}
            onChange={handleChange('email')}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-group full">
          <label htmlFor="dept">Department</label>
          <select
            id="dept"
            value={form.department}
            onChange={handleChange('department')}
          >
            <option value="">Select department...</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {errors.department && <span className="field-error">{errors.department}</span>}
        </div>
      </div>
    </Modal>
  )
}

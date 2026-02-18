import { useState } from 'react'
import Modal from './Modal.jsx'
import { markAttendance } from '../utils/api.js'

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
)

export default function MarkAttendanceModal({ employees, onClose, onSuccess, prefillEmployee }) {
  const today = new Date().toISOString().split('T')[0]
  const [form, setForm] = useState({
    employee_id: prefillEmployee || '',
    date: today,
    status: 'Present',
  })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.employee_id) e.employee_id = 'Required'
    if (!form.date) e.date = 'Required'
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
      const rec = await markAttendance(form)
      onSuccess(rec)
    } catch (err) {
      setApiError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title="Mark Attendance"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <span className="spinner" /> : <CheckIcon />}
            Save Attendance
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
        <div className="form-group full">
          <label htmlFor="att-employee">Employee</label>
          <select
            id="att-employee"
            value={form.employee_id}
            onChange={handleChange('employee_id')}
            disabled={!!prefillEmployee}
          >
            <option value="">Select employee...</option>
            {employees.map((e) => (
              <option key={e.employee_id} value={e.employee_id}>
                {e.full_name} ({e.employee_id})
              </option>
            ))}
          </select>
          {errors.employee_id && <span className="field-error">{errors.employee_id}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="att-date">Date</label>
          <input
            id="att-date"
            type="date"
            value={form.date}
            max={today}
            onChange={handleChange('date')}
          />
          {errors.date && <span className="field-error">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="att-status">Status</label>
          <select id="att-status" value={form.status} onChange={handleChange('status')}>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
          </select>
        </div>
      </div>

      <p style={{ marginTop: '16px', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
        Note: Marking attendance for an existing date will update the record.
      </p>
    </Modal>
  )
}

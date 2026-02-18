import { useEffect, useState, useCallback } from 'react'
import { toast } from 'react-hot-toast'
import { Plus, Search, CalendarCheck, Filter, Trash2 } from 'lucide-react'
import { getAttendance, markAttendance, deleteAttendance } from '../api/attendance'
import { getEmployees } from '../api/employees'
import { LoadingState, EmptyState, ErrorBanner, Modal, StatusBadge, Avatar, ConfirmDelete } from '../components/ui'

export default function Attendance() {
  const [records, setRecords] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showMark, setShowMark] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [filters, setFilters] = useState({ employee_id: '', date_from: '', date_to: '' })

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    const params = {}
    if (filters.employee_id) params.employee_id = filters.employee_id
    if (filters.date_from) params.date_from = filters.date_from
    if (filters.date_to) params.date_to = filters.date_to
    Promise.all([getAttendance(params), getEmployees()])
      .then(([att, emp]) => { setRecords(att); setEmployees(emp) })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteAttendance(deleteTarget.id)
      toast.success('Attendance record deleted')
      setDeleteTarget(null)
      load()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setDeleting(false)
    }
  }

  const setFilter = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <ErrorBanner message={error} />

      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 12 }}>
          <span className="card-title">
            Attendance Records <span style={{ fontWeight: 400, color: 'var(--ink-muted)', fontSize: 14 }}>({records.length})</span>
          </span>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <select className="form-control" style={{ width: 180, padding: '8px 12px', fontSize: 13 }} value={filters.employee_id} onChange={setFilter('employee_id')}>
                <option value="">All Employees</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.full_name}</option>)}
              </select>
              <input type="date" className="form-control" style={{ width: 150, padding: '8px 12px', fontSize: 13 }} value={filters.date_from} onChange={setFilter('date_from')} />
              <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>to</span>
              <input type="date" className="form-control" style={{ width: 150, padding: '8px 12px', fontSize: 13 }} value={filters.date_to} onChange={setFilter('date_to')} />
              {(filters.employee_id || filters.date_from || filters.date_to) && (
                <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ employee_id: '', date_from: '', date_to: '' })}>
                  Clear
                </button>
              )}
            </div>
            <button className="btn btn-primary" onClick={() => setShowMark(true)} disabled={!employees.length}>
              <Plus size={16} /> Mark Attendance
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingState text="Loading attendance records..." />
        ) : records.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No attendance records"
            description="Start marking attendance for your employees."
            action={employees.length > 0 && (
              <button className="btn btn-primary" onClick={() => setShowMark(true)}>
                <Plus size={16} /> Mark Attendance
              </button>
            )}
          />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Day</th>
                  <th>Status</th>
                  <th>Recorded At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec, i) => {
                  const emp = employees.find((e) => e.id === rec.employee_id)
                  const dateObj = new Date(rec.date + 'T00:00:00')
                  return (
                    <tr key={rec.id} className="animate-fade" style={{ animationDelay: `${i * 20}ms` }}>
                      <td>
                        <div className="employee-cell">
                          <Avatar name={rec.employee_name || '?'} size="sm" />
                          <div>
                            <div style={{ fontWeight: 500, fontSize: 14 }}>{rec.employee_name}</div>
                            <div style={{ fontSize: 12, color: 'var(--ink-muted)', fontFamily: 'monospace' }}>{rec.employee_id}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500 }}>
                        {dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td style={{ color: 'var(--ink-muted)', fontSize: 13 }}>
                        {dateObj.toLocaleDateString('en-US', { weekday: 'long' })}
                      </td>
                      <td><StatusBadge status={rec.status} /></td>
                      <td style={{ color: 'var(--ink-muted)', fontSize: 12 }}>
                        {new Date(rec.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteTarget(rec)} title="Delete record">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <MarkAttendanceModal
        isOpen={showMark}
        onClose={() => setShowMark(false)}
        employees={employees}
        onMarked={() => { setShowMark(false); load() }}
      />

      <ConfirmDelete
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        name="this attendance record"
      />
    </div>
  )
}

function MarkAttendanceModal({ isOpen, onClose, employees, onMarked }) {
  const today = new Date().toISOString().split('T')[0]
  const [form, setForm] = useState({ employee_id: '', date: today, status: 'Present' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.employee_id) e.employee_id = 'Please select an employee'
    if (!form.date) e.date = 'Date is required'
    return e
  }

  const handleSubmit = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setSubmitting(true)
    try {
      await markAttendance(form)
      const emp = employees.find((x) => x.id === form.employee_id)
      toast.success(`Attendance marked for ${emp?.full_name}`)
      setForm({ employee_id: '', date: today, status: 'Present' })
      setErrors({})
      onMarked()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })) }

  if (!isOpen) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Mark Attendance"
      subtitle="Record attendance for an employee."
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={submitting}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Saving...' : <><CalendarCheck size={15} /> Save Record</>}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="form-group">
          <label>Employee *</label>
          <select className={`form-control${errors.employee_id ? ' error' : ''}`} value={form.employee_id} onChange={set('employee_id')}>
            <option value="">Select employee</option>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.full_name} ({e.id})</option>)}
          </select>
          {errors.employee_id && <span className="field-error">{errors.employee_id}</span>}
        </div>
        <div className="form-grid">
          <div className="form-group">
            <label>Date *</label>
            <input type="date" className={`form-control${errors.date ? ' error' : ''}`} value={form.date} max={today} onChange={set('date')} />
            {errors.date && <span className="field-error">{errors.date}</span>}
          </div>
          <div className="form-group">
            <label>Status *</label>
            <select className="form-control" value={form.status} onChange={set('status')}>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
        </div>
      </div>
    </Modal>
  )
}

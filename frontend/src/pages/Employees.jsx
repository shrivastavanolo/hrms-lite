import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { Plus, Search, Users, Trash2, Eye, Mail, Building2 } from 'lucide-react'
import { getEmployees, createEmployee, deleteEmployee } from '../api/employees'
import { LoadingState, EmptyState, ErrorBanner, Modal, ConfirmDelete, Avatar, Pagination } from '../components/ui'

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Customer Support']
const LIMIT = 10

export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()

  const load = useCallback((p = 0) => {
    setLoading(true)
    setError(null)
    getEmployees({ skip: p * LIMIT, limit: LIMIT })
      .then((data) => {
        setEmployees(data)
        // Estimate total: if full page returned, there may be more
        if (data.length < LIMIT) setTotal(p * LIMIT + data.length)
        else setTotal((p + 1) * LIMIT + 1)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load(page) }, [page, load])

  const handlePageChange = (newPage) => {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteEmployee(deleteTarget.id)
      toast.success(`${deleteTarget.full_name} deleted successfully`)
      setDeleteTarget(null)
      const newPage = employees.length === 1 && page > 0 ? page - 1 : page
      setPage(newPage)
      load(newPage)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setDeleting(false)
    }
  }

  const filtered = employees.filter((e) =>
    e.full_name.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase()) ||
    e.id.toLowerCase().includes(search.toLowerCase()) ||
    e.department.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <ErrorBanner message={error} />
      <div className="card">
        <div className="card-header">
          <span className="card-title">
            All Employees <span style={{ fontWeight: 400, color: 'var(--ink-muted)', fontSize: 14 }}>({total})</span>
          </span>
          <div className="filter-bar">
            <div className="search-wrap">
              <Search className="search-icon" />
              <input
                className="search-input"
                placeholder="Search employees..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0) }}
              />
            </div>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={16} /> Add Employee
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingState text="Loading employees..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={search ? 'No matching employees' : 'No employees yet'}
            description={search ? 'Try a different search term.' : 'Add your first employee to get started.'}
            action={!search && (
              <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
                <Plus size={16} /> Add Employee
              </button>
            )}
          />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>ID</th>
                  <th>Department</th>
                  <th>Attendance</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp, i) => (
                  <tr key={emp.id} style={{ animationDelay: `${i * 30}ms` }} className="animate-fade">
                    <td>
                      <div className="employee-cell">
                        <Avatar name={emp.full_name} />
                        <div className="employee-info">
                          <div className="name">{emp.full_name}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--ink-muted)' }}>
                            <Mail size={11} /> {emp.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><code style={{ fontSize: 12, background: 'var(--surface)', padding: '2px 7px', borderRadius: 4 }}>{emp.id}</code></td>
                    <td>
                      <span className="badge badge-dept">
                        <Building2 size={11} /> {emp.department}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ minWidth: 80 }}>
                          <div className="progress">
                            <div className="progress-fill" style={{ width: emp.total_days ? `${Math.round((emp.total_present / emp.total_days) * 100)}%` : '0%' }} />
                          </div>
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                          {emp.total_present} / {emp.total_days} days
                        </span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--ink-muted)', fontSize: 13 }}>
                      {new Date(emp.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm btn-icon" onClick={() => navigate(`/employees/${emp.id}`)} title="View details">
                          <Eye size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setDeleteTarget(emp)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={page} limit={LIMIT} total={total} onChange={handlePageChange} />
          </div>
        )}
      </div>

      <AddEmployeeModal
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        onCreated={() => { setShowAdd(false); setPage(0); load(0) }}
      />
      <ConfirmDelete
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        name={deleteTarget?.full_name}
      />
    </div>
  )
}

function AddEmployeeModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState({ id: '', full_name: '', email: '', department: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.id.trim()) e.id = 'Employee ID is required'
    if (!form.full_name.trim()) e.full_name = 'Full name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.department) e.department = 'Department is required'
    return e
  }

  const handleSubmit = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setSubmitting(true)
    try {
      await createEmployee({ ...form, id: form.id.trim() })
      toast.success(`${form.full_name} added successfully!`)
      setForm({ id: '', full_name: '', email: '', department: '' })
      setErrors({})
      onCreated()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: undefined }))
  }

  if (!isOpen) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Employee"
      subtitle="Fill in the details below to register a new employee."
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={submitting}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Adding...' : <><Plus size={15} /> Add Employee</>}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="form-grid">
          <div className="form-group">
            <label>Employee ID *</label>
            <input className={`form-control${errors.id ? ' error' : ''}`} placeholder="e.g. EMP001" value={form.id} onChange={set('id')} />
            {errors.id && <span className="field-error">{errors.id}</span>}
          </div>
          <div className="form-group">
            <label>Department *</label>
            <select className={`form-control${errors.department ? ' error' : ''}`} value={form.department} onChange={set('department')}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            {errors.department && <span className="field-error">{errors.department}</span>}
          </div>
        </div>
        <div className="form-group">
          <label>Full Name *</label>
          <input className={`form-control${errors.full_name ? ' error' : ''}`} placeholder="e.g. Sarah Johnson" value={form.full_name} onChange={set('full_name')} />
          {errors.full_name && <span className="field-error">{errors.full_name}</span>}
        </div>
        <div className="form-group">
          <label>Email Address *</label>
          <input type="email" className={`form-control${errors.email ? ' error' : ''}`} placeholder="e.g. sarah@company.com" value={form.email} onChange={set('email')} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
      </div>
    </Modal>
  )
}
import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { ArrowLeft, Mail, Building2, CalendarCheck, Hash } from 'lucide-react'
import { getEmployee, deleteEmployee } from '../api/employees'
import { getAttendance } from '../api/attendance'
import { LoadingState, ErrorBanner, Avatar, StatusBadge, EmptyState, ConfirmDelete } from '../components/ui'

export default function EmployeeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [emp, setEmp] = useState(null)
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    Promise.all([getEmployee(id), getAttendance({ employee_id: id })])
      .then(([e, att]) => { setEmp(e); setRecords(att) })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteEmployee(id)
      toast.success(`${emp.full_name} deleted`)
      navigate('/employees')
    } catch (e) {
      toast.error(e.message)
      setDeleting(false)
      setShowDelete(false)
    }
  }

  if (loading) return <LoadingState text="Loading employee..." />
  if (error) return <ErrorBanner message={error} />
  if (!emp) return null

  const attendanceRate = emp.total_days ? Math.round((emp.total_present / emp.total_days) * 100) : 0

  return (
    <div>
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }} onClick={() => navigate('/employees')}>
        <ArrowLeft size={15} /> Back to Employees
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20 }}>
        {/* Left: Profile card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                <div style={{ width: 72, height: 72 }}>
                  <Avatar name={emp.full_name} />
                </div>
              </div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20, marginBottom: 4 }}>{emp.full_name}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginBottom: 16 }}>{emp.email}</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
                <span className="badge badge-dept"><Building2 size={11} /> {emp.department}</span>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)', background: 'var(--surface)', padding: '4px 10px', borderRadius: 20, fontFamily: 'monospace' }}>{emp.id}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 20 }}>
                <StatMini label="Total Days" value={emp.total_days} />
                <StatMini label="Present" value={emp.total_present} color="var(--success)" />
                <StatMini label="Absent" value={emp.total_absent} color="var(--danger)" />
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: 'var(--ink-muted)' }}>Attendance Rate</span>
                  <span style={{ fontWeight: 600, color: attendanceRate >= 80 ? 'var(--success)' : attendanceRate >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
                    {attendanceRate}%
                  </span>
                </div>
                <div className="progress">
                  <div className="progress-fill" style={{
                    width: `${attendanceRate}%`,
                    background: attendanceRate >= 80 ? 'var(--success)' : attendanceRate >= 60 ? 'var(--warning)' : 'var(--danger)'
                  }} />
                </div>
              </div>

              <button className="btn btn-danger" style={{ width: '100%' }} onClick={() => setShowDelete(true)}>
                Delete Employee
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 14 }}>Details</div>
              <InfoRow icon={Hash} label="Employee ID" value={emp.id} mono />
              <InfoRow icon={Mail} label="Email" value={emp.email} />
              <InfoRow icon={Building2} label="Department" value={emp.department} />
              <InfoRow icon={CalendarCheck} label="Joined" value={new Date(emp.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} />
            </div>
          </div>
        </div>

        {/* Right: Attendance history */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Attendance History</span>
            <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{records.length} records</span>
          </div>
          {records.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="No attendance records" description="No attendance has been recorded for this employee yet." />
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Day</th>
                    <th>Status</th>
                    <th>Recorded</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => {
                    const d = new Date(r.attendance_date + 'T00:00:00')
                    return (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 500 }}>{d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                        <td style={{ color: 'var(--ink-muted)', fontSize: 13 }}>{d.toLocaleDateString('en-US', { weekday: 'long' })}</td>
                        <td><StatusBadge status={r.status} /></td>
                        <td style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                          {new Date(r.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmDelete isOpen={showDelete} onClose={() => setShowDelete(false)} onConfirm={handleDelete} loading={deleting} name={emp.full_name} />
    </div>
  )
}

function StatMini({ label, value, color }) {
  return (
    <div style={{ background: 'var(--surface)', borderRadius: 8, padding: '10px 8px', textAlign: 'center' }}>
      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 22, color: color || 'var(--ink)' }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>{label}</div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value, mono }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid var(--surface)' }}>
      <div style={{ width: 30, height: 30, background: 'var(--surface-2)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)', flexShrink: 0 }}>
        <Icon size={14} />
      </div>
      <div>
        <div style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.6px' }}>{label}</div>
        <div style={{ fontSize: 13, color: 'var(--ink)', fontFamily: mono ? 'monospace' : undefined }}>{value}</div>
      </div>
    </div>
  )
}

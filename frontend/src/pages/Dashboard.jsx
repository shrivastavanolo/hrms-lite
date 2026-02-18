import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, CalendarCheck, CalendarX, Clock, TrendingUp } from 'lucide-react'
import { getDashboardSummary } from '../api/dashboard'
import { LoadingState, ErrorBanner } from '../components/ui'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    getDashboardSummary()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingState text="Loading dashboard..." />

  return (
    <div>
      <ErrorBanner message={error} />
      <div className="stats-grid">
        <StatCard color="blue" icon={Users} label="Total Employees" value={data?.total_employees ?? 0} meta="Registered in the system" onClick={() => navigate('/employees')} />
        <StatCard color="green" icon={CalendarCheck} label="Present Today" value={data?.today_present ?? 0} meta={`of ${data?.total_employees ?? 0} employees`} />
        <StatCard color="red" icon={CalendarX} label="Absent Today" value={data?.today_absent ?? 0} meta={`of ${data?.total_employees ?? 0} employees`} />
        <StatCard color="amber" icon={Clock} label="Not Marked" value={data?.today_unmarked ?? 0} meta="Attendance pending" onClick={() => navigate('/attendance')} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Employees by Department</span>
            <TrendingUp size={16} style={{ color: 'var(--ink-muted)' }} />
          </div>
          <div className="card-body">
            {!data?.departments?.length ? (
              <p style={{ fontSize: 14, color: 'var(--ink-muted)', textAlign: 'center', padding: '16px 0' }}>No departments found</p>
            ) : (
              <div className="dept-bars">
                {data.departments.map((d) => {
                  const pct = data.total_employees ? Math.round((d.count / data.total_employees) * 100) : 0
                  return (
                    <div key={d.name} className="dept-bar-item">
                      <span className="dept-bar-label">{d.name}</span>
                      <div className="dept-bar-track"><div className="dept-bar-fill" style={{ width: `${pct}%` }} /></div>
                      <span className="dept-bar-count">{d.count}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Today's Summary</span>
            <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{data?.today}</span>
          </div>
          <div className="card-body">
            {!data?.total_employees ? (
              <p style={{ fontSize: 14, color: 'var(--ink-muted)', textAlign: 'center', padding: '16px 0' }}>No employees in the system</p>
            ) : (
              <>
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                    <span style={{ color: 'var(--ink-muted)' }}>Attendance Rate</span>
                    <span style={{ fontWeight: 600, color: 'var(--success)' }}>
                      {Math.round((data.today_present / data.total_employees) * 100)}%
                    </span>
                  </div>
                  <div className="progress">
                    <div className="progress-fill" style={{ width: `${Math.round((data.today_present / data.total_employees) * 100)}%` }} />
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <SummaryRow label="Marked Present" value={data.today_present} color="var(--success)" />
                  <SummaryRow label="Marked Absent" value={data.today_absent} color="var(--danger)" />
                  <SummaryRow label="Not Yet Marked" value={data.today_unmarked} color="var(--warning)" />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ color, icon: Icon, label, value, meta, onClick }) {
  return (
    <div className={`stat-card ${color}`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-meta">{meta}</div>
      <Icon className="stat-icon" />
    </div>
  )
}

function SummaryRow({ label, value, color }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
        <span style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>{label}</span>
      </div>
      <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)', fontFamily: 'Syne, sans-serif' }}>{value}</span>
    </div>
  )
}

import { X, AlertTriangle, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'

// ── Spinner ───────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <div style={{
      width: size, height: size,
      border: '2px solid var(--border)',
      borderTopColor: 'var(--accent)',
      borderRadius: '50%',
      animation: 'spin 0.6s linear infinite',
      flexShrink: 0,
    }} />
  )
}

// ── Loading State ─────────────────────────────────────────
export function LoadingState({ text = 'Loading…' }) {
  return (
    <div className="loading-overlay">
      <Spinner />
      <span>{text}</span>
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={26} /></div>
      <div className="empty-title">{title}</div>
      <p className="empty-desc">{description}</p>
      {action}
    </div>
  )
}

// ── Error Banner ──────────────────────────────────────────
export function ErrorBanner({ message }) {
  if (!message) return null
  return (
    <div className="error-banner">
      <AlertTriangle size={16} style={{ flexShrink: 0 }} />
      {message}
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, subtitle, children, footer }) {
  if (!isOpen) return null
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">{title}</div>
            {subtitle && <div className="modal-subtitle">{subtitle}</div>}
          </div>
          <button className="modal-close" onClick={onClose}><X size={14} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

// ── Confirm Delete ────────────────────────────────────────
export function ConfirmDelete({ isOpen, onClose, onConfirm, loading, name }) {
  if (!isOpen) return null
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal confirm-modal">
        <div className="modal-body" style={{ paddingBottom: 0 }}>
          <div className="confirm-icon"><Trash2 size={22} /></div>
          <div className="modal-title" style={{ marginBottom: 8 }}>Delete {name}?</div>
          <p style={{ fontSize: 14, color: 'var(--ink-muted)', lineHeight: 1.6 }}>
            This action cannot be undone. All attendance records for this employee will also be permanently deleted.
          </p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <Spinner size={14} /> : <Trash2 size={14} />}
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Avatar ────────────────────────────────────────────────
const AVATAR_COLORS = [
  ['#dbeafe', '#1d4ed8'], ['#dcfce7', '#15803d'], ['#fce7f3', '#9d174d'],
  ['#fef3c7', '#92400e'], ['#ede9fe', '#6d28d9'], ['#ffedd5', '#c2410c'],
  ['#e0f2fe', '#0369a1'], ['#f0fdf4', '#166534'],
]

export function Avatar({ name, size = 'md' }) {
  const initials = name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  const [bg, color] = AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]
  return (
    <div className={`avatar${size === 'sm' ? ' avatar-sm' : ''}`} style={{ background: bg, color }}>
      {initials}
    </div>
  )
}

// ── Status Badge ──────────────────────────────────────────
export function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status === 'Present' ? 'present' : 'absent'}`}>
      <span className="badge-dot" />
      {status}
    </span>
  )
}

// ── Pagination ────────────────────────────────────────────
// page is 0-indexed, limit is records per page, total is total record count
export function Pagination({ page, limit, total, onChange }) {
  const totalPages = Math.ceil(total / limit)
  if (totalPages <= 1) return null

  const from = page * limit + 1
  const to = Math.min((page + 1) * limit, total)

  // Show pages around current: always first, last, and ±2 around current
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i)
    .filter(i => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 2)

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 20px', borderTop: '1px solid var(--border)',
      fontSize: 13, color: 'var(--ink-muted)',
    }}>
      <span>
        Showing <strong style={{ color: 'var(--ink)' }}>{from}–{to}</strong> of{' '}
        <strong style={{ color: 'var(--ink)' }}>{total}</strong>
      </span>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <button
          className="btn btn-ghost btn-sm btn-icon"
          onClick={() => onChange(page - 1)}
          disabled={page === 0}
        >
          <ChevronLeft size={15} />
        </button>

        {pageNumbers.map((i, idx) => (
          <>
            {idx > 0 && pageNumbers[idx] - pageNumbers[idx - 1] > 1 && (
              <span key={`ellipsis-${i}`} style={{ padding: '0 4px', color: 'var(--ink-faint)' }}>…</span>
            )}
            <button
              key={i}
              className="btn btn-sm"
              style={{
                minWidth: 32,
                background: i === page ? 'var(--accent)' : 'transparent',
                color: i === page ? 'white' : 'var(--ink-muted)',
                border: i === page ? 'none' : '1px solid var(--border)',
              }}
              onClick={() => onChange(i)}
            >
              {i + 1}
            </button>
          </>
        ))}

        <button
          className="btn btn-ghost btn-sm btn-icon"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages - 1}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
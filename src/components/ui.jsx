import { useEffect, useId } from 'react'
import { X, Loader2, AlertTriangle, Inbox, Check } from 'lucide-react'

export const initials = (p) => {
  if (!p) return 'VP'
  const a = (p.first_name || p.name || '').trim()
  const b = (p.last_name || '').trim()
  return `${a.charAt(0)}${b.charAt(0) || (a.charAt(1) || '')}`.toUpperCase() || 'VP'
}
export const fullName = (p) => p ? `${p.first_name || ''} ${p.last_name || ''}`.trim() || p.email || 'Atleta' : 'Atleta'

export function Avatar({ profile, size = 'md', className = '' }) {
  return (
    <div className={`vp-avatar ${size === 'lg' ? 'vp-avatar-lg' : ''} ${className}`} aria-hidden="true">
      {initials(profile)}
    </div>
  )
}

export function Card({ children, className = '', as: Tag = 'div', ...rest }) {
  return <Tag className={`vp-card ${className}`} {...rest}>{children}</Tag>
}

export function PageHeader({ eyebrow, title, subtitle, actions, icon: Icon }) {
  return (
    <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
      <div className="d-flex gap-3 align-items-start">
        {Icon && <div className="vp-kpi-icon" style={{ width: 46, height: 46 }}><Icon size={22} /></div>}
        <div>
          {eyebrow && <div className="vp-eyebrow mb-2">{eyebrow}</div>}
          <h1 className="h3 mb-1">{title}</h1>
          {subtitle && <p className="text-muted-2 mb-0" style={{ maxWidth: 720 }}>{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="d-flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Kpi({ label, value, hint, icon: Icon, tone = 'blue', suffix }) {
  return (
    <Card className="vp-card-pad h-100">
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div className="vp-kpi">
          <span className="vp-eyebrow">{label}</span>
          <div className="vp-kpi-value vp-mono">
            {value}{suffix && <span className="fs-6 text-muted-2 ms-1">{suffix}</span>}
          </div>
        </div>
        {Icon && <div className={`vp-kpi-icon ${tone}`}><Icon size={19} /></div>}
      </div>
      {hint && <div className="small text-muted-2">{hint}</div>}
    </Card>
  )
}

export function Chip({ children, tone = '', className = '', icon: Icon }) {
  return (
    <span className={`vp-chip ${tone ? 'vp-chip-' + tone : ''} ${className}`}>
      {Icon && <Icon size={12} />}{children}
    </span>
  )
}

export function Loader({ label = 'Carregando…', center = true, py = 5 }) {
  return (
    <div className={`d-flex flex-column align-items-center justify-content-center gap-3 ${center ? 'w-100' : ''}`} style={{ padding: `${py}rem 0` }}>
      <Loader2 size={26} className="text-primary" style={{ animation: 'spin 1s linear infinite' }} />
      <span className="text-muted-2 small">{label}</span>
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  )
}

export function ErrorState({ message = 'Não foi possível carregar.', onRetry, compact }) {
  return (
    <div className={`vp-alert vp-alert-danger ${compact ? '' : 'my-3'}`} role="alert">
      <AlertTriangle size={18} className="flex-shrink-0 mt-1" />
      <div className="flex-grow-1">
        <div className="fw-semibold mb-1">Algo saiu do esperado</div>
        <div className="small opacity-75">{message}</div>
        {onRetry && <button className="btn btn-sm btn-vp-ghost mt-2" onClick={onRetry}>Tentar novamente</button>}
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, compact }) {
  return (
    <div className={`vp-empty ${compact ? 'py-4' : ''}`}>
      <div className="vp-empty-icon"><Icon size={26} /></div>
      <h3 className="h6 mb-2">{title}</h3>
      {description && <p className="text-muted-2 small mb-3" style={{ maxWidth: 420, margin: '0 auto' }}>{description}</p>}
      {action}
    </div>
  )
}

export function ProgressBar({ value = 0, label, right }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div>
      {(label || right) && (
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="small text-muted-2">{label}</span>
          <span className="small fw-semibold vp-mono">{right ?? `${v}%`}</span>
        </div>
      )}
      <div className="vp-progress" role="progressbar" aria-valuenow={v} aria-valuemin="0" aria-valuemax="100">
        <span style={{ width: `${v}%` }} />
      </div>
    </div>
  )
}

export function Modal({ open, onClose, title, subtitle, children, footer, size = '', icon: Icon }) {
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="vp-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby={id} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.() }}>
      <div className={`vp-modal ${size === 'lg' ? 'vp-modal-lg' : size === 'sm' ? 'vp-modal-sm' : ''}`}>
        <div className="vp-modal-head">
          {Icon && <div className="vp-kpi-icon"><Icon size={19} /></div>}
          <div className="flex-grow-1">
            <h2 className="h5 mb-1" id={id}>{title}</h2>
            {subtitle && <div className="small text-muted-2">{subtitle}</div>}
          </div>
          <button className="btn btn-sm btn-icon btn-vp-ghost" onClick={onClose} aria-label="Fechar"><X size={17} /></button>
        </div>
        <div className="vp-modal-body">{children}</div>
        {footer && <div className="vp-modal-head border-top border-bottom-0 justify-content-end">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirmar', danger, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} subtitle="Esta ação requer confirmação." size="sm"
      footer={<>
        <button className="btn btn-vp-ghost" onClick={onClose} disabled={loading}>Cancelar</button>
        <button className={`btn ${danger ? 'btn-vp-danger' : 'btn-vp'}`} onClick={onConfirm} disabled={loading}>{loading ? 'Processando…' : confirmLabel}</button>
      </>}>
      <p className="mb-0 text-muted-2" style={{ lineHeight: 1.65 }}>{message}</p>
    </Modal>
  )
}

export function ChoiceCard({ selected, onClick, icon: Icon, title, description, meta, check = true }) {
  return (
    <button type="button" className={`vp-choice ${selected ? 'selected' : ''}`} onClick={onClick} aria-pressed={selected}>
      {Icon && <div className="vp-kpi-icon flex-shrink-0"><Icon size={18} /></div>}
      <div className="flex-grow-1">
        <div className="fw-semibold mb-1">{title}</div>
        {description && <div className="small text-muted-2" style={{ lineHeight: 1.5 }}>{description}</div>}
        {meta && <div className="mt-2">{meta}</div>}
      </div>
      {check && <span className="vp-choice-check"><Check size={13} strokeWidth={3} /></span>}
    </button>
  )
}

export function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="d-flex justify-content-between align-items-end gap-3 mb-3">
      <div>
        <h2 className="h5 mb-1">{title}</h2>
        {subtitle && <div className="small text-muted-2">{subtitle}</div>}
      </div>
      {action}
    </div>
  )
}

export function Rating({ value = 0, onChange, max = 5, label }) {
  return (
    <div>
      {label && <div className="form-label">{label}</div>}
      <div className="d-flex gap-2" role="radiogroup" aria-label={label || 'Avaliação'}>
        {Array.from({ length: max }, (_, i) => i + 1).map(n => (
          <button key={n} type="button" role="radio" aria-checked={value === n}
            className={`btn btn-sm ${value >= n ? 'btn-vp' : 'btn-vp-ghost'}`}
            style={{ width: 40 }} onClick={() => onChange?.(n)}>{n}</button>
        ))}
      </div>
    </div>
  )
}

export function DataRow({ label, value, mono }) {
  return (
    <div className="d-flex justify-content-between gap-3 py-2 border-bottom" style={{ borderColor: 'var(--vp-line)' }}>
      <span className="small text-muted-2">{label}</span>
      <span className={`small fw-semibold text-end ${mono ? 'vp-mono' : ''}`}>{value ?? '—'}</span>
    </div>
  )
}

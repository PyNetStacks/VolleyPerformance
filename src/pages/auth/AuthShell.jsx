import { Link } from 'react-router-dom'
import { Trophy, ShieldCheck, LineChart, CheckCircle2 } from 'lucide-react'

export default function AuthShell({ title, subtitle, children, footer, wide }) {
  return (
    <div className="min-vh-100 d-flex">
      <aside className="d-none d-lg-flex flex-column justify-content-between p-5" style={{
        width: '42%', maxWidth: 520,
        background: 'linear-gradient(165deg,#14263D 0%,#101720 60%,#0c1118 100%)',
        borderRight: '1px solid var(--vp-line)'
      }}>
        <Link to="/" className="vp-brand p-0">
          <span className="vp-brand-mark"><Trophy size={20} /></span>
          <span>
            <span className="vp-brand-name d-block">VOLLEY</span>
            <span className="vp-brand-sub d-block">PERFORMANCE</span>
          </span>
        </Link>

        <div className="vp-grid-lines p-4 rounded-4" style={{ border: '1px solid var(--vp-line)' }}>
          <div className="vp-eyebrow mb-3">Método</div>
          <h2 className="vp-display fs-2 mb-3">Treino com<br />critério técnico.</h2>
          <ul className="list-unstyled d-grid gap-3 mb-0">
            {[
              { icon: ShieldCheck, t: 'Biblioteca revisada de exercícios' },
              { icon: LineChart, t: 'Progressão com semana de recuperação' },
              { icon: CheckCircle2, t: 'Registro de esforço, dor e qualidade' }
            ].map(x => (
              <li key={x.t} className="d-flex gap-2 small text-muted-2">
                <x.icon size={17} className="text-primary flex-shrink-0 mt-1" />{x.t}
              </li>
            ))}
          </ul>
        </div>

        <p className="small text-muted-2 mb-0">Sua evolução não acontece por acaso. Ela é construída.</p>
      </aside>

      <main className="flex-grow-1 d-flex align-items-center justify-content-center p-3 p-md-5">
        <div style={{ width: '100%', maxWidth: wide ? 640 : 440 }}>
          <Link to="/" className="d-flex d-lg-none vp-brand px-0 mb-4">
            <span className="vp-brand-mark"><Trophy size={18} /></span>
            <span>
              <span className="vp-brand-name d-block">VOLLEY</span>
              <span className="vp-brand-sub d-block">PERFORMANCE</span>
            </span>
          </Link>
          <h1 className="h3 mb-2">{title}</h1>
          {subtitle && <p className="text-muted-2 mb-4">{subtitle}</p>}
          {children}
          {footer && <div className="mt-4 small text-muted-2">{footer}</div>}
        </div>
      </main>
    </div>
  )
}

export function FieldError({ children }) {
  return children ? <div className="invalid-feedback">{children}</div> : null
}

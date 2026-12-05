import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Search, ArrowRight, ClipboardList, TrendingUp, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { teacher as teacherApi } from '../lib/api.js'
import { Card, PageHeader, Loader, EmptyState, Chip, Avatar, fullName, ProgressBar } from '../components/ui.jsx'
import { positionName, levelName } from '../data/categories.js'
import { fmtDate } from '../lib/metrics.js'

export default function TeacherStudents() {
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')

  useEffect(() => {
    (async () => {
      try { setStudents(await teacherApi.students()) } catch { setStudents([]) } finally { setLoading(false) }
    })()
  }, [user])

  const filtered = useMemo(() => students.filter(s => {
    if (!q) return true
    const hay = `${s.profile?.first_name || ''} ${s.profile?.last_name || ''} ${s.profile?.email || ''}`.toLowerCase()
    return hay.includes(q.toLowerCase())
  }), [students, q])

  if (loading) return <Loader label="Carregando alunos…" />

  return (
    <>
      <PageHeader eyebrow="Professor" title="Alunos" icon={Users}
        subtitle="Cada atleta tem uma página individual com frequência, histórico, avaliações e feedback."
        actions={<Link to="/app/professor/planos" className="btn btn-vp"><ClipboardList size={16} className="me-2" />Criar treino</Link>} />

      <Card className="vp-card-pad">
        <div className="vp-input-icon mb-3">
          <Search size={16} />
          <input className="form-control" placeholder="Buscar por nome ou e-mail…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar alunos" />
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Users} title="Nenhum aluno encontrado"
            description="Aprove as solicitações de vinculação nas turmas para que os alunos apareçam aqui."
            action={<Link to="/app/professor/turmas" className="btn btn-vp btn-sm">Ir para turmas</Link>} />
        ) : (
          <div className="row g-3">
            {filtered.map(s => (
              <div className="col-md-6 col-xl-4" key={s.id}>
                <Card className="vp-card-pad h-100">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <Avatar profile={s.profile} size="lg" />
                    <div className="min-w-0">
                      <div className="fw-semibold text-truncate">{fullName(s.profile)}</div>
                      <div className="small text-muted-2 text-truncate">{s.profile?.email}</div>
                      <div className="d-flex flex-wrap gap-1 mt-1">
                        {s.context?.position && <Chip tone="blue">{positionName(s.context.position)}</Chip>}
                        {s.context?.level && <Chip>{levelName(s.context.level)}</Chip>}
                      </div>
                    </div>
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <div className="vp-panel p-2 px-3">
                        <div className="vp-eyebrow" style={{ fontSize: '.55rem' }}>Sessões</div>
                        <div className="fw-bold vp-mono">{s.completed}</div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="vp-panel p-2 px-3">
                        <div className="vp-eyebrow" style={{ fontSize: '.55rem' }}>Última</div>
                        <div className="fw-bold small">{s.lastSession ? fmtDate(s.lastSession) : '—'}</div>
                      </div>
                    </div>
                  </div>
                  <ProgressBar value={s.adherence || 0} label="Aderência" right={s.adherence === null ? '—' : `${s.adherence}%`} />
                  <div className="d-flex gap-2 mt-3">
                    <Link to={`/app/professor/alunos/${s.id}`} className="btn btn-vp btn-sm flex-grow-1">Acompanhar <ArrowRight size={14} className="ms-1" /></Link>
                  </div>
                  <div className="small text-muted-2 mt-2">{s.classes.join(' · ')}</div>
                </Card>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  )
}

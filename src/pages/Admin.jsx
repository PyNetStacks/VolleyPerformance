import { useEffect, useState } from 'react'
import { ShieldCheck, Users, Dumbbell, ClipboardList, CheckCircle2, X, Search, AlertTriangle, BarChart3 } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { admin as adminApi, exercises as exApi } from '../lib/api.js'
import { CATEGORIES } from '../data/categories.js'
import { Card, PageHeader, Kpi, Loader, Chip, SectionTitle, Avatar, fullName, Modal, DataRow } from '../components/ui.jsx'
import { useToast } from '../components/Toast.jsx'
import { fmtDate } from '../lib/metrics.js'

export default function Admin() {
  const { profile } = useAuth()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [pending, setPending] = useState([])
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('visao')
  const [detail, setDetail] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [s, u, p] = await Promise.all([adminApi.stats(), adminApi.users(), adminApi.pendingExercises()])
      setStats(s); setUsers(u); setPending(p)
    } catch (e) { error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const setRole = async (u, role) => {
    if (!window.confirm(`Alterar o papel de ${fullName(u)} para ${role}?`)) return
    try { await adminApi.setRole(u.id, role); success('Papel atualizado.'); load() } catch (e) { error(e.message) }
  }
  const approve = async (id) => {
    try { await adminApi.approveExercise(id); success('Exercício aprovado na biblioteca.'); load() } catch (e) { error(e.message) }
  }
  const reject = async (id) => {
    try { await adminApi.rejectExercise(id); success('Exercício rejeitado.'); load() } catch (e) { error(e.message) }
  }

  if (loading) return <Loader label="Carregando administração…" />

  const filtered = users.filter(u => !q || `${u.first_name} ${u.last_name} ${u.email}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader eyebrow="Administração" title="Gestão da plataforma" icon={ShieldCheck}
        subtitle="Área restrita a administradores autorizados. Ações registradas por usuário."
        actions={<Chip tone="amber">Acesso restrito</Chip>} />

      <div className="d-flex flex-wrap gap-2 mb-4">
        {[{ id: 'visao', label: 'Visão geral' }, { id: 'usuarios', label: 'Usuários' }, { id: 'exercicios', label: 'Exercícios pendentes' }, { id: 'categorias', label: 'Categorias' }].map(t => (
          <button key={t.id} className={`btn btn-sm ${tab === t.id ? 'btn-vp' : 'btn-vp-ghost'}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === 'visao' && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-2"><Kpi label="Usuários" value={stats?.users ?? 0} icon={Users} /></div>
            <div className="col-6 col-lg-2"><Kpi label="Atletas" value={stats?.students ?? 0} icon={Users} tone="green" /></div>
            <div className="col-6 col-lg-2"><Kpi label="Professores" value={stats?.teachers ?? 0} icon={ShieldCheck} tone="amber" /></div>
            <div className="col-6 col-lg-2"><Kpi label="Turmas" value={stats?.classes ?? 0} icon={Users} tone="gray" /></div>
            <div className="col-6 col-lg-2"><Kpi label="Planos" value={stats?.plans ?? 0} icon={ClipboardList} /></div>
            <div className="col-6 col-lg-2"><Kpi label="Sessões" value={stats?.sessions ?? 0} icon={CheckCircle2} tone="green" /></div>
          </div>

          <Card className="vp-card-pad">
            <SectionTitle title="Fila de moderação" subtitle="Exercícios enviados por professores aguardando aprovação" />
            {pending.length === 0 ? (
              <div className="d-flex gap-2 small text-muted-2"><CheckCircle2 size={16} className="text-success mt-1" />Nenhum exercício pendente.</div>
            ) : pending.map(ex => (
              <div key={ex.id} className="vp-list-row">
                <div className="vp-kpi-icon"><Dumbbell size={15} /></div>
                <div className="flex-grow-1">
                  <div className="small fw-semibold">{ex.name}</div>
                  <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{ex.category} · {ex.level} · {fmtDate(ex.created_at)}</div>
                </div>
                <button className="btn btn-sm btn-vp-ghost" onClick={() => setDetail(ex)}>Revisar</button>
              </div>
            ))}
          </Card>
        </>
      )}

      {tab === 'usuarios' && (
        <Card className="vp-card-pad">
          <div className="vp-input-icon mb-3">
            <Search size={16} />
            <input className="form-control" placeholder="Buscar usuário…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div className="table-responsive vp-scroll-x">
            <table className="table table-vp">
              <thead><tr><th>Usuário</th><th>Modalidade</th><th>Papel</th><th>Criado em</th><th>Ações</th></tr></thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar profile={u} />
                        <div>
                          <div className="small fw-semibold">{fullName(u)}</div>
                          <div className="text-muted-2" style={{ fontSize: '.68rem' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><Chip>{u.account_type || 'não definido'}</Chip></td>
                    <td><Chip tone={u.role === 'admin' ? 'amber' : ''}>{u.role}</Chip></td>
                    <td className="small text-muted-2">{fmtDate(u.created_at)}</td>
                    <td>
                      {u.id === profile.id ? <span className="small text-muted-2">você</span> :
                        u.role === 'admin'
                          ? <button className="btn btn-sm btn-vp-ghost" onClick={() => setRole(u, 'user')}>Remover admin</button>
                          : <button className="btn btn-sm btn-vp-ghost" onClick={() => setRole(u, 'admin')}>Tornar admin</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'exercicios' && (
        <Card className="vp-card-pad">
          <SectionTitle title="Exercícios pendentes" subtitle={`${pending.length} aguardando revisão`} />
          {pending.length === 0 && <div className="small text-muted-2">Nada para revisar.</div>}
          <div className="row g-3">
            {pending.map(ex => (
              <div className="col-md-6" key={ex.id}>
                <div className="vp-panel p-3 h-100">
                  <div className="d-flex justify-content-between mb-2">
                    <div className="small fw-semibold">{ex.name}</div>
                    <Chip tone="amber">pendente</Chip>
                  </div>
                  <div className="small text-muted-2 vp-clamp-3 mb-3">{ex.objective}</div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-sm btn-vp-ghost flex-grow-1" onClick={() => setDetail(ex)}>Revisar</button>
                    <button className="btn btn-sm btn-vp-green" onClick={() => approve(ex.id)}><CheckCircle2 size={14} /></button>
                    <button className="btn btn-sm btn-vp-danger" onClick={() => reject(ex.id)}><X size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'categorias' && (
        <Card className="vp-card-pad">
          <SectionTitle title="Categorias oficiais" subtitle={`${CATEGORIES.length} categorias em 4 grupos`} />
          <div className="row g-2">
            {CATEGORIES.map(c => (
              <div className="col-6 col-md-4 col-lg-3" key={c.id}>
                <div className="vp-panel p-2 px-3">
                  <div className="vp-eyebrow" style={{ fontSize: '.55rem' }}>{c.group}</div>
                  <div className="small fw-semibold">{c.name}</div>
                  <div className="text-muted-2" style={{ fontSize: '.65rem' }}>{c.id}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="vp-alert vp-alert-info mt-3">
            <AlertTriangle size={16} className="mt-1" />
            <div className="small">Categorias fazem parte do conteúdo oficial e só podem ser alteradas por migração de banco, garantindo consistência técnica.</div>
          </div>
        </Card>
      )}

      <Modal open={!!detail} onClose={() => setDetail(null)} size="lg" title={detail?.name || 'Exercício'} subtitle="Revisão de conteúdo enviado">
        {detail && (
          <>
            <DataRow label="Categoria" value={detail.category} />
            <DataRow label="Nível" value={detail.level} />
            <DataRow label="Objetivo" value={detail.objective} />
            <DataRow label="Execução" value={(detail.steps || []).length + ' passos'} />
            <DataRow label="Fonte" value={detail.source || '—'} />
            <div className="d-flex gap-2 mt-3">
              <button className="btn btn-vp-green" onClick={() => { approve(detail.id); setDetail(null) }}>Aprovar como oficial</button>
              <button className="btn btn-vp-danger" onClick={() => { reject(detail.id); setDetail(null) }}>Rejeitar</button>
            </div>
          </>
        )}
      </Modal>
    </>
  )
}

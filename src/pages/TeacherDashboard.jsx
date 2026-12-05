import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, GraduationCap, CheckCircle2, Clock, TrendingUp, ClipboardList, UserPlus,
  ArrowRight, MessageSquare, AlertTriangle, Award
} from 'lucide-react'
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useAuth } from '../context/AuthContext.jsx'
import { teacher as teacherApi, classes as classesApi, sessions as sessionsApi, evaluations as evalApi } from '../lib/api.js'
import { Card, PageHeader, Kpi, Loader, EmptyState, Chip, SectionTitle, Avatar, fullName, ProgressBar } from '../components/ui.jsx'
import { fmtDate, fmtMinutes } from '../lib/metrics.js'
import { positionName, levelName } from '../data/categories.js'
import { useToast } from '../components/Toast.jsx'

export default function TeacherDashboard() {
  const { user, profile } = useAuth()
  const { success, error } = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const overview = await teacherApi.overview()
      setData(overview)
    } catch (e) { error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [user])

  const approve = async (m) => {
    try {
      await classesApi.approve(m.id)
      success(`${m.profile?.first_name || 'Atleta'} vinculado à turma ${m.className}.`)
      load()
    } catch (e) { error(e.message) }
  }

  if (loading) return <Loader label="Carregando o painel do professor…" />
  if (!data) return null

  const chart = data.students.slice(0, 6).map(s => ({
    nome: s.profile?.first_name || 'Atleta',
    sessoes: s.completed,
    aderencia: s.adherence || 0
  }))
  const totalMinutes = data.students.reduce((a, s) => a + s.sessions.filter(x => x.status === 'concluida').reduce((b, x) => b + (Number(x.duration_min) || 0), 0), 0)

  return (
    <>
      <PageHeader eyebrow="Painel do professor" title={`Bem-vindo, ${profile?.first_name || 'professor'}`} icon={GraduationCap}
        subtitle="Visão geral das turmas, frequência e evolução dos atletas vinculados."
        actions={<>
          <Link to="/app/professor/turmas" className="btn btn-vp-ghost"><Users size={16} className="me-2" />Turmas</Link>
          <Link to="/app/professor/planos" className="btn btn-vp"><ClipboardList size={16} className="me-2" />Criar treino</Link>
        </>} />

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><Kpi label="Alunos ativos" value={data.totalStudents} hint={`${data.totalClasses} turma(s)`} icon={Users} /></div>
        <div className="col-6 col-lg-3"><Kpi label="Sessões realizadas" value={data.completed} hint={`${data.last30} nos últimos 30 dias`} icon={CheckCircle2} tone="green" /></div>
        <div className="col-6 col-lg-3"><Kpi label="Solicitações" value={data.pending.length} hint="Aguardando aprovação" icon={UserPlus} tone="amber" /></div>
        <div className="col-6 col-lg-3"><Kpi label="Aderência média" value={data.avgAdherence ?? '—'} suffix={data.avgAdherence !== null ? '%' : ''} hint="Concluídas ÷ registradas" icon={TrendingUp} tone="gray" /></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-7">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Volume por aluno" subtitle="Sessões concluídas (histórico completo)"
              action={<Link to="/app/professor/alunos" className="small">Ver todos <ArrowRight size={13} /></Link>} />
            {chart.length === 0 ? (
              <EmptyState icon={Users} compact title="Nenhum aluno vinculado ainda"
                description="Crie uma turma, compartilhe o código e aprove as solicitações para começar."
                action={<Link to="/app/professor/turmas" className="btn btn-vp btn-sm">Criar turma</Link>} />
            ) : (
              <div style={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="nome" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Bar dataKey="sessoes" name="Sessões" fill="#247BFF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>
        <div className="col-lg-5">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Solicitações de vinculação"
              subtitle={data.pending.length ? 'Aprove para liberar os treinos' : 'Nenhuma pendência'} />
            {data.pending.length === 0 && (
              <div className="d-flex gap-2 small text-muted-2">
                <CheckCircle2 size={16} className="text-success mt-1 flex-shrink-0" />
                Tudo em ordem. Novos pedidos aparecem aqui e também nas notificações.
              </div>
            )}
            {data.pending.map(m => (
              <div key={m.id} className="vp-panel p-2 px-3 mb-2 d-flex align-items-center gap-2">
                <Avatar profile={m.profile} />
                <div className="flex-grow-1 min-w-0">
                  <div className="small fw-semibold text-truncate">{fullName(m.profile)}</div>
                  <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{m.className}</div>
                </div>
                <button className="btn btn-sm btn-vp-green" onClick={() => approve(m)}>Aprovar</button>
              </div>
            ))}
          </Card>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          <Card className="vp-card-pad">
            <SectionTitle title="Seus atletas" subtitle="Acompanhamento individual" />
            {data.students.length === 0 ? (
              <div className="small text-muted-2">Nenhum atleta ativo. Compartilhe o código da turma para começar.</div>
            ) : (
              <div className="table-responsive vp-scroll-x">
                <table className="table table-vp">
                  <thead><tr><th>Atleta</th><th>Posição</th><th>Turma</th><th>Sessões</th><th>Aderência</th><th>Última</th><th></th></tr></thead>
                  <tbody>
                    {data.students.map(s => (
                      <tr key={s.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <Avatar profile={s.profile} />
                            <div>
                              <div className="small fw-semibold">{fullName(s.profile)}</div>
                              <div className="text-muted-2" style={{ fontSize: '.68rem' }}>{s.profile?.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="small">{s.context?.position ? positionName(s.context.position) : '—'}</td>
                        <td className="small text-muted-2">{s.classes.join(', ')}</td>
                        <td className="small vp-mono">{s.completed}</td>
                        <td style={{ minWidth: 110 }}>
                          {s.adherence === null ? <span className="text-muted-2 small">—</span> : (
                            <div className="d-flex align-items-center gap-2">
                              <div className="flex-grow-1"><ProgressBar value={s.adherence} /></div>
                              <span className="small vp-mono">{s.adherence}%</span>
                            </div>
                          )}
                        </td>
                        <td className="small text-muted-2">{s.lastSession ? fmtDate(s.lastSession) : '—'}</td>
                        <td><Link to={`/app/professor/alunos/${s.id}`} className="btn btn-sm btn-vp-ghost">Abrir</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="col-lg-4">
          <Card className="vp-card-pad mb-3">
            <SectionTitle title="Resumo das turmas" />
            {data.classes.length === 0 && <div className="small text-muted-2">Nenhuma turma criada.</div>}
            {data.classes.map(c => (
              <div className="vp-list-row" key={c.id}>
                <div className="vp-kpi-icon" style={{ width: 34, height: 34 }}><Users size={15} /></div>
                <div className="flex-grow-1">
                  <div className="small fw-semibold">{c.name}</div>
                  <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{c.activeCount} ativos · {c.pendingCount} pendentes</div>
                </div>
                <Chip className="vp-mono">{c.invite_code}</Chip>
              </div>
            ))}
            <Link to="/app/professor/turmas" className="btn btn-vp-ghost btn-sm w-100 mt-2">Gerenciar turmas</Link>
          </Card>

          <Card className="vp-card-pad">
            <SectionTitle title="Totais da temporada" />
            <div className="vp-eyebrow mb-1">Tempo somado dos atletas</div>
            <div className="vp-display fs-3 mb-3">{fmtMinutes(totalMinutes)}</div>
            <div className="d-flex gap-2 align-items-start small text-muted-2">
              <Award size={16} className="text-primary mt-1 flex-shrink-0" />
              Compare cada atleta com o próprio histórico. Níveis e idades diferentes não são comparáveis.
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}

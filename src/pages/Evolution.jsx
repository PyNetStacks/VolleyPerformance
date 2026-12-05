import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp, Clock, Flame, Target, CheckCircle2, AlertTriangle,
  ClipboardCheck, Activity, BarChart3, Trash2, Info
} from 'lucide-react'
import {
  AreaChart, Area, LineChart, Line, ResponsiveContainer,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend
} from 'recharts'
import { useAuth } from '../context/AuthContext.jsx'
import { plans as plansApi, sessions as sessionsApi, goals as goalsApi, ai } from '../lib/api.js'
import { buildAdaptation } from '../lib/generator.js'
import { Card, PageHeader, Loader, Kpi, SectionTitle, Chip, EmptyState, ProgressBar, Modal } from '../components/ui.jsx'
import { evolutionSeries, weekStats, totalMinutes, weekStreak, adherence, fmtMinutes, fmtDate, isCompleted } from '../lib/metrics.js'
import { useToast } from '../components/Toast.jsx'

export default function Evolution() {
  const { user } = useAuth()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(true)
  const [sessions, setSessions] = useState([])
  const [plan, setPlan] = useState(null)
  const [goals, setGoals] = useState([])
  const [range, setRange] = useState(90)
  const [goalOpen, setGoalOpen] = useState(false)
  const [goalForm, setGoalForm] = useState({ title: '', metric: '', target: '', unit: '', dueDate: '' })
  const [aiState, setAiState] = useState({ loading: false, result: null, error: '' })

  const load = async () => {
    setLoading(true)
    const [s, p, g] = await Promise.all([
      sessionsApi.list(user.id),
      plansApi.active(user.id),
      goalsApi.list(user.id)
    ])
    setSessions(s)
    setPlan(p ? await plansApi.hydrate(p) : null)
    setGoals(g)
    setLoading(false)
  }
  useEffect(() => { load() }, [user])

  const filtered = useMemo(() => {
    if (!range) return sessions
    const cut = new Date(); cut.setDate(cut.getDate() - range)
    return sessions.filter(s => new Date(s.completed_at || s.scheduled_date) >= cut)
  }, [sessions, range])

  const series = useMemo(() => evolutionSeries(filtered, range > 200 ? 12 : 8), [filtered, range])
  const stats = useMemo(() => weekStats(sessions, 0), [sessions])
  const total = totalMinutes(filtered)
  const streak = weekStreak(sessions)
  const adh = adherence(filtered)
  const completed = filtered.filter(isCompleted)

  const suggestions = useMemo(() => buildAdaptation(plan?.profileSnapshot || {}, plan || { daysPerWeek: 3, minutesPerSession: 60 }, sessions.map(s => ({
    rpe: s.perceived_rpe, quality: s.quality, pain: s.pain, completed: isCompleted(s)
  }))), [plan, sessions])

  const addGoal = async () => {
    if (!goalForm.title.trim()) { error('Dê um nome à meta.'); return }
    try {
      await goalsApi.create(user.id, {
        title: goalForm.title, metric: goalForm.metric, target: goalForm.target ? Number(goalForm.target) : null,
        unit: goalForm.unit, dueDate: goalForm.dueDate || null, planId: plan?.id
      })
      success('Meta criada.')
      setGoalOpen(false)
      setGoalForm({ title: '', metric: '', target: '', unit: '', dueDate: '' })
      load()
    } catch (e) { error(e.message) }
  }

  const removeGoal = async (id) => {
    try { await goalsApi.remove(id); success('Meta removida.'); load() } catch (e) { error(e.message) }
  }

  const askAI = async () => {
    setAiState({ loading: true, result: null, error: '' })
    try {
      const ids = [...new Set((plan?.weeklySchedule || []).flatMap(s => s.blocks.flatMap(b => b.items.map(i => i.exerciseId))))]
      const r = await ai.requestAdjustment({
        question: 'Revise meu ciclo considerando meus registros recentes e sugira ajustes usando apenas exercícios da lista.',
        profile: plan?.profileSnapshot || {},
        plan: {
          nome: plan?.name, posicao: plan?.position, nivel: plan?.level,
          semanas: plan?.weeks, dias: plan?.daysPerWeek, minutos: plan?.minutesPerSession
        },
        exerciseIds: ids,
        records: sessions.slice(0, 30).map(x => ({
          rpe: x.perceived_rpe, quality: x.quality, pain: x.pain, completed: isCompleted(x)
        }))
      })
      if (!r.configured) {
        setAiState({ loading: false, result: null, error: 'A integração de IA não está configurada neste ambiente. O ciclo continua sendo ajustado pelas regras e pelos seus registros.' })
      } else if (!r.data) {
        setAiState({ loading: false, result: null, error: r.error || 'Não foi possível obter a análise agora.' })
      } else {
        setAiState({ loading: false, result: r.data, error: '' })
      }
    } catch (e) {
      setAiState({ loading: false, result: null, error: e.message })
    }
  }

  if (loading) return <Loader label="Calculando sua evolução…" />

  return (
    <>
      <PageHeader eyebrow="Minha evolução" title="Progresso construído, não sorte" icon={TrendingUp}
        subtitle="A referência é sempre o seu próprio histórico. Registros de dor, esforço e qualidade ajustam o próximo ciclo."
        actions={<>
          <select className="form-select form-select-sm" style={{ width: 150 }} value={range} onChange={e => setRange(Number(e.target.value))} aria-label="Período">
            <option value={30}>Últimos 30 dias</option>
            <option value={90}>Últimos 90 dias</option>
            <option value={365}>Último ano</option>
            <option value={0}>Tudo</option>
          </select>
          <Link to="/app/avaliacoes" className="btn btn-vp"><ClipboardCheck size={16} className="me-2" />Nova avaliação</Link>
        </>} />

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><Kpi label="Sessões concluídas" value={completed.length} hint={`${filtered.length} registros no período`} icon={CheckCircle2} tone="green" /></div>
        <div className="col-6 col-lg-3"><Kpi label="Tempo treinado" value={fmtMinutes(total)} hint="Somatório no período" icon={Clock} /></div>
        <div className="col-6 col-lg-3"><Kpi label="Aderência" value={adh === null ? '—' : adh} suffix={adh === null ? '' : '%'} hint="Concluídas ÷ registradas" icon={Target} tone="amber" /></div>
        <div className="col-6 col-lg-3"><Kpi label="Semanas seguidas" value={streak} hint="Sequência atual" icon={Flame} tone="gray" /></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Volume de treino por semana" subtitle="Minutos concluídos e número de sessões" />
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="evoMin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#247BFF" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="#247BFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '.75rem' }} />
                  <Area type="monotone" dataKey="minutos" name="Minutos" stroke="#247BFF" strokeWidth={2.4} fill="url(#evoMin)" />
                  <Area type="monotone" dataKey="sessoes" name="Sessões" stroke="#22C55E" strokeWidth={2} fill="rgba(34,197,94,.12)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <div className="col-lg-4">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Esforço e qualidade" subtitle="RPE médio semanal" />
            <div style={{ height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 8, right: 8, left: -28, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 10]} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="rpe" name="RPE" stroke="#F5A524" strokeWidth={2.4} dot={{ r: 3 }} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2">
              <ProgressBar value={stats.completed ? (stats.avgRpe / 10) * 100 : 0} label="Esforço desta semana" right={stats.avgRpe ? stats.avgRpe.toFixed(1) : '—'} />
              <div className="small text-muted-2 mt-2">
                Semana atual: {stats.completed} sessão(ões) · {stats.minutes} min
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-7">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Histórico de sessões" subtitle={`${filtered.length} registros`} />
            {filtered.length === 0 && <EmptyState icon={BarChart3} compact title="Sem registros no período" description="Conclua uma sessão para começar a ver seu histórico." />}
            <div className="table-responsive vp-scroll-x">
              {filtered.length > 0 && (
                <table className="table table-vp">
                  <thead><tr><th>Data</th><th>Duração</th><th>RPE</th><th>Qualidade</th><th>Dor</th><th>Status</th></tr></thead>
                  <tbody>
                    {filtered.slice(0, 12).map(s => (
                      <tr key={s.id}>
                        <td className="small">{fmtDate(s.completed_at || s.scheduled_date)}</td>
                        <td className="small vp-mono">{s.duration_min || '—'} min</td>
                        <td className="small vp-mono">{s.perceived_rpe || '—'}</td>
                        <td className="small vp-mono">{s.quality ? `${s.quality}/5` : '—'}</td>
                        <td>{s.pain ? <Chip tone="danger">sim</Chip> : <span className="text-muted-2 small">não</span>}</td>
                        <td><Chip tone={isCompleted(s) ? 'green' : 'amber'}>{s.status}</Chip></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Card>
        </div>

        <div className="col-lg-5">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Leitura do ciclo" subtitle="Sugestões do motor de regras — não são automáticas" />
            {suggestions.length === 0 && (
              <div className="d-flex gap-2 small text-muted-2">
                <Activity size={16} className="mt-1 flex-shrink-0" />
                Ainda não há dados suficientes para sugerir ajustes. Registre RPE, qualidade e dor nas próximas sessões.
              </div>
            )}
            <div className="d-grid gap-2">
              {suggestions.map((s, i) => (
                <div key={i} className={`vp-alert ${s.severity === 'high' ? 'vp-alert-danger' : s.severity === 'medium' ? 'vp-alert-warn' : 'vp-alert-info'}`}>
                  <AlertTriangle size={16} className="mt-1 flex-shrink-0" />
                  <div>
                    <div className="small fw-semibold mb-1">{s.title}</div>
                    <div className="small" style={{ lineHeight: 1.55, opacity: .85 }}>{s.detail}</div>
                  </div>
                </div>
              ))}
            </div>
            {suggestions.length > 0 && (
              <div className="small text-muted-2 mt-3">
                Nenhum ajuste é aplicado automaticamente. Você decide com seu professor ou pelo novo questionário.
              </div>
            )}

            <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--vp-line)' }}>
              {ai.configured ? (
                <>
                  <button className="btn btn-vp-ghost btn-sm w-100" onClick={askAI} disabled={aiState.loading}>
                    <Activity size={14} className="me-2" />
                    {aiState.loading ? 'Analisando registros…' : 'Solicitar análise de IA'}
                  </button>
                  <div className="form-text mt-1">
                    A IA só pode selecionar exercícios da biblioteca já usada no seu plano.
                  </div>
                </>
              ) : (
                <div className="small text-muted-2 d-flex gap-2">
                  <Info size={14} className="mt-1 flex-shrink-0" />
                  A integração de IA ainda não está configurada neste ambiente. As sugestões acima vêm
                  do motor de regras, com base nos seus registros.
                </div>
              )}
              {aiState.error && <div className="vp-alert vp-alert-warn mt-2"><div className="small">{aiState.error}</div></div>}
              {aiState.result && (
                <div className="mt-3">
                  <div className="vp-eyebrow mb-2">Análise assistida</div>
                  <p className="small text-muted-2" style={{ lineHeight: 1.6 }}>{aiState.result.resumo}</p>
                  {(aiState.result.ajustes || []).map((a, i) => (
                    <div key={i} className="vp-panel p-2 px-3 mb-2">
                      <div className="small fw-semibold mb-1">{a.titulo}</div>
                      <div className="small text-muted-2" style={{ lineHeight: 1.5 }}>{a.justificativa}</div>
                      {a.exercicio_ids?.length > 0 && (
                        <div className="d-flex flex-wrap gap-1 mt-2">
                          {a.exercicio_ids.map(id => <Chip key={id} tone="blue">{id}</Chip>)}
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="form-text">Sugestões não são aplicadas automaticamente.</div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Card className="vp-card-pad">
        <SectionTitle title="Metas pessoais" subtitle="Objetivos que você acompanha por conta própria"
          action={<button className="btn btn-sm btn-vp" onClick={() => setGoalOpen(true)}>Nova meta</button>} />
        {goals.length === 0 && <div className="small text-muted-2">Você ainda não criou metas pessoais. Metas do plano aparecem em Meu treinamento.</div>}
        <div className="row g-2">
          {goals.map(g => (
            <div className="col-md-6 col-lg-4" key={g.id}>
              <div className="vp-panel p-3 h-100">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div className="small fw-semibold">{g.title}</div>
                  <button className="btn btn-sm p-0 text-muted-2" onClick={() => removeGoal(g.id)} aria-label="Remover meta"><Trash2 size={13} /></button>
                </div>
                <div className="text-muted-2" style={{ fontSize: '.72rem' }}>
                  {g.target ? `Alvo: ${g.target} ${g.unit || ''}` : 'Sem alvo numérico'}
                  {g.due_date ? ` · até ${fmtDate(g.due_date)}` : ''}
                </div>
                <div className="mt-2"><Chip tone={g.status === 'alcancada' ? 'green' : 'blue'}>{g.status.replace('_', ' ')}</Chip></div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={goalOpen} onClose={() => setGoalOpen(false)} title="Nova meta pessoal" size="sm"
        footer={<><button className="btn btn-vp-ghost" onClick={() => setGoalOpen(false)}>Cancelar</button><button className="btn btn-vp" onClick={addGoal}>Criar meta</button></>}>
        <div className="d-grid gap-3">
          <div>
            <label className="form-label">Título</label>
            <input className="form-control" value={goalForm.title} onChange={e => setGoalForm({ ...goalForm, title: e.target.value })} placeholder="Ex.: 10 saques no alvo por treino" />
          </div>
          <div className="row g-2">
            <div className="col-6">
              <label className="form-label">Alvo</label>
              <input type="number" className="form-control" value={goalForm.target} onChange={e => setGoalForm({ ...goalForm, target: e.target.value })} />
            </div>
            <div className="col-6">
              <label className="form-label">Unidade</label>
              <input className="form-control" value={goalForm.unit} onChange={e => setGoalForm({ ...goalForm, unit: e.target.value })} placeholder="pontos, cm, s" />
            </div>
          </div>
          <div>
            <label className="form-label">Data alvo (opcional)</label>
            <input type="date" className="form-control" value={goalForm.dueDate} onChange={e => setGoalForm({ ...goalForm, dueDate: e.target.value })} />
          </div>
        </div>
      </Modal>
    </>
  )
}

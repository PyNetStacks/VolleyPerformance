import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, User, MessageSquare, ClipboardCheck, ClipboardList, Sparkles, TrendingUp,
  AlertTriangle, CheckCircle2, CalendarDays, Lock, Send, Plus
} from 'lucide-react'
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useAuth } from '../context/AuthContext.jsx'
import {
  profiles, athleteContexts, sessions as sessionsApi, evaluations as evalApi,
  plans as plansApi, feedback as feedbackApi
} from '../lib/api.js'
import { generatePlan } from '../lib/generator.js'
import { EVALUATION_TESTS, POSITION_METHODOLOGY } from '../data/methodology.js'
import { OBJECTIVES, POSITIONS, LEVELS, positionName, levelName, objectiveName } from '../data/categories.js'
import { Card, PageHeader, Loader, EmptyState, Chip, SectionTitle, Avatar, fullName, DataRow, Modal, ProgressBar } from '../components/ui.jsx'
import { evolutionSeries, adherence, totalMinutes, fmtMinutes, fmtDate, isCompleted } from '../lib/metrics.js'
import { useToast } from '../components/Toast.jsx'

export default function StudentDetail() {
  const { studentId } = useParams()
  const { user } = useAuth()
  const nav = useNavigate()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [ctx, setCtx] = useState(null)
  const [sessions, setSessions] = useState([])
  const [evals, setEvals] = useState([])
  const [plans, setPlans] = useState([])
  const [feedback, setFeedback] = useState([])
  const [msg, setMsg] = useState('')
  const [sending, setSending] = useState(false)
  const [genOpen, setGenOpen] = useState(false)
  const [gen, setGen] = useState({ weeks: 4, daysPerWeek: 3, minutesPerDay: 60, objectives: ['completo'], notes: '' })
  const [generating, setGenerating] = useState(false)
  const [evalOpen, setEvalOpen] = useState(false)
  const [evalBusy, setEvalBusy] = useState(false)
  const [evalForm, setEvalForm] = useState({ name: 'Avaliação periódica', type: 'periodica', date: new Date().toISOString().slice(0, 10), notes: '', results: {} })

  const load = async () => {
    setLoading(true)
    const [p, c, s, e, pl, fb] = await Promise.all([
      profiles.get(studentId),
      athleteContexts([studentId]),
      sessionsApi.list(studentId),
      evalApi.list(studentId),
      plansApi.list({ studentId }),
      feedbackApi.listFor(studentId)
    ])
    setProfile(p); setCtx(c[0] || null); setSessions(s); setEvals(e)
    setPlans(pl); setFeedback(fb)
    setLoading(false)
  }
  useEffect(() => { load() }, [studentId])

  const series = useMemo(() => evolutionSeries(sessions, 8), [sessions])
  const comp = sessions.filter(isCompleted)
  const activePlan = plans.find(p => p.status === 'ativo')

  const send = async () => {
    if (!msg.trim()) { error('Escreva uma mensagem.'); return }
    setSending(true)
    try {
      await feedbackApi.send({ studentId, message: msg.trim() })
      success('Feedback enviado ao atleta.')
      setMsg(''); load()
    } catch (e) { error(e.message) } finally { setSending(false) }
  }

  const generate = async () => {
    setGenerating(true)
    try {
      const plan = generatePlan({
        name: fullName(profile),
        age: ctx?.birth_date ? new Date().getFullYear() - new Date(ctx.birth_date).getFullYear() : 20,
        position: ctx?.position || 'universal',
        level: ctx?.level || 'intermediario',
        experience: ctx?.experience || '1-3',
        competitive: ctx?.competitive || 'nao',
        daysPerWeek: Number(gen.daysPerWeek),
        minutesPerDay: Number(gen.minutesPerDay),
        availableDays: ctx?.available_days?.length ? ctx.available_days : [1, 3, 5],
        preferredTime: ctx?.preferred_time || 'noite',
        partner: ctx?.partner_mode || 'sozinho',
        locations: ctx?.locations?.length ? ctx.locations : ['Quadra'],
        equipment: ctx?.equipment?.length ? ctx.equipment : ['Bola de voleibol'],
        objectives: gen.objectives.length ? gen.objectives : ['completo'],
        limitations: '',
        pain: '',
        hasCoach: true
      }, { weeks: Number(gen.weeks) })
      await plansApi.saveGenerated(plan, { studentId, source: 'professor', classId: null })
      success('Programa gerado e atribuído ao atleta.')
      setGenOpen(false); load()
    } catch (e) { error(e.message) } finally { setGenerating(false) }
  }

  const toggleObj = (id) => setGen(g => ({ ...g, objectives: g.objectives.includes(id) ? g.objectives.filter(x => x !== id) : [...g.objectives, id] }))

  const testsForStudent = POSITION_METHODOLOGY[ctx?.position || 'universal']?.keyTests || []
  const saveEvaluation = async () => {
    const results = Object.entries(evalForm.results)
      .filter(([, v]) => v !== '' && v !== undefined && v !== null)
      .map(([testId, value]) => ({ testId, value, unit: EVALUATION_TESTS.find(t => t.id === testId)?.unit }))
    if (!results.length) { error('Preencha pelo menos um resultado.'); return }
    setEvalBusy(true)
    try {
      await evalApi.create({ studentId, name: evalForm.name, type: evalForm.type, notes: evalForm.notes, performedOn: evalForm.date, results })
      success('Avaliação registrada para o atleta.')
      setEvalOpen(false)
      setEvalForm({ name: 'Avaliação periódica', type: 'periodica', date: new Date().toISOString().slice(0, 10), notes: '', results: {} })
      load()
    } catch (e) { error(e.message) } finally { setEvalBusy(false) }
  }

  if (loading) return <Loader label="Carregando acompanhamento…" />
  if (!profile) return <EmptyState title="Atleta não encontrado" description="Talvez o vínculo tenha sido removido." action={<Link to="/app/professor/alunos" className="btn btn-vp">Voltar</Link>} />

  return (
    <>
      <PageHeader eyebrow="Acompanhamento individual" title={fullName(profile)} icon={User}
        subtitle={[ctx?.position ? positionName(ctx.position) : null, ctx?.level ? levelName(ctx.level) : null, profile.email].filter(Boolean).join(' · ')}
        actions={<>
          <Link to="/app/professor/alunos" className="btn btn-vp-ghost"><ArrowLeft size={16} className="me-2" />Alunos</Link>
          <button className="btn btn-vp-ghost" onClick={() => setGenOpen(true)}><Sparkles size={16} className="me-2" />Gerar programa</button>
          <Link to="/app/professor/planos" className="btn btn-vp"><Plus size={16} className="me-2" />Atribuir plano</Link>
        </>} />

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <Card className="vp-card-pad"><div className="vp-eyebrow mb-1">Sessões concluídas</div><div className="vp-kpi-value vp-mono">{comp.length}</div></Card>
        </div>
        <div className="col-6 col-lg-3">
          <Card className="vp-card-pad"><div className="vp-eyebrow mb-1">Tempo total</div><div className="vp-kpi-value">{fmtMinutes(totalMinutes(sessions))}</div></Card>
        </div>
        <div className="col-6 col-lg-3">
          <Card className="vp-card-pad"><div className="vp-eyebrow mb-1">Aderência</div><div className="vp-kpi-value vp-mono">{adherence(sessions) ?? '—'}{adherence(sessions) !== null ? '%' : ''}</div></Card>
        </div>
        <div className="col-6 col-lg-3">
          <Card className="vp-card-pad"><div className="vp-eyebrow mb-1">Avaliações</div><div className="vp-kpi-value vp-mono">{evals.length}</div></Card>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          <Card className="vp-card-pad mb-3">
            <SectionTitle title="Evolução recente" subtitle="Minutos por semana e esforço médio" />
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="minutos" name="Minutos" stroke="#247BFF" strokeWidth={2.4} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="rpe" name="RPE" stroke="#F5A524" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="vp-card-pad mb-3">
            <SectionTitle title="Histórico de treinos" subtitle={`${sessions.length} registros`} />
            {sessions.length === 0 && <div className="small text-muted-2">Nenhum treino registrado ainda.</div>}
            <div className="table-responsive vp-scroll-x">
              {sessions.length > 0 && (
                <table className="table table-vp">
                  <thead><tr><th>Data</th><th>Status</th><th>Duração</th><th>RPE</th><th>Qualidade</th><th>Dor</th></tr></thead>
                  <tbody>
                    {sessions.slice(0, 10).map(s => (
                      <tr key={s.id}>
                        <td className="small">{fmtDate(s.completed_at || s.scheduled_date)}</td>
                        <td><Chip tone={isCompleted(s) ? 'green' : 'amber'}>{s.status}</Chip></td>
                        <td className="small vp-mono">{s.duration_min || '—'} min</td>
                        <td className="small vp-mono">{s.perceived_rpe || '—'}</td>
                        <td className="small vp-mono">{s.quality || '—'}/5</td>
                        <td>{s.pain ? <Chip tone="danger">sim</Chip> : <span className="small text-muted-2">não</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="small text-muted-2 mt-2 d-flex align-items-center gap-1">
              <Lock size={12} /> Relatos de dor são privados do atleta. Você vê apenas o indicador de ocorrência.
            </div>
          </Card>

          <Card className="vp-card-pad">
            <SectionTitle title="Avaliações" subtitle="Comparação com o histórico do próprio atleta"
              action={<button className="btn btn-sm btn-vp" onClick={() => { setEvalForm(f => ({ ...f, results: Object.fromEntries(testsForStudent.map(t => [t.id, ''])) })); setEvalOpen(true) }}>Registrar avaliação</button>} />
            {evals.length === 0 && <div className="small text-muted-2">Nenhuma avaliação registrada.</div>}
            {evals.slice(0, 3).map(e => (
              <div key={e.id} className="vp-panel p-3 mb-2">
                <div className="d-flex justify-content-between mb-2">
                  <div className="small fw-semibold">{e.name}</div>
                  <span className="text-muted-2 small">{fmtDate(e.performed_on)}</span>
                </div>
                {e.results.map(r => {
                  const t = EVALUATION_TESTS.find(x => x.id === r.test_id)
                  return <DataRow key={r.id} label={t?.name || r.test_id} value={`${r.value} ${r.unit || ''}`} mono />
                })}
              </div>
            ))}
          </Card>
        </div>

        <div className="col-lg-4">
          <Card className="vp-card-pad mb-3">
            <SectionTitle title="Contexto de treino" subtitle="Dados liberados pelo atleta" />
            <DataRow label="Posição" value={ctx?.position ? positionName(ctx.position) : '—'} />
            <DataRow label="Nível" value={ctx?.level ? levelName(ctx.level) : '—'} />
            <DataRow label="Dias/semana" value={ctx?.days_per_week || '—'} />
            <DataRow label="Minutos/sessão" value={ctx?.minutes_per_day || '—'} />
            <DataRow label="Local" value={(ctx?.locations || []).join(', ') || '—'} />
            <DataRow label="Equipamentos" value={(ctx?.equipment || []).join(', ') || '—'} />
            <DataRow label="Objetivos" value={(ctx?.objectives || []).map(objectiveName).join(', ') || '—'} />
            <DataRow label="Plano ativo" value={activePlan?.name || 'Nenhum'} />
          </Card>

          <Card className="vp-card-pad mb-3">
            <SectionTitle title="Enviar feedback" subtitle="Aparece no painel do atleta" />
            <textarea className="form-control" rows={3} value={msg} onChange={e => setMsg(e.target.value)}
              placeholder="Ex.: Boa evolução na recepção. Na próxima semana reduza a intensidade do saque para corrigir o contato." />
            <button className="btn btn-vp btn-sm w-100 mt-2" onClick={send} disabled={sending}>
              <Send size={14} className="me-2" />{sending ? 'Enviando…' : 'Enviar feedback'}
            </button>
            <div className="mt-3">
              {feedback.slice(0, 3).map(f => (
                <div key={f.id} className="small text-muted-2 mb-2 pb-2" style={{ borderBottom: '1px dashed var(--vp-line)' }}>
                  <div className="d-flex justify-content-between"><b className="text-white">{f.teacher?.first_name || 'Você'}</b><span style={{ fontSize: '.65rem' }}>{fmtDate(f.created_at)}</span></div>
                  {f.message}
                </div>
              ))}
            </div>
          </Card>

          <Card className="vp-card-pad">
            <SectionTitle title="Planos do atleta" />
            {plans.length === 0 && <div className="small text-muted-2">Nenhum plano atribuído.</div>}
            {plans.map(p => (
              <div className="vp-panel p-2 px-3 mb-2" key={p.id}>
                <div className="d-flex justify-content-between">
                  <div className="small fw-semibold">{p.name}</div>
                  <Chip tone={p.status === 'ativo' ? 'green' : ''}>{p.status}</Chip>
                </div>
                <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{p.weeks} semanas · {p.days_per_week} dias · {p.minutes_per_session} min</div>
              </div>
            ))}
          </Card>
        </div>
      </div>

      <Modal open={evalOpen} onClose={() => setEvalOpen(false)} size="lg" title="Registrar avaliação" icon={ClipboardCheck}
        subtitle={`Testes recomendados para ${ctx?.position ? positionName(ctx.position) : 'a posição do atleta'}`}
        footer={<><button className="btn btn-vp-ghost" onClick={() => setEvalOpen(false)}>Cancelar</button><button className="btn btn-vp" onClick={saveEvaluation} disabled={evalBusy}>{evalBusy ? 'Salvando…' : 'Salvar avaliação'}</button></>}>
        <div className="row g-2 mb-3">
          <div className="col-md-5">
            <label className="form-label">Nome</label>
            <input className="form-control" value={evalForm.name} onChange={e => setEvalForm({ ...evalForm, name: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label">Tipo</label>
            <select className="form-select" value={evalForm.type} onChange={e => setEvalForm({ ...evalForm, type: e.target.value })}>
              <option value="inicial">Inicial</option><option value="periodica">Periódica</option><option value="final">Final</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label">Data</label>
            <input type="date" className="form-control" value={evalForm.date} onChange={e => setEvalForm({ ...evalForm, date: e.target.value })} />
          </div>
        </div>
        <div className="d-grid gap-2">
          {EVALUATION_TESTS.filter(t => testsForStudent.includes(t.id) || ['controle-bola', 'altura-salto'].includes(t.id)).map(t => (
            <div className="vp-panel p-2 px-3 d-flex flex-wrap align-items-center gap-2" key={t.id}>
              <div className="flex-grow-1">
                <div className="small fw-semibold">{t.name} <span className="text-muted-2">({t.unit})</span></div>
                <div className="text-muted-2" style={{ fontSize: '.68rem' }}>{t.instructions.slice(0, 110)}…</div>
              </div>
              <input type="number" step="0.1" className="form-control form-control-sm" style={{ maxWidth: 120 }} placeholder="valor"
                value={evalForm.results[t.id] ?? ''} onChange={e => setEvalForm({ ...evalForm, results: { ...evalForm.results, [t.id]: e.target.value } })} />
            </div>
          ))}
        </div>
        <div className="mt-3">
          <label className="form-label">Observações</label>
          <textarea className="form-control" rows={2} value={evalForm.notes} onChange={e => setEvalForm({ ...evalForm, notes: e.target.value })} />
        </div>
      </Modal>

      <Modal open={genOpen} onClose={() => setGenOpen(false)} title="Gerar programa por regras" icon={Sparkles}
        subtitle="O programa usa os dados de treino do atleta (sem acessar informações de saúde privadas)."
        footer={<><button className="btn btn-vp-ghost" onClick={() => setGenOpen(false)}>Cancelar</button><button className="btn btn-vp" onClick={generate} disabled={generating}>{generating ? 'Gerando…' : 'Gerar e atribuir'}</button></>}>
        <div className="row g-3">
          <div className="col-4">
            <label className="form-label">Semanas</label>
            <select className="form-select" value={gen.weeks} onChange={e => setGen({ ...gen, weeks: e.target.value })}>
              {[4, 6].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="col-4">
            <label className="form-label">Dias/semana</label>
            <select className="form-select" value={gen.daysPerWeek} onChange={e => setGen({ ...gen, daysPerWeek: e.target.value })}>
              {[2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="col-4">
            <label className="form-label">Minutos</label>
            <select className="form-select" value={gen.minutesPerDay} onChange={e => setGen({ ...gen, minutesPerDay: e.target.value })}>
              {[30, 45, 60, 75, 90].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label">Objetivos do ciclo</label>
            <div className="d-flex flex-wrap gap-1">
              {OBJECTIVES.map(o => (
                <button key={o.id} type="button" className={`btn btn-sm ${gen.objectives.includes(o.id) ? 'btn-vp' : 'btn-vp-ghost'}`}
                  onClick={() => toggleObj(o.id)}>{o.name}</button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}

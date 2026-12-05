import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  Play, CalendarDays, TrendingUp, Clock, Flame, Target, Dumbbell, Sparkles,
  MessageSquare, ArrowRight, ClipboardList, CheckCircle2, AlertCircle, Trophy
} from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useAuth } from '../context/AuthContext.jsx'
import { plans as plansApi, sessions as sessionsApi, goals as goalsApi, feedback as feedbackApi, athleteContexts } from '../lib/api.js'
import { Card, Kpi, Loader, EmptyState, PageHeader, Chip, ProgressBar, SectionTitle } from '../components/ui.jsx'
import PlanCalendar, { NextSessionCard } from '../components/PlanCalendar.jsx'
import SessionRunner from '../components/SessionRunner.jsx'
import { evolutionSeries, weekStats, totalMinutes, weekStreak, fmtMinutes, fmtDate, isCompleted } from '../lib/metrics.js'
import { WEEKDAYS_LONG, positionName, levelName, objectiveName, accountTypeName } from '../data/categories.js'

export default function Dashboard() {
  const { user, profile, loading } = useAuth()
  const nav = useNavigate()
  const [state, setState] = useState({ loading: true, error: null, plan: null, sessions: [], goals: [], feedback: [], context: null })
  const [runner, setRunner] = useState(null)
  const [week, setWeek] = useState(1)

  const load = async () => {
    if (!user) return
    setState(s => ({ ...s, loading: true, error: null }))
    try {
      const [plan, sessions, goals, fb, ctx] = await Promise.all([
        plansApi.active(user.id),
        sessionsApi.list(user.id),
        goalsApi.list(user.id),
        feedbackApi.listFor(user.id),
        athleteContexts([user.id])
      ])
      const hydrated = plan ? await plansApi.hydrate(plan) : null
      setState({ loading: false, error: null, plan: hydrated, sessions, goals, feedback: fb, context: ctx[0] || null })
    } catch (e) {
      setState(s => ({ ...s, loading: false, error: e.message }))
    }
  }

  useEffect(() => { load() }, [user])

  const sessions = state.sessions || []
  const plan = state.plan
  const todayStats = useMemo(() => weekStats(sessions, 0), [sessions])
  const lastStats = useMemo(() => weekStats(sessions, -1), [sessions])
  const series = useMemo(() => evolutionSeries(sessions, 8), [sessions])
  const streak = useMemo(() => weekStreak(sessions), [sessions])
  const minutes = useMemo(() => totalMinutes(sessions), [sessions])
  const nextSession = useMemo(() => {
    if (!plan) return null
    const doneKeys = new Set(sessions.filter(isCompleted).map(s => `${s.week}-${s.day_index}`))
    const today = new Date().getDay()
    const candidates = [...plan.weeklySchedule].sort((a, b) => {
      const da = (a.dayIndex - today + 7) % 7
      const db = (b.dayIndex - today + 7) % 7
      return da - db
    })
    return candidates.find(s => !doneKeys.has(`1-${s.dayIndex}`)) || candidates[0]
  }, [plan, sessions])

  if (loading) return <Loader label="Carregando seu painel…" />
  if (profile?.account_type === 'professor' && profile?.role !== 'admin') return <Navigate to="/app/professor" replace />
  if (profile?.role === 'admin' && profile?.account_type !== 'assistido') return <Navigate to="/app/admin" replace />

  const todayIndex = new Date().getDay()
  const todaySession = plan?.weeklySchedule.find(s => s.dayIndex === todayIndex)
  const weekGoalDone = todayStats.completed
  const weekGoalTotal = plan?.daysPerWeek || 3
  const unreadFeedback = state.feedback.filter(f => !f.read_at)

  if (!plan) {
    const isAluno = profile?.account_type === 'aluno'
    return (
      <>
        <PageHeader eyebrow="Início" title={`Olá, ${profile?.first_name || 'atleta'}`}
          subtitle={isAluno ? 'Seu professor ainda não atribuiu um treinamento.' : 'Você ainda não tem um programa ativo.'} />
        <Card className="vp-card-pad">
          <EmptyState icon={ClipboardList} title={isAluno ? 'Nenhum treino atribuído' : 'Nenhum programa ativo'}
            description={isAluno
              ? 'Peça ao seu professor para vincular você à turma e atribuir um plano. Enquanto isso, explore a biblioteca de exercícios.'
              : 'Gere um ciclo personalizado pelo questionário ou monte seu próprio treino com a biblioteca.'}
            action={<div className="d-flex flex-wrap gap-2 justify-content-center">
              {!isAluno && <Link className="btn btn-vp" to="/app/questionario"><Sparkles size={16} className="me-2" />Gerar programa</Link>}
              <Link className="btn btn-vp-ghost" to="/app/exercicios">Explorar exercícios</Link>
              <Link className="btn btn-vp-ghost" to={isAluno ? '/app/perfil' : '/app/treino'}>Ver meu treinamento</Link>
            </div>} />
        </Card>
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow={accountTypeName(profile?.account_type)}
        title={`Olá, ${profile?.first_name || 'atleta'}`}
        subtitle="Seu plano está pronto. Registrar o que você faz — e como se sentiu — é o que faz o próximo ciclo melhor."
        actions={<>
          <Link to="/app/treino" className="btn btn-vp-ghost"><ClipboardList size={16} className="me-2" />Ver meu plano</Link>
          <Link to="/app/evolucao" className="btn btn-vp-ghost"><TrendingUp size={16} className="me-2" />Minha evolução</Link>
        </>}
      />

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <Kpi label="Sessões concluídas" value={todayStats.completed} hint={`Meta da semana: ${weekGoalTotal}`} icon={CheckCircle2} tone="green" />
        </div>
        <div className="col-6 col-lg-3">
          <Kpi label="Tempo total" value={fmtMinutes(minutes)} hint="Somatório de todas as sessões" icon={Clock} />
        </div>
        <div className="col-6 col-lg-3">
          <Kpi label="Semanas seguidas" value={streak} hint="Constância semanal" icon={Flame} tone="amber" />
        </div>
        <div className="col-6 col-lg-3">
          <Kpi label="RPE médio" value={todayStats.avgRpe ? todayStats.avgRpe.toFixed(1) : '—'} hint="Esforço percebido desta semana" icon={Target} tone="gray" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-8">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Treino de hoje" subtitle={todaySession ? WEEKDAYS_LONG[todayIndex] : 'Hoje é dia de recuperação'} />
            {todaySession ? (
              <div className="d-flex flex-column flex-sm-row gap-3 align-items-sm-center">
                <div className="vp-kpi-icon" style={{ width: 56, height: 56 }}><Dumbbell size={24} /></div>
                <div className="flex-grow-1">
                  <div className="h5 mb-1">{todaySession.title}</div>
                  <div className="small text-muted-2 mb-2">
                    {todaySession.duration} min · {todaySession.exerciseCount} exercícios · RPE médio {todaySession.avgRpe}
                  </div>
                  <div className="d-flex flex-wrap gap-1">
                    {todaySession.blocks.map(b => <Chip key={b.title}>{b.items.length}× {b.title.split('—')[0].trim()}</Chip>)}
                  </div>
                </div>
                <button className="btn btn-vp btn-lg" onClick={() => setRunner(todaySession)}>
                  <Play size={17} className="me-2" />Iniciar treino
                </button>
              </div>
            ) : (
              <div className="d-flex flex-column flex-sm-row gap-3 align-items-sm-center">
                <div className="vp-kpi-icon green" style={{ width: 56, height: 56 }}><CheckCircle2 size={24} /></div>
                <div className="flex-grow-1">
                  <div className="fw-semibold mb-1">Dia de recuperação</div>
                  <div className="small text-muted-2">
                    Aproveite para dormir bem, hidratar e fazer mobilidade leve. Recuperação faz parte do plano.
                  </div>
                </div>
                {nextSession && <button className="btn btn-vp-ghost" onClick={() => setRunner(nextSession)}>Adiantar próxima sessão</button>}
              </div>
            )}
            {nextSession && <div className="mt-3"><NextSessionCard session={nextSession} onOpen={setRunner} label="Sugestão de próxima sessão" /></div>}
          </Card>
        </div>
        <div className="col-lg-4">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Meta da semana" subtitle="Progresso de frequência" />
            <ProgressBar value={(weekGoalDone / weekGoalTotal) * 100} label="Sessões nesta semana" right={`${weekGoalDone}/${weekGoalTotal}`} />
            <div className="row g-2 mt-3">
              <div className="col-6">
                <div className="vp-panel p-2 px-3">
                  <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>Semana passada</div>
                  <div className="fw-bold vp-mono">{lastStats.completed} sessões</div>
                </div>
              </div>
              <div className="col-6">
                <div className="vp-panel p-2 px-3">
                  <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>Minutos</div>
                  <div className="fw-bold vp-mono">{todayStats.minutes}</div>
                </div>
              </div>
            </div>
            {state.context && (
              <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--vp-line)' }}>
                <div className="d-flex justify-content-between small mb-1"><span className="text-muted-2">Posição</span><b>{positionName(state.context.position)}</b></div>
                <div className="d-flex justify-content-between small mb-1"><span className="text-muted-2">Nível</span><b>{levelName(state.context.level)}</b></div>
                <div className="d-flex justify-content-between small"><span className="text-muted-2">Objetivos</span><b className="text-end" style={{ maxWidth: 150 }}>{(state.context.objectives || []).slice(0, 2).map(objectiveName).join(', ') || '—'}</b></div>
              </div>
            )}
          </Card>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-7">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Evolução das últimas 8 semanas" subtitle="Sessões concluídas e minutos de treino"
              action={<Link to="/app/evolucao" className="small">Detalhar <ArrowRight size={13} /></Link>} />
            <div style={{ height: 230 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gMin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#247BFF" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="#247BFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="minutos" name="Minutos" stroke="#247BFF" strokeWidth={2.4} fill="url(#gMin)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <div className="col-lg-5">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Últimos resultados" subtitle="Seus registros mais recentes" />
            {sessions.filter(isCompleted).slice(0, 4).map(s => (
              <div className="vp-list-row" key={s.id}>
                <div className="vp-kpi-icon green" style={{ width: 34, height: 34 }}><CheckCircle2 size={15} /></div>
                <div className="flex-grow-1 min-w-0">
                  <div className="small fw-semibold">{fmtDate(s.completed_at || s.scheduled_date)}</div>
                  <div className="text-muted-2 text-truncate" style={{ fontSize: '.72rem' }}>
                    {s.duration_min} min · RPE {s.perceived_rpe || '—'} · qualidade {s.quality || '—'}/5
                  </div>
                </div>
                {s.pain && <Chip tone="danger">dor</Chip>}
              </div>
            ))}
            {sessions.filter(isCompleted).length === 0 && (
              <div className="small text-muted-2 py-3">Nenhuma sessão registrada ainda. Ao concluir a primeira, seus resultados aparecem aqui.</div>
            )}
            <Link to="/app/evolucao" className="btn btn-vp-ghost w-100 mt-3 btn-sm">Ver histórico completo</Link>
          </Card>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          <Card className="vp-card-pad">
            <SectionTitle title="Seu cronograma semanal" subtitle="Clique em um dia para abrir a sessão completa"
              action={<Chip icon={CalendarDays}>Semana {week}</Chip>} />
            <PlanCalendar plan={plan} week={week} onOpen={setRunner}
              sessionsByDay={Object.fromEntries(sessions.filter(s => s.week === week).map(s => [s.day_index, s]))} />
          </Card>
        </div>
        <div className="col-lg-4">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Feedback do treinador" subtitle={unreadFeedback.length ? `${unreadFeedback.length} não lido(s)` : 'Tudo em dia'} />
            {state.feedback.slice(0, 3).map(f => (
              <div key={f.id} className="p-2 rounded-3 mb-2" style={{ background: f.read_at ? 'rgba(255,255,255,.02)' : 'rgba(36,123,255,.08)', border: '1px solid var(--vp-line)' }}>
                <div className="d-flex justify_content_between align-items-center gap-2 mb-1">
                  <span className="small fw-semibold">{f.teacher?.first_name || 'Treinador'}</span>
                  <span className="text-muted-2" style={{ fontSize: '.65rem' }}>{fmtDate(f.created_at)}</span>
                </div>
                <div className="small text-muted-2 vp-clamp-3" style={{ lineHeight: 1.5 }}>{f.message}</div>
              </div>
            ))}
            {state.feedback.length === 0 && (
              <div className="d-flex gap-2 align-items-start small text-muted-2 py-2">
                <MessageSquare size={16} className="mt-1 flex-shrink-0" />
                Seu professor pode enviar observações após acompanhar seus registros.
              </div>
            )}
            <Link to="/app/perfil" className="btn btn-vp-ghost w-100 btn-sm mt-2">Ver vínculo e professor</Link>
          </Card>
        </div>
      </div>

      <SessionRunner open={!!runner} onClose={() => setRunner(null)} plan={plan} session={runner} week={week}
        studentId={user.id} onComplete={load} />
    </>
  )
}

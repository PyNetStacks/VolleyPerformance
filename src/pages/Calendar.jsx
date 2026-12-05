import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ChevronLeft, ChevronRight, CheckCircle2, Clock, Dumbbell, Info, Play } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { plans as plansApi, sessions as sessionsApi } from '../lib/api.js'
import { Card, PageHeader, Loader, EmptyState, Chip, SectionTitle } from '../components/ui.jsx'
import SessionRunner from '../components/SessionRunner.jsx'
import { WEEKDAYS, WEEKDAYS_LONG } from '../data/categories.js'
import { fmtDate, fmtDateLong, fmtMinutes } from '../lib/metrics.js'

const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

export default function CalendarPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [plan, setPlan] = useState(null)
  const [sessions, setSessions] = useState([])
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [selected, setSelected] = useState(() => new Date())
  const [runner, setRunner] = useState(null)

  const load = async () => {
    setLoading(true)
    const [p, s] = await Promise.all([plansApi.active(user.id), sessionsApi.list(user.id)])
    setPlan(p ? await plansApi.hydrate(p) : null)
    setSessions(s)
    setLoading(false)
  }
  useEffect(() => { load() }, [user])

  const grid = useMemo(() => {
    const start = new Date(cursor)
    start.setDate(1)
    const offset = start.getDay() === 0 ? 6 : start.getDay() - 1
    const first = new Date(start)
    first.setDate(first.getDate() - offset)
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(first)
      d.setDate(first.getDate() + i)
      return d
    })
  }, [cursor])

  const planStart = useMemo(() => {
    const d = plan?.createdAt ? new Date(plan.createdAt) : new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [plan])

  const weekOf = (date) => {
    const diff = Math.floor((date - planStart) / (7 * 86400000))
    return Math.min(Math.max(1, diff + 1), plan?.weeks || 4)
  }

  const sessionFor = (date) => {
    if (!plan) return null
    const s = plan.weeklySchedule.find(x => x.dayIndex === date.getDay())
    return s ? { ...s, week: weekOf(date) } : null
  }

  const loggedFor = (date) => sessions.find(s => s.scheduled_date === date.toISOString().slice(0, 10))

  const monthSessions = sessions.filter(s => {
    const d = new Date(s.completed_at || s.scheduled_date)
    return d.getMonth() === cursor.getMonth() && d.getFullYear() === cursor.getFullYear() && s.status === 'concluida'
  })

  const selectedSession = sessionFor(selected)
  const selectedLog = loggedFor(selected)

  if (loading) return <Loader label="Montando seu calendário…" />

  return (
    <>
      <PageHeader eyebrow="Calendário" title="Seu mês de treino" icon={CalendarDays}
        subtitle="Sessões planejadas, registros concluídos e dias de recuperação em uma única visão."
        actions={selectedSession && <button className="btn btn-vp" onClick={() => setRunner(selectedSession)}><Play size={16} className="me-2" />Iniciar sessão selecionada</button>} />

      <div className="row g-3">
        <div className="col-lg-8">
          <Card className="vp-card-pad">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 mb-0">{monthNames[cursor.getMonth()]} <span className="text-muted-2">{cursor.getFullYear()}</span></h2>
              <div className="d-flex gap-2">
                <button className="btn btn-sm btn-icon btn-vp-ghost" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} aria-label="Mês anterior"><ChevronLeft size={16} /></button>
                <button className="btn btn-sm btn-vp-ghost" onClick={() => { const d = new Date(); setCursor(new Date(d.getFullYear(), d.getMonth(), 1)); setSelected(d) }}>Hoje</button>
                <button className="btn btn-sm btn-icon btn-vp-ghost" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} aria-label="Próximo mês"><ChevronRight size={16} /></button>
              </div>
            </div>

            <div className="row g-1 mb-1">
              {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(d => (
                <div className="col text-center vp-eyebrow" style={{ fontSize: '.58rem' }} key={d}>{d}</div>
              ))}
            </div>
            <div className="row g-1">
              {grid.map((d, i) => {
                const inMonth = d.getMonth() === cursor.getMonth()
                const s = sessionFor(d)
                const log = loggedFor(d)
                const isToday = d.toDateString() === new Date().toDateString()
                const isSel = d.toDateString() === selected.toDateString()
                return (
                  <div className="col" key={i} style={{ minWidth: 0 }}>
                    <button
                      className={`w-100 text-start p-2 ${isSel ? 'border-primary' : ''}`}
                      onClick={() => setSelected(d)}
                      style={{
                        minHeight: 74, borderRadius: 10, color: 'inherit',
                        border: `1px solid ${isSel ? 'rgba(36,123,255,.65)' : 'var(--vp-line)'}`,
                        background: log?.status === 'concluida' ? 'rgba(34,197,94,.09)' : s ? 'rgba(36,123,255,.07)' : 'rgba(255,255,255,.015)',
                        opacity: inMonth ? 1 : 0.35
                      }}>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className={`small fw-semibold ${isToday ? 'text-primary' : ''}`}>{d.getDate()}</span>
                        {log?.status === 'concluida' && <CheckCircle2 size={12} className="text-success" />}
                      </div>
                      {s && (
                        <div className="mt-1" style={{ fontSize: '.58rem', lineHeight: 1.25 }}>
                          <span className="text-muted-2">{s.title.replace('Sessão ', '')}</span>
                        </div>
                      )}
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="d-flex flex-wrap gap-3 mt-3 small text-muted-2">
              <span className="d-flex align-items-center gap-1"><span style={{ width: 9, height: 9, borderRadius: 3, background: 'rgba(36,123,255,.6)' }} /> planejado</span>
              <span className="d-flex align-items-center gap-1"><span style={{ width: 9, height: 9, borderRadius: 3, background: 'rgba(34,197,94,.6)' }} /> concluído</span>
              <span>Clique em um dia para ver os detalhes</span>
            </div>
          </Card>

          <Card className="vp-card-pad mt-3">
            <SectionTitle title={`Concluídos em ${monthNames[cursor.getMonth()].toLowerCase()}`}
              subtitle={`${monthSessions.length} sessões · ${fmtMinutes(monthSessions.reduce((a, s) => a + (Number(s.duration_min) || 0), 0))}`} />
            {monthSessions.length === 0 && <div className="small text-muted-2">Nenhuma sessão concluída neste mês.</div>}
            <div className="row g-2">
              {monthSessions.map(s => (
                <div className="col-6 col-md-4" key={s.id}>
                  <div className="vp-panel p-2 px-3 h-100">
                    <div className="d-flex justify-content-between">
                      <span className="small fw-semibold">{fmtDate(s.completed_at || s.scheduled_date)}</span>
                      <Chip tone="green">ok</Chip>
                    </div>
                    <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{s.duration_min} min · RPE {s.perceived_rpe || '—'}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-lg-4">
          <Card className="vp-card-pad mb-3">
            <div className="vp-eyebrow mb-1">{WEEKDAYS_LONG[selected.getDay()]}</div>
            <h2 className="h5 mb-1">{fmtDateLong(selected)}</h2>
            <div className="small text-muted-2 mb-3">{plan ? `Semana ${weekOf(selected)} de ${plan.weeks}` : 'Sem plano ativo'}</div>

            {selectedLog?.status === 'concluida' ? (
              <div className="vp-alert vp-alert-success mb-3">
                <CheckCircle2 size={17} className="mt-1 flex-shrink-0" />
                <div className="small">
                  Sessão concluída: {selectedLog.duration_min} min · RPE {selectedLog.perceived_rpe || '—'} · qualidade {selectedLog.quality || '—'}/5
                  {selectedLog.notes && <div className="mt-1 opacity-75">“{selectedLog.notes}”</div>}
                </div>
              </div>
            ) : selectedSession ? (
              <>
                <div className="vp-panel p-3 mb-3">
                  <div className="fw-semibold mb-1">{selectedSession.title}</div>
                  <div className="small text-muted-2 mb-2">{selectedSession.duration} min · {selectedSession.exerciseCount} exercícios</div>
                  <div className="d-flex flex-wrap gap-1">
                    <Chip tone="blue">{selectedSession.focus}</Chip>
                    <Chip icon={Clock}>{selectedSession.avgRpe} RPE médio</Chip>
                  </div>
                </div>
                <button className="btn btn-vp w-100" onClick={() => setRunner(selectedSession)}><Play size={16} className="me-2" />Abrir treino</button>
              </>
            ) : (
              <div className="d-flex gap-2 align-items-start small text-muted-2">
                <Info size={16} className="mt-1 flex-shrink-0" />
                Dia sem sessão planejada. Aproveite para recuperação ativa, mobilidade ou sono.
              </div>
            )}
          </Card>

          <Card className="vp-card-pad">
            <SectionTitle title="Precisa ajustar?" />
            {plan?.source === 'professor' ? (
              <p className="small text-muted-2 mb-0">
                Seu treino é definido pelo professor. Use a área de perfil para falar com ele sobre
                dias e horários — o cronograma só muda pelo painel do treinador.
              </p>
            ) : (
              <p className="small text-muted-2 mb-0">
                Você pode gerar um novo ciclo pelo questionário ou duplicar seu plano atual para
                editar dias e exercícios sem perder o histórico.
              </p>
            )}
            <div className="d-grid gap-2 mt-3">
              <Link to="/app/treino" className="btn btn-vp-ghost btn-sm">Ver plano completo</Link>
              {plan?.source !== 'professor' && <Link to="/app/questionario" className="btn btn-vp-ghost btn-sm">Gerar novo ciclo</Link>}
            </div>
          </Card>
        </div>
      </div>

      <SessionRunner open={!!runner} onClose={() => setRunner(null)} plan={plan} session={runner}
        week={runner?.week || 1} studentId={user.id} onComplete={load} />
    </>
  )
}

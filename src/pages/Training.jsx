import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ClipboardList, CalendarDays, Target, ShieldCheck, TrendingUp, Play, Info,
  ChevronLeft, ChevronRight, Dumbbell, AlertTriangle, Copy, Sparkles, ListChecks, Lock
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { plans as plansApi, sessions as sessionsApi, exercises as exApi } from '../lib/api.js'
import { Card, PageHeader, Loader, ErrorState, EmptyState, Chip, SectionTitle, ProgressBar, Modal } from '../components/ui.jsx'
import PlanCalendar from '../components/PlanCalendar.jsx'
import SessionRunner from '../components/SessionRunner.jsx'
import ExerciseDetail from '../components/ExerciseDetail.jsx'
import { WEEKDAYS_LONG, accountTypeName, objectiveName, positionName, levelName } from '../data/categories.js'
import { useToast } from '../components/Toast.jsx'

const TABS = [
  { id: 'visao', label: 'Visão geral', icon: Info },
  { id: 'cronograma', label: 'Cronograma', icon: CalendarDays },
  { id: 'exercicios', label: 'Exercícios', icon: Dumbbell },
  { id: 'progressao', label: 'Progressão', icon: TrendingUp },
  { id: 'metas', label: 'Metas e avaliações', icon: Target }
]

export default function Training() {
  const { user, profile } = useAuth()
  const { planId } = useParams()
  const nav = useNavigate()
  const { success, error } = useToast()
  const [state, setState] = useState({ loading: true, error: null, plan: null, plans: [], sessions: [] })
  const [tab, setTab] = useState('visao')
  const [week, setWeek] = useState(1)
  const [runner, setRunner] = useState(null)
  const [detail, setDetail] = useState(null)
  const [confirmDup, setConfirmDup] = useState(false)

  const load = async () => {
    setState(s => ({ ...s, loading: true, error: null }))
    try {
      const list = await plansApi.list({ studentId: user.id })
      const own = await plansApi.list({ ownerId: user.id })
      const merged = [...list, ...own].filter((p, i, a) => a.findIndex(x => x.id === p.id) === i)
      const target = planId ? merged.find(p => p.id === planId) : merged.find(p => p.status === 'ativo') || merged[0]
      const [hydrated, sessions] = await Promise.all([
        target ? plansApi.hydrate(target) : null,
        sessionsApi.list(user.id)
      ])
      setState({ loading: false, error: null, plan: hydrated, plans: merged, sessions })
    } catch (e) {
      setState(s => ({ ...s, loading: false, error: e.message }))
    }
  }

  useEffect(() => { load() }, [user, planId])

  const plan = state.plan
  const sessions = state.sessions
  const completedKeys = useMemo(() => new Set(sessions.filter(s => s.status === 'concluida').map(s => `${s.week}-${s.day_index}`)), [sessions])
  const weekDone = plan ? plan.weeklySchedule.filter(s => completedKeys.has(`${week}-${s.dayIndex}`)).length : 0

  const grouped = useMemo(() => {
    if (!plan) return []
    const map = new Map()
    plan.weeklySchedule.forEach(s => s.blocks.forEach(b => b.items.forEach(it => {
      if (!it.exercise) return
      if (!map.has(it.exercise.id)) map.set(it.exercise.id, { exercise: it.exercise, count: 0, days: new Set() })
      const e = map.get(it.exercise.id)
      e.count++
      e.days.add(WEEKDAYS_LONG[s.dayIndex])
    })))
    return [...map.values()]
  }, [plan])

  const duplicate = async () => {
    try {
      await plansApi.duplicate(plan.id, { name: `${plan.name} — minha versão` })
      success('Plano duplicado. Você pode editá-lo na área de planos.')
      setConfirmDup(false)
      load()
    } catch (e) { error(e.message) }
  }

  if (state.loading) return <Loader label="Carregando seu plano…" />
  if (state.error) return <ErrorState message={state.error} onRetry={load} />

  if (!plan) {
    return (
      <>
        <PageHeader eyebrow="Meu treinamento" title="Nenhum plano ativo" subtitle="Sua área de treino aparece quando houver um plano atribuído ou criado." />
        <Card className="vp-card-pad">
          <EmptyState icon={ClipboardList} title="Você ainda não tem um plano"
            description={profile?.account_type === 'aluno'
              ? 'Seu professor precisa aprovar sua vinculação e atribuir um treinamento. Você pode acompanhar o status no seu perfil.'
              : 'Gere um programa pelo questionário ou monte seu próprio plano com a biblioteca de exercícios.'}
            action={<div className="d-flex flex-wrap gap-2 justify-content-center">
              {profile?.account_type !== 'aluno' && <Link to="/app/questionario" className="btn btn-vp"><Sparkles size={16} className="me-2" />Gerar programa</Link>}
              <Link to="/app/exercicios" className="btn btn-vp-ghost">Ver biblioteca</Link>
              <Link to="/app/perfil" className="btn btn-vp-ghost">Meu vínculo</Link>
            </div>} />
        </Card>
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Meu treinamento"
        title={plan.name}
        subtitle={plan.summary || `${positionName(plan.position)} · ${levelName(plan.level)} · ${plan.weeks} semanas`}
        icon={ClipboardList}
        actions={<>
          {state.plans.length > 1 && (
            <select className="form-select form-select-sm" style={{ width: 230 }} value={plan.id}
              onChange={e => nav(`/app/treino/${e.target.value}`)} aria-label="Selecionar plano">
              {state.plans.map(p => <option key={p.id} value={p.id}>{p.name} {p.status !== 'ativo' ? `(${p.status})` : ''}</option>)}
            </select>
          )}
          <button className="btn btn-vp" onClick={() => setRunner(plan.weeklySchedule.find(s => s.dayIndex === new Date().getDay()) || plan.weeklySchedule[0])}>
            <Play size={16} className="me-2" />Iniciar treino
          </button>
        </>}
      />

      <div className="d-flex flex-wrap gap-2 mb-4">
        {TABS.map(t => (
          <button key={t.id} className={`btn btn-sm ${tab === t.id ? 'btn-vp' : 'btn-vp-ghost'}`} onClick={() => setTab(t.id)}>
            <t.icon size={14} className="me-2" />{t.label}
          </button>
        ))}
      </div>

      {tab === 'visao' && (
        <div className="row g-3">
          <div className="col-lg-8">
            <Card className="vp-card-pad mb-3">
              <SectionTitle title="Perfil do atleta e do programa" subtitle="Base usada para montar este ciclo" />
              <div className="row g-2">
                {[
                  { l: 'Posição', v: positionName(plan.position) },
                  { l: 'Nível', v: levelName(plan.level) },
                  { l: 'Ciclo', v: `${plan.weeks} semanas` },
                  { l: 'Dias por semana', v: `${plan.daysPerWeek} dias` },
                  { l: 'Duração da sessão', v: `${plan.minutesPerSession} min` },
                  { l: 'Origem', v: plan.source === 'assistido' ? 'Gerado por regras' : plan.source === 'professor' ? 'Professor' : 'Manual' }
                ].map(x => (
                  <div className="col-6 col-md-4" key={x.l}>
                    <div className="vp-panel p-2 px-3 h-100">
                      <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>{x.l}</div>
                      <div className="small fw-semibold">{x.v}</div>
                    </div>
                  </div>
                ))}
              </div>
              {plan.objectives?.length > 0 && (
                <div className="mt-3">
                  <div className="vp-eyebrow mb-2">Objetivos</div>
                  <div className="d-flex flex-wrap gap-1">{plan.objectives.map(o => <Chip key={o} tone="blue">{objectiveName(o)}</Chip>)}</div>
                </div>
              )}
            </Card>

            <Card className="vp-card-pad mb-3">
              <SectionTitle title="Distribuição de intensidade" subtitle="Proporção de blocos por esforço percebido (RPE)" />
              <div className="row g-2">
                {[
                  { l: 'Baixa', v: plan.intensityDistribution?.baixa || 0, c: '#22C55E' },
                  { l: 'Média', v: plan.intensityDistribution?.media || 0, c: '#247BFF' },
                  { l: 'Alta', v: plan.intensityDistribution?.alta || 0, c: '#F5A524' }
                ].map(x => (
                  <div className="col-4" key={x.l}>
                    <div className="vp-panel p-3 h-100">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="vp-eyebrow" style={{ fontSize: '.58rem' }}>{x.l}</span>
                        <b className="vp-mono small">{x.v}%</b>
                      </div>
                      <div style={{ height: 6, background: 'rgba(255,255,255,.07)', borderRadius: 9 }}>
                        <div style={{ width: `${x.v}%`, height: 6, background: x.c, borderRadius: 9 }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {(plan.safetyNotice || []).length > 0 && (
                <div className="mt-3">
                  <div className="vp-alert vp-alert-warn">
                    <ShieldCheck size={17} className="mt-1 flex-shrink-0" />
                    <div className="small" style={{ lineHeight: 1.6 }}>
                      <b>Segurança:</b>
                      <ul className="mb-0 mt-1" style={{ paddingLeft: '1rem' }}>
                        {plan.safetyNotice.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </Card>

            <Card className="vp-card-pad">
              <SectionTitle title="Metodologia da posição" subtitle="Prioridades técnicas deste ciclo" />
              <p className="small text-muted-2" style={{ lineHeight: 1.7 }}>{plan.summary || 'Plano montado a partir da biblioteca oficial de exercícios.'}</p>
              <div className="d-flex flex-wrap gap-1 mb-3">
                {(plan.capacities || []).map(c => <Chip key={c}>{c}</Chip>)}
              </div>
              <ul className="list-unstyled d-grid gap-2 mb-0">
                {(plan.methodologyNotes || []).map((n, i) => (
                  <li key={i} className="d-flex gap-2 small text-muted-2">
                    <ListChecks size={15} className="text-primary flex-shrink-0 mt-1" /><span style={{ lineHeight: 1.6 }}>{n}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="col-lg-4">
            <Card className="vp-card-pad mb-3">
              <SectionTitle title="Status do ciclo" />
              <ProgressBar value={(weekDone / Math.max(1, plan.weeklySchedule.length)) * 100} label={`Semana ${week} de ${plan.weeks}`} right={`${weekDone}/${plan.weeklySchedule.length} sessões`} />
              <div className="mt-3 small text-muted-2">
                {plan.source === 'professor'
                  ? 'Este plano foi atribuído pelo seu professor. A estrutura só pode ser alterada por ele.'
                  : 'Você pode duplicar este plano, ajustar exercícios e criar variações próprias.'}
              </div>
              <div className="d-grid gap-2 mt-3">
                {plan.source !== 'professor' && <button className="btn btn-vp-ghost btn-sm" onClick={() => setConfirmDup(true)}><Copy size={14} className="me-2" />Duplicar plano</button>}
                {profile?.account_type !== 'aluno' && <Link to="/app/questionario" className="btn btn-vp-ghost btn-sm"><Sparkles size={14} className="me-2" />Gerar novo ciclo</Link>}
              </div>
            </Card>

            <Card className="vp-card-pad">
              <SectionTitle title="Próximas sessões" />
              {plan.weeklySchedule.map(s => {
                const done = completedKeys.has(`${week}-${s.dayIndex}`)
                return (
                  <button key={s.dayIndex} className="vp-list-row w-100 bg-transparent border-0 text-start" onClick={() => setRunner(s)} style={{ color: 'inherit' }}>
                    <div className={`vp-kpi-icon ${done ? 'green' : ''}`} style={{ width: 34, height: 34 }}>
                      {done ? <CheckIcon /> : <Dumbbell size={15} />}
                    </div>
                    <div className="flex-grow-1">
                      <div className="small fw-semibold">{WEEKDAYS_LONG[s.dayIndex]}</div>
                      <div className="text-muted-2" style={{ fontSize: '.72rem' }}>{s.title} · {s.duration} min</div>
                    </div>
                    <ChevronRightIcon />
                  </button>
                )
              })}
            </Card>
          </div>
        </div>
      )}

      {tab === 'cronograma' && (
        <Card className="vp-card-pad">
          <SectionTitle title="Cronograma do ciclo" subtitle="Clique em um dia para abrir a sessão"
            action={<div className="d-flex align-items-center gap-2">
              <button className="btn btn-sm btn-icon btn-vp-ghost" onClick={() => setWeek(w => Math.max(1, w - 1))} aria-label="Semana anterior"><ChevronLeft size={16} /></button>
              <Chip>Semana {week} / {plan.weeks}</Chip>
              <button className="btn btn-sm btn-icon btn-vp-ghost" onClick={() => setWeek(w => Math.min(plan.weeks, w + 1))} aria-label="Próxima semana"><ChevronRight size={16} /></button>
            </div>} />
          <PlanCalendar plan={plan} week={week} onOpen={setRunner}
            sessionsByDay={Object.fromEntries(sessions.filter(s => s.week === week).map(s => [s.day_index, s]))} />
          {plan.progression?.length > 0 && (
            <div className="row g-2 mt-3">
              {plan.progression.map(p => (
                <div className="col-6 col-md-3" key={p.week}>
                  <button className={`vp-panel p-2 px-3 w-100 text-start ${week === p.week ? 'border-primary' : ''}`} onClick={() => setWeek(p.week)}
                    style={{ color: 'inherit', borderColor: week === p.week ? 'rgba(36,123,255,.6)' : undefined }}>
                    <div className="vp-eyebrow" style={{ fontSize: '.55rem' }}>Semana {p.week}</div>
                    <div className="small fw-semibold mb-1">{Math.round(p.multiplier * 100)}% volume</div>
                    <div className="text-muted-2" style={{ fontSize: '.65rem', lineHeight: 1.4 }}>{p.label}</div>
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'exercicios' && (
        <Card className="vp-card-pad">
          <SectionTitle title="Exercícios deste plano" subtitle={`${grouped.length} exercícios distintos no ciclo`} />
          <div className="row g-3">
            {grouped.map(({ exercise, count, days }) => (
              <div className="col-md-6" key={exercise.id}>
                <button className="vp-panel p-3 w-100 text-start h-100" onClick={() => setDetail(exercise)} style={{ color: 'inherit' }}>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div className="small fw-semibold">{exercise.name}</div>
                    <Chip tone="blue">{count}×</Chip>
                  </div>
                  <div className="small text-muted-2 vp-clamp-2 mb-2" style={{ lineHeight: 1.5 }}>{exercise.objective}</div>
                  <div className="text-muted-2" style={{ fontSize: '.68rem' }}>{[...days].join(' · ')}</div>
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'progressao' && (
        <Card className="vp-card-pad">
          <SectionTitle title="Progressão planejada" subtitle="Nenhum aumento é automático: a progressão é sugerida e revisada com seus registros" />
          <div className="table-responsive vp-scroll-x">
            <table className="table table-vp align-middle">
              <thead>
                <tr><th>Semana</th><th>Volume</th><th>Foco</th><th>Orientação</th></tr>
              </thead>
              <tbody>
                {(plan.progression || []).map(p => (
                  <tr key={p.week}>
                    <td className="fw-semibold">{p.week}</td>
                    <td><Chip tone={p.multiplier < 0.8 ? 'green' : p.multiplier > 1 ? 'amber' : 'blue'}>{Math.round(p.multiplier * 100)}%</Chip></td>
                    <td className="small">{p.label}</td>
                    <td className="small text-muted-2">{p.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="vp-alert vp-alert-info mt-3">
            <Info size={17} className="mt-1 flex-shrink-0" />
            <div className="small">
              A progressão considera a semana de recuperação programada. Se o esforço percebido estiver alto
              ou houver dor, o volume deve ser mantido — não aumentado. Você recebe essa recomendação
              na área Minha evolução.
            </div>
          </div>
        </Card>
      )}

      {tab === 'metas' && (
        <div className="row g-3">
          <div className="col-lg-7">
            <Card className="vp-card-pad">
              <SectionTitle title="Metas do ciclo" subtitle="Alvos definidos a partir da sua avaliação inicial" />
              {(plan.goals || []).length === 0 && <div className="small text-muted-2">Nenhuma meta definida para este plano.</div>}
              {(plan.goals || []).map(g => (
                <div className="vp-list-row" key={g.id}>
                  <div className="vp-kpi-icon" style={{ width: 34, height: 34 }}><Target size={15} /></div>
                  <div className="flex-grow-1">
                    <div className="small fw-semibold">{g.title}</div>
                    <div className="text-muted-2" style={{ fontSize: '.72rem' }}>Alvo: {g.target} · verificar na semana {g.checkWeek}</div>
                  </div>
                </div>
              ))}
              <Link to="/app/avaliacoes" className="btn btn-vp-ghost btn-sm w-100 mt-3">Registrar avaliação</Link>
            </Card>
          </div>
          <div className="col-lg-5">
            <Card className="vp-card-pad">
              <SectionTitle title="Avaliações agendadas" />
              {(plan.evaluations || []).length === 0 && <div className="small text-muted-2">Nenhuma avaliação agendada.</div>}
              {(plan.evaluations || []).map((e, i) => (
                <div className="vp-list-row" key={i}>
                  <div className="vp-kpi-icon gray" style={{ width: 34, height: 34 }}><ClipboardList size={15} /></div>
                  <div className="flex-grow-1">
                    <div className="small fw-semibold">{e.testId.replace(/-/g, ' ')}</div>
                    <div className="text-muted-2" style={{ fontSize: '.72rem' }}>Semana {e.week}</div>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}

      {plan.status !== 'ativo' && (
        <div className="vp-alert vp-alert-warn mt-3">
          <AlertTriangle size={16} className="mt-1" />
          <div className="small">Este plano está com status <b>{plan.status}</b>. Você ainda pode consultá-lo, mas ele não conta como plano ativo.</div>
        </div>
      )}

      <SessionRunner open={!!runner} onClose={() => setRunner(null)} plan={plan} session={runner} week={week}
        studentId={user.id} onComplete={load} />
      <ExerciseDetail exercise={detail} open={!!detail} onClose={() => setDetail(null)} />
      <Modal open={confirmDup} onClose={() => setConfirmDup(false)} title="Duplicar este plano" size="sm"
        footer={<><button className="btn btn-vp-ghost" onClick={() => setConfirmDup(false)}>Cancelar</button><button className="btn btn-vp" onClick={duplicate}>Duplicar</button></>}>
        <p className="small text-muted-2 mb-0">Uma cópia editável será criada com o mesmo cronograma. A versão original permanece intacta.</p>
      </Modal>
    </>
  )
}

function CheckIcon() { return <span className="text-success fw-bold" style={{ fontSize: 14 }}>✓</span> }
function ChevronRightIcon() { return <ChevronRight size={16} className="text-muted-2" /> }

import { CalendarDays, CheckCircle2, Clock, ChevronRight, Dumbbell } from 'lucide-react'
import { WEEKDAYS, WEEKDAYS_LONG } from '../data/categories.js'
import { Chip } from './ui.jsx'

const ORDER = [1, 2, 3, 4, 5, 6, 0]
const FOCUS_TONE = { tecnico: 'blue', fisico: 'green', tatico: 'amber', regenerativo: '' }

export default function PlanCalendar({ plan, week = 1, sessionsByDay = {}, onOpen, showWeekend = true, compact }) {
  if (!plan) return null
  const days = showWeekend ? ORDER : ORDER.slice(0, 5)
  const schedule = plan.weeklySchedule || []

  return (
    <div>
      <div className="row g-2">
        {days.map(d => {
          const session = schedule.find(s => s.dayIndex === d && (s.week ?? 1) === week)
          const logged = sessionsByDay[d] || null
          const done = logged?.status === 'concluida'
          const isToday = new Date().getDay() === d
          return (
            <div className={showWeekend ? 'col-6 col-md-4 col-lg-3' : 'col'} key={d} style={{ minWidth: showWeekend ? undefined : 110 }}>
              <div
                className={`vp-day ${session ? 'has-workout' : ''} ${done ? 'done' : ''} ${isToday ? 'today' : ''}`}
                role={session ? 'button' : undefined}
                tabIndex={session ? 0 : undefined}
                onClick={() => session && onOpen?.(session)}
                onKeyDown={(e) => { if (session && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen?.(session) } }}
                style={{ cursor: session ? 'pointer' : 'default' }}>
                <div className="vp-day-name mb-1">{WEEKDAYS[d]}</div>
                <div className="small fw-semibold" style={{ fontSize: '.72rem', minHeight: 28, lineHeight: 1.25 }}>
                  {session ? session.title.replace('Sessão ', '') : <span className="text-muted-2">Descanso</span>}
                </div>
                {session && (
                  <>
                    <div className="d-flex justify-content-center gap-1 flex-wrap mt-1">
                      <Chip tone={FOCUS_TONE[session.focus] || ''}>{session.duration} min</Chip>
                    </div>
                    <div className="mt-2 d-flex align-items-center justify-content-center gap-1 text-muted-2" style={{ fontSize: '.66rem' }}>
                      {done ? <><CheckCircle2 size={12} className="text-success" /> Concluído</> : <><Dumbbell size={12} /> {session.exerciseCount} exercícios</>}
                    </div>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {!compact && (
        <div className="d-flex flex-wrap gap-3 mt-3 small text-muted-2">
          <span className="d-flex align-items-center gap-1"><span className="vp-dot" /> Sessão planejada</span>
          <span className="d-flex align-items-center gap-1"><CalendarDays size={12} /> Semana {week} de {plan.weeks || 4}</span>
          <span className="d-flex align-items-center gap-1"><Clock size={12} /> {plan.minutesPerSession} min por sessão</span>
        </div>
      )}
    </div>
  )
}

export function NextSessionCard({ session, onOpen, label = 'Próxima sessão' }) {
  if (!session) return null
  return (
    <button className="vp-card vp-card-hover w-100 text-start p-3 d-flex align-items-center gap-3" onClick={() => onOpen(session)} style={{ color: 'inherit' }}>
      <div className="vp-kpi-icon"><CalendarDays size={18} /></div>
      <div className="flex-grow-1">
        <div className="vp-eyebrow" style={{ fontSize: '.6rem' }}>{label}</div>
        <div className="fw-semibold small">{WEEKDAYS_LONG[session.dayIndex]} · {session.title}</div>
        <div className="text-muted-2" style={{ fontSize: '.72rem' }}>{session.duration} min · {session.exerciseCount} exercícios · RPE médio {session.avgRpe}</div>
      </div>
      <ChevronRight size={17} className="text-muted-2" />
    </button>
  )
}

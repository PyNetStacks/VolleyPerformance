export const dayKey = (d) => new Date(d).toISOString().slice(0, 10)

export function startOfWeek(date = new Date()) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function weekRange(offset = 0) {
  const start = startOfWeek()
  start.setDate(start.getDate() + offset * 7)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  end.setHours(23, 59, 59, 999)
  return { start, end }
}

export const isCompleted = (s) => s?.status === 'concluida'

export function inRange(s, start, end) {
  const d = new Date(s.completed_at || s.scheduled_date || s.created_at)
  return d >= start && d <= end
}

export function weekStats(sessions, offset = 0) {
  const { start, end } = weekRange(offset)
  const list = sessions.filter(s => inRange(s, start, end))
  const done = list.filter(isCompleted)
  return {
    planned: list.length,
    completed: done.length,
    minutes: done.reduce((a, s) => a + (Number(s.duration_min) || 0), 0),
    avgRpe: done.length ? done.reduce((a, s) => a + (Number(s.perceived_rpe) || 0), 0) / done.length : null,
    pain: done.filter(s => s.pain).length
  }
}

export function totalMinutes(sessions) {
  return sessions.filter(isCompleted).reduce((a, s) => a + (Number(s.duration_min) || 0), 0)
}

export function adherence(sessions) {
  if (!sessions.length) return null
  return Math.round((sessions.filter(isCompleted).length / sessions.length) * 100)
}

// semanas consecutivas com pelo menos uma sessão concluída (inclui a semana atual se houver)
export function weekStreak(sessions) {
  const done = sessions.filter(isCompleted)
  if (!done.length) return 0
  let streak = 0
  for (let i = 0; i < 52; i++) {
    const { start, end } = weekRange(-i)
    const has = done.some(s => inRange(s, start, end))
    if (has) streak++
    else if (i > 0) break
    else if (i === 0 && !has) continue
  }
  return streak
}

export function evolutionSeries(sessions, weeks = 8) {
  const out = []
  for (let i = weeks - 1; i >= 0; i--) {
    const { start, end } = weekRange(-i)
    const list = sessions.filter(s => isCompleted(s) && inRange(s, start, end))
    const label = `${String(start.getDate()).padStart(2, '0')}/${String(start.getMonth() + 1).padStart(2, '0')}`
    out.push({
      label,
      sessoes: list.length,
      minutos: list.reduce((a, s) => a + (Number(s.duration_min) || 0), 0),
      rpe: list.length ? Math.round((list.reduce((a, s) => a + (Number(s.perceived_rpe) || 0), 0) / list.length) * 10) / 10 : null,
      qualidade: list.filter(s => s.quality).length
        ? Math.round((list.reduce((a, s) => a + Number(s.quality), 0) / list.filter(s => s.quality).length) * 10) / 10
        : null
    })
  }
  return out
}

export function fmtMinutes(min) {
  const m = Number(min) || 0
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  const r = m % 60
  return r ? `${h}h ${r}min` : `${h}h`
}

export const fmtDate = (d) => d ? new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '—'
export const fmtDateLong = (d) => d ? new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'

export function weekDaysFromPlan(plan) {
  return (plan?.weeklySchedule || []).map(s => s.dayIndex)
}

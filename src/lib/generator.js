// ============================================================
// GERADOR DETERMINÍSTICO DE PROGRAMAS
// Nenhuma IA é simulada: as regras abaixo selecionam exercícios da
// biblioteca oficial e os organizam respeitando nível, posição,
// equipamentos, local, tempo e recuperação.
// ============================================================
import { OFFICIAL_EXERCISES } from '../data/exercises.js'
import { POSITION_METHODOLOGY, OBJECTIVE_WEIGHTS, EVALUATION_TESTS } from '../data/methodology.js'
import { POSITIONS, levelName, positionName } from '../data/categories.js'

/* ----------------------------- utilidades ------------------------------ */
export function hashSeed(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const LEVEL_ORDER = { iniciante: 0, intermediario: 1, avancado: 2 }
const ALLOWED_LEVELS = {
  iniciante: ['iniciante'],
  intermediario: ['iniciante', 'intermediario'],
  avancado: ['iniciante', 'intermediario', 'avancado']
}
const EQUIP_FREE = ['Parede', 'Rede', 'Nenhum equipamento adicional']

export const parseRpe = (intensity = '') => {
  const m = String(intensity).match(/RPE\s*([\d.]+)(?:\s*-\s*([\d.]+))?/i)
  if (!m) return 4
  return m[2] ? (parseFloat(m[1]) + parseFloat(m[2])) / 2 : parseFloat(m[1])
}

const needsPartner = (e) => /parceiro|duas pessoas|atacante|bloqueador/i.test([e.start, ...(e.steps || [])].join(' '))

const RISK_KEYWORDS = {
  joelho: ['for-002', 'imp-002', 'def-003', 'res-002'],
  ombro: ['saq-003', 'ata-003', 'ata-002'],
  lombar: ['for-001', 'imp-001', 'ata-003'],
  tornozelo: ['imp-002', 'def-003', 'agi-001'],
  coluna: ['for-001', 'imp-001'],
  quadril: ['mob-002', 'for-002'],
  punho: ['tec-001', 'lev-001'],
  dedo: ['tec-001', 'lev-001', 'lev-002']
}

export function sanitizeProfile(input = {}) {
  const p = {
    name: input.name || '',
    age: Number(input.age) || null,
    height: input.height ? Number(input.height) : null,
    experience: input.experience || 'menos-1',
    competitive: input.competitive || 'nao',
    level: input.level || 'intermediario',
    position: input.position || 'universal',
    daysPerWeek: Math.min(6, Math.max(1, Number(input.daysPerWeek) || 3)),
    minutesPerDay: Math.min(120, Math.max(20, Number(input.minutesPerDay) || 60)),
    availableDays: Array.isArray(input.availableDays) && input.availableDays.length
      ? input.availableDays.map(Number).sort((a, b) => a - b)
      : [1, 3, 5],
    preferredTime: input.preferredTime || 'noite',
    partner: input.partner || 'sozinho',
    locations: Array.isArray(input.locations) && input.locations.length ? input.locations : ['Quadra'],
    equipment: Array.isArray(input.equipment) ? input.equipment : ['Bola de voleibol'],
    objectives: Array.isArray(input.objectives) && input.objectives.length ? input.objectives : ['completo'],
    limitations: (input.limitations || '').trim(),
    pain: (input.pain || '').trim(),
    hasCoach: input.hasCoach === 'sim' || input.hasCoach === true,
    notes: (input.notes || '').trim()
  }
  // garante exatamente N dias
  while (p.availableDays.length < p.daysPerWeek) {
    const d = [1, 3, 5, 2, 4, 6, 0].find(x => !p.availableDays.includes(x))
    p.availableDays.push(d)
  }
  p.availableDays = [...new Set(p.availableDays)].sort((a, b) => a - b).slice(0, p.daysPerWeek)
  return p
}

/* -------------------------- pesos por categoria ------------------------- */
function categoryWeights(profile) {
  const m = POSITION_METHODOLOGY[profile.position] || POSITION_METHODOLOGY.universal
  const w = { ...m.focus }
  for (const obj of profile.objectives) {
    const boost = OBJECTIVE_WEIGHTS[obj] || {}
    for (const [cat, val] of Object.entries(boost)) w[cat] = (w[cat] || 0.6) * val
  }
  return w
}

const FOCUS_PROFILE = {
  tecnico: { mul: { tecnica: 2.2, levantamento: 1.6, recepcao: 1.6, ataque: 1.5, defesa: 1.5, saque: 1.4, bloqueio: 1.3, forca: 0.6, impulsao: 0.6, resistencia: 0.4, condicionamento: 0.3, agilidade: 0.9, coordenacao: 1.1, 'visao-de-jogo': 1.2, mobilidade: 1.0, recuperacao: 1.0, velocidade: 0.8, mental: 1.0 }, label: 'Técnico' },
  fisico: { mul: { forca: 2.0, impulsao: 1.8, agilidade: 1.7, velocidade: 1.6, resistencia: 1.5, condicionamento: 1.4, mobilidade: 1.4, coordenacao: 1.0, recuperacao: 1.2, tecnica: 0.5, levantamento: 0.3, ataque: 0.5, defesa: 0.5, bloqueio: 0.6, recepcao: 0.5, saque: 0.5, 'visao-de-jogo': 0.5, mental: 0.8 }, label: 'Físico' },
  tatico: { mul: { 'visao-de-jogo': 2.4, tecnica: 1.5, defesa: 1.6, recepcao: 1.3, bloqueio: 1.4, ataque: 1.3, levantamento: 1.3, mental: 1.4, coordenacao: 1.1, forca: 0.7, impulsao: 0.7, velocidade: 1.0, agilidade: 1.1, mobilidade: 0.9, recuperacao: 0.9, resistencia: 0.7, condicionamento: 0.6, saque: 1.0 }, label: 'Tático' },
  regenerativo: { mul: { mobilidade: 2.2, recuperacao: 2.4, coordenacao: 1.2, mental: 1.3, tecnica: 0.9, forca: 0.4, impulsao: 0.2, resistencia: 0.3, condicionamento: 0.2, agilidade: 0.5, velocidade: 0.3, recepcao: 0.6, defesa: 0.6, ataque: 0.4, bloqueio: 0.4, levantamento: 0.7, saque: 0.6, 'visao-de-jogo': 0.9 }, label: 'Regenerativo' }
}

function focusRotation(days) {
  const base = ['tecnico', 'fisico', 'tatico']
  if (days <= 1) return ['tecnico']
  if (days === 2) return ['tecnico', 'fisico']
  if (days === 3) return base
  if (days === 4) return ['tecnico', 'fisico', 'tatico', 'tecnico']
  if (days === 5) return ['tecnico', 'fisico', 'tatico', 'fisico', 'tecnico']
  return ['tecnico', 'fisico', 'tatico', 'fisico', 'tecnico', 'regenerativo']
}

const PROGRAM_NAMES = {
  levantador: ['Maestro do Jogo', 'Precisão e Comando', 'Distribuição de Elite'],
  oposto: ['Motor de Potência', 'Braço Pesado', 'Potência em Transição'],
  ponteiro: ['Pilar do Sistema', 'Volume e Consistência', 'Equilíbrio Total'],
  central: ['Muralha Veloz', 'Tempo de Salto', 'Bloqueio Dominante'],
  libero: ['Guardião da Quadra', 'Leitura e Reação', 'Base Defensiva'],
  universal: ['Base Completa', 'Fundamentos Sólidos', 'Atleta Total']
}

/* --------------------------- seleção de itens --------------------------- */
function buildPool(profile, context = {}) {
  const allowed = ALLOWED_LEVELS[profile.level]
  const userEquip = new Set(profile.equipment)
  const noEquip = profile.equipment.includes('Nenhum equipamento adicional')
  const locations = new Set(profile.locations)
  const solo = profile.partner === 'sozinho'
  const riskText = `${profile.limitations} ${profile.pain}`.toLowerCase()
  const riskyIds = new Set()
  const triggered = []
  for (const [kw, ids] of Object.entries(RISK_KEYWORDS)) {
    if (riskText.includes(kw)) { ids.forEach(id => riskyIds.add(id)); triggered.push(kw) }
  }
  const custom = Array.isArray(context.customExercises) ? context.customExercises : []
  return {
    triggered,
    gates: { solo, riskyIds },
    pool: [...OFFICIAL_EXERCISES, ...custom].filter(e => {
      if (!allowed.includes(e.level)) return false
      if (riskyIds.has(e.id)) return false
      if (noEquip) {
        if ((e.equipment || []).some(x => !EQUIP_FREE.includes(x))) return false
      } else if ((e.equipment || []).some(x => !EQUIP_FREE.includes(x) && !userEquip.has(x))) return false
      if (e.locations?.length && !e.locations.some(l => locations.has(l))) return false
      if (solo && needsPartner(e)) return false
      return true
    })
  }
}

function scoreExercise(e, profile, weights, sessionFocus, usedThisWeek, rand) {
  const base = weights[e.category] ?? 0.5
  const focusMul = FOCUS_PROFILE[sessionFocus]?.mul?.[e.category] ?? 1
  const posFit = e.positions?.includes(profile.position) ? 1.28 : e.positions?.includes('universal') ? 1.0 : 0.72
  const lvl = LEVEL_ORDER[e.level] ?? 1
  const target = LEVEL_ORDER[profile.level] ?? 1
  const levelFit = lvl === target ? 1.15 : lvl < target ? 0.85 : 0.55
  const repeatPenalty = usedThisWeek.has(e.id) ? 0.28 : 1
  const objectiveFit = profile.objectives.some(o => (OBJECTIVE_WEIGHTS[o] || {})[e.category]) ? 1.18 : 1
  return base * focusMul * posFit * levelFit * repeatPenalty * objectiveFit * (0.85 + rand() * 0.3)
}

function parseMinutes(text, fallback) {
  if (typeof text === 'number') return text
  const m = String(text || '').match(/(\d+)/)
  return m ? Number(m[1]) : fallback
}

function prescription(e, profile, weekMultiplier) {
  const rpe = parseRpe(e.intensity)
  const setsBase = parseMinutes(e.sets, 3)
  const levelAdd = profile.level === 'avancado' ? 1 : profile.level === 'iniciante' ? -1 : 0
  const sets = Math.max(1, Math.round((setsBase + levelAdd) * (weekMultiplier >= 1.1 ? 1 : 1)))
  const reps = e.reps
  let rest = e.rest
  if (profile.objectives.includes('forca') && ['forca', 'impulsao'].includes(e.category)) rest = e.rest
  const cappedRpe = Math.min(9, Math.round((rpe + (profile.level === 'avancado' ? 1 : 0)) * (weekMultiplier > 1 ? 1 : weekMultiplier)))
  return {
    sets: String(sets),
    reps,
    duration: e.duration,
    rest,
    intensity: e.intensity,
    estimatedMin: Math.max(4, Math.min(20, Math.round(e.duration * (profile.level === 'iniciante' ? 1.1 : 0.9)))),
    rpe: cappedRpe
  }
}

/* ------------------------- montagem da sessão -------------------------- */
function buildSession(profile, dayIndex, focus, pool, weights, used, rand) {
  const budget = profile.minutesPerDay
  const warmMin = Math.max(4, Math.round(budget * 0.14))
  const coolMin = Math.max(3, Math.round(budget * 0.1))
  const mainBudget = budget - warmMin - coolMin

  const pick = (filterFn, count, localUsed) => {
    const candidates = pool
      .filter(e => filterFn(e) && !localUsed.has(e.id))
      .map(e => ({ e, s: scoreExercise(e, profile, weights, focus, used, rand) }))
      .sort((a, b) => b.s - a.s)
    const out = []
    for (const c of candidates) {
      if (out.length >= count) break
      out.push(c.e)
      localUsed.add(c.e.id)
    }
    return out
  }

  const localUsed = new Set()
  const isRegen = focus === 'regenerativo'

  // aquecimento: mobilidade + ativação leve
  const warm = pick(e => ['mobilidade', 'coordenacao'].includes(e.category) || (['tecnica', 'recepcao'].includes(e.category) && parseRpe(e.intensity) <= 4.5), 2, localUsed)

  // blocos principais
  const mainCount = budget <= 30 ? 2 : budget <= 45 ? 3 : budget <= 70 ? 4 : 5
  const physicalCats = ['forca', 'impulsao', 'agilidade', 'velocidade', 'resistencia', 'condicionamento']
  const technicalCats = ['tecnica', 'levantamento', 'recepcao', 'ataque', 'defesa', 'bloqueio', 'saque', 'visao-de-jogo', 'coordenacao']
  const main = isRegen
    ? pick(e => ['mobilidade', 'recuperacao', 'mental', 'coordenacao'].includes(e.category), mainCount, localUsed)
    : pick(e => technicalCats.includes(e.category), Math.ceil(mainCount * 0.65), localUsed)

  const complementCount = Math.max(1, mainCount - main.length)
  const complement = isRegen ? [] : pick(e => physicalCats.includes(e.category), complementCount, localUsed)

  // volta à calma
  const cool = pick(e => ['recuperacao', 'mobilidade'].includes(e.category), 1, localUsed)

  const toBlockItem = (e, blockLabel) => ({ exerciseId: e.id, ...prescription(e, profile, 1), block: blockLabel })

  const blocks = []
  if (warm.length) blocks.push({ title: 'Aquecimento e ativação', type: 'warmup', minutes: warmMin, items: warm.map(e => toBlockItem(e, 'warmup')) })
  if (main.length) blocks.push({ title: isRegen ? 'Mobilidade e regeneração' : 'Bloco principal — técnica', type: 'main', minutes: Math.round(mainBudget * 0.6), items: main.map(e => toBlockItem(e, 'main')) })
  if (complement.length) blocks.push({ title: 'Bloco complementar — físico', type: 'complement', minutes: Math.round(mainBudget * 0.4), items: complement.map(e => toBlockItem(e, 'complement')) })
  if (cool.length) blocks.push({ title: 'Volta à calma', type: 'cooldown', minutes: coolMin, items: cool.map(e => toBlockItem(e, 'cooldown')) })

  main.forEach(e => used.add(e.id))
  complement.forEach(e => used.add(e.id))

  const allItems = blocks.flatMap(b => b.items)
  const avgRpe = allItems.reduce((s, i) => s + i.rpe, 0) / Math.max(1, allItems.length)
  const titleByFocus = { tecnico: 'Sessão técnica', fisico: 'Sessão física', tatico: 'Sessão tática', regenerativo: 'Sessão regenerativa' }

  return {
    dayIndex,
    focus,
    title: titleByFocus[focus] || 'Sessão',
    duration: budget,
    blocks,
    avgRpe: Math.round(avgRpe * 10) / 10,
    exerciseCount: allItems.length
  }
}

/* ---------------------------- plano completo --------------------------- */
export function generatePlan(rawProfile, options = {}) {
  const profile = sanitizeProfile(rawProfile)
  const weeks = options.weeks || (['competicoes', 'peneiras'].some(o => profile.objectives.includes(o)) ? 6 : 4)
  const seed = hashSeed(JSON.stringify([profile.position, profile.level, profile.objectives, profile.daysPerWeek, profile.minutesPerDay, profile.equipment, profile.locations, profile.partner]))
  const rand = rng(seed)
  const weights = categoryWeights(profile)
  const { pool, triggered } = buildPool(profile, options)
  const methodology = POSITION_METHODOLOGY[profile.position] || POSITION_METHODOLOGY.universal
  const rotation = focusRotation(profile.daysPerWeek)
  const used = new Set()
  const sessions = rotation.map((focus, i) => buildSession(profile, profile.availableDays[i] ?? i, focus, pool, weights, used, rand))

  const progression = Array.from({ length: weeks }, (_, i) => {
    const isDeload = i === weeks - 1
    const mult = isDeload ? 0.65 : i === 0 ? 0.85 : i === 1 ? 1 : i === 2 ? 1.1 : 1.15
    return {
      week: i + 1,
      multiplier: mult,
      label: isDeload ? 'Semana de recuperação (−35% de volume)' : i === 0 ? 'Adaptação (85% de volume)' : i === 1 ? 'Construção (100%)' : i === 2 ? 'Progressão (110%)' : 'Consolidação e qualidade',
      focus: isDeload ? 'Técnica leve, mobilidade e sono' : i === 0 ? 'Aprender o padrão e registrar sensações' : 'Aumentar qualidade, não apenas volume'
    }
  })

  const rpes = sessions.flatMap(s => s.blocks.flatMap(b => b.items.map(i => i.rpe)))
  const dist = {
    baixa: rpes.filter(r => r <= 4).length,
    media: rpes.filter(r => r > 4 && r <= 6.5).length,
    alta: rpes.filter(r => r > 6.5).length
  }
  const total = Math.max(1, rpes.length)
  const baixa = Math.round((dist.baixa / total) * 100)
  const media = Math.round((dist.media / total) * 100)
  const intensityDistribution = { baixa, media, alta: Math.max(0, 100 - baixa - media) }

  const nameList = PROGRAM_NAMES[profile.position] || PROGRAM_NAMES.universal
  const name = `${nameList[seed % nameList.length]}`

  const evalWeeks = [...new Set([1, Math.ceil(weeks / 2), weeks])]
  const evaluations = evalWeeks.flatMap((w, i) => methodology.keyTests.slice(0, i === 0 ? 3 : 2).map(t => ({ week: w, testId: t, done: false })))

  const goals = methodology.keyTests.map((t, i) => {
    const test = EVALUATION_TESTS.find(x => x.id === t)
    const upward = test?.direction !== 'down'
    return {
      id: `goal-${i}`,
      title: `Melhorar ${test?.name?.toLowerCase() || t}`,
      testId: t,
      baseline: null,
      target: upward ? '+5% sobre a avaliação inicial' : '−5% sobre o tempo inicial',
      checkWeek: evalWeeks[Math.min(i + 1, evalWeeks.length - 1)]
    }
  })

  return {
    id: `plan-${seed.toString(16)}`,
    name,
    position: profile.position,
    level: profile.level,
    weeks,
    daysPerWeek: profile.daysPerWeek,
    minutesPerSession: profile.minutesPerDay,
    profileSnapshot: profile,
    summary: methodology.summary,
    methodologyNotes: methodology.notes,
    capacities: methodology.capacities,
    objectives: profile.objectives,
    intensityDistribution,
    progression,
    weeklySchedule: sessions,
    goals,
    evaluations,
    safetyNotice: [
      profile.pain ? `Você informou dor/lesão atual: “${profile.pain}”. Exercícios de maior risco foram removidos do plano. Este plano não substitui avaliação médica ou fisioterapêutica.` : null,
      profile.limitations ? `Limitação informada: “${profile.limitations}”. A progressão será conservadora nesses padrões.` : null,
      triggered.length ? `Adaptações de segurança aplicadas para: ${triggered.join(', ')}.` : null,
      profile.partner === 'sozinho' ? 'Plano montado para treino individual: exercícios que exigem parceiro foram excluídos.' : null,
      profile.equipment.includes('Nenhum equipamento adicional') ? 'Plano adaptado para treino sem equipamentos adicionais.' : null
    ].filter(Boolean),
    generatedBy: 'Motor de regras VOLLEY PERFORMANCE (biblioteca oficial)',
    aiUsed: false,
    createdAt: new Date().toISOString()
  }
}

/* ------------------------ adaptação entre ciclos ----------------------- */
export function buildAdaptation(profile, plan, records = []) {
  const out = []
  if (!records.length) return out
  const rpes = records.map(r => Number(r.rpe)).filter(Boolean)
  const avgRpe = rpes.length ? rpes.reduce((a, b) => a + b, 0) / rpes.length : null
  const painCount = records.filter(r => r.pain).length
  const completion = records.filter(r => r.completed).length / Math.max(1, records.length)
  const quality = records.map(r => Number(r.quality)).filter(Boolean)
  const avgQuality = quality.length ? quality.reduce((a, b) => a + b, 0) / quality.length : null

  if (painCount > 0) {
    out.push({
      type: 'safety', severity: 'high',
      title: 'Priorizar recuperação e reduzir impacto',
      detail: `${painCount} registro(s) indicam dor. Recomendação: substituir saltos e movimentos de impacto por mobilidade, força controlada e trabalho técnico de baixa intensidade até reavaliação.`,
      action: 'reduce_impact'
    })
  }
  if (avgRpe !== null && avgRpe >= 8 && completion >= 0.8) {
    out.push({
      type: 'load', severity: 'medium',
      title: 'Esforço muito alto com boa adesão',
      detail: `RPE médio ${avgRpe.toFixed(1)}. Não aumente carga automaticamente: mantenha o volume e priorize qualidade técnica por 1 semana antes de progredir.`,
      action: 'hold_volume'
    })
  }
  if (avgRpe !== null && avgRpe <= 4 && completion >= 0.9) {
    out.push({
      type: 'progress', severity: 'low',
      title: 'Margem para pequena progressão',
      detail: `RPE médio ${avgRpe.toFixed(1)} e adesão de ${Math.round(completion * 100)}%. Sugestão: +1 série nos exercícios principais ou +5% de tempo em técnica — mantendo a mesma intensidade percebida.`,
      action: 'small_progression'
    })
  }
  if (completion < 0.7) {
    out.push({
      type: 'adherence', severity: 'medium',
      title: 'Ajustar o plano à rotina real',
      detail: `Apenas ${Math.round(completion * 100)}% das sessões foram concluídas. Considere reduzir para ${Math.max(2, plan.daysPerWeek - 1)} dias por semana ou sessões de ${Math.max(30, plan.minutesPerSession - 15)} min.`,
      action: 'reduce_frequency'
    })
  }
  if (avgQuality !== null && avgQuality <= 2.5) {
    out.push({
      type: 'technique', severity: 'medium',
      title: 'Reduzir complexidade técnica',
      detail: `Qualidade percebida média ${avgQuality.toFixed(1)}/5. Retome as variações mais fáceis dos exercícios principais por um ciclo antes de aumentar dificuldade.`,
      action: 'regress_exercises'
    })
  }
  return out
}

export function nextSession(plan, completedSessions = []) {
  if (!plan?.weeklySchedule?.length) return null
  const done = new Set(completedSessions.map(s => `${s.week}-${s.dayIndex}`))
  const week = 1
  const s = plan.weeklySchedule.find(x => !done.has(`${week}-${x.dayIndex}`))
  return s || plan.weeklySchedule[0]
}

export { POSITIONS, levelName, positionName }

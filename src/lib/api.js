// ============================================================
// CAMADA DE DADOS — mesma API para Supabase e modo local
// Todas as tabelas usam nomes de colunas idênticos ao SQL.
// ============================================================
import { supabase, isSupabaseConfigured, AI_ENDPOINT } from './supabaseClient'
import { localDb, localAuth, uid } from './localdb'
import { OFFICIAL_EXERCISES, exerciseById } from '../data/exercises'

const nowIso = () => new Date().toISOString()
const fail = (msg, extra = {}) => { const e = new Error(msg); Object.assign(e, extra); throw e }

/* ----------------------------- primitivas ------------------------------ */
const db = {
  async select(table, where = {}, opts = {}) {
    if (!isSupabaseConfigured) return localDb.select(table, where)
    let q = supabase.from(table).select('*')
    for (const [k, v] of Object.entries(where)) {
      if (v === undefined) continue
      q = Array.isArray(v) ? q.in(k, v) : q.eq(k, v)
    }
    if (opts.order) q = q.order(opts.order, { ascending: opts.asc !== false })
    if (opts.limit) q = q.limit(opts.limit)
    const { data, error } = await q
    if (error) fail(error.message || 'Falha ao consultar dados.', { code: error.code })
    return data || []
  },
  async insert(table, row) {
    if (!isSupabaseConfigured) return localDb.insert(table, row)
    const { data, error } = await supabase.from(table).insert(row).select().single()
    if (error) fail(error.message || 'Falha ao salvar registro.', { code: error.code })
    return data
  },
  async insertMany(table, rows) {
    if (!rows?.length) return []
    if (!isSupabaseConfigured) return rows.map(r => localDb.insert(table, r))
    const { data, error } = await supabase.from(table).insert(rows).select()
    if (error) fail(error.message || 'Falha ao salvar registros.', { code: error.code })
    return data || []
  },
  async update(table, id, patch) {
    if (!isSupabaseConfigured) return localDb.update(table, id, patch)
    const { data, error } = await supabase.from(table).update(patch).eq('id', id).select().maybeSingle()
    if (error) fail(error.message || 'Falha ao atualizar.', { code: error.code })
    return data
  },
  async updateWhere(table, where, patch) {
    if (!isSupabaseConfigured) return localDb.updateWhere(table, where, patch)
    let q = supabase.from(table).update(patch)
    for (const [k, v] of Object.entries(where)) q = q.eq(k, v)
    const { error } = await q
    if (error) fail(error.message || 'Falha ao atualizar.', { code: error.code })
    return true
  },
  async remove(table, id) {
    if (!isSupabaseConfigured) return localDb.remove(table, id)
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) fail(error.message || 'Falha ao excluir.', { code: error.code })
    return true
  },
  async removeWhere(table, where) {
    if (!isSupabaseConfigured) return localDb.removeWhere(table, where)
    let q = supabase.from(table).delete()
    for (const [k, v] of Object.entries(where)) q = q.eq(k, v)
    const { error } = await q
    if (error) fail(error.message || 'Falha ao excluir.', { code: error.code })
    return true
  }
}

/* ------------------------------- auth --------------------------------- */
export const auth = {
  mode: isSupabaseConfigured ? 'supabase' : 'local',

  async getSession() {
    if (!isSupabaseConfigured) {
      const s = localAuth.getSession()
      return s ? { user: s.user } : null
    }
    const { data } = await supabase.auth.getSession()
    return data.session ? { user: data.session.user } : null
  },

  onChange(cb) {
    if (!isSupabaseConfigured) return () => {}
    const { data } = supabase.auth.onAuthStateChange((_e, session) => cb(session ? { user: session.user } : null))
    return () => data.subscription.unsubscribe()
  },

  async signUp({ firstName, lastName, email, password }) {
    if (!isSupabaseConfigured) return localAuth.signUp({ firstName, lastName, email, password })
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { first_name: firstName, last_name: lastName },
        emailRedirectTo: `${window.location.origin}/confirmar`
      }
    })
    if (error) fail(error.message, { code: error.code })
    return { user: data.user, needsConfirmation: !data.session }
  },

  async signIn(email, password) {
    if (!isSupabaseConfigured) return localAuth.signIn(email, password)
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) {
      const code = error.code || ''
      fail(
        code === 'email_not_confirmed'
          ? 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.'
          : /invalid login/i.test(error.message)
            ? 'E-mail ou senha incorretos.'
            : error.message,
        { code, email }
      )
    }
    return { user: data.user }
  },

  async signOut() {
    if (!isSupabaseConfigured) return localAuth.signOut()
    await supabase.auth.signOut()
  },

  async confirmEmail({ email, token }) {
    if (!isSupabaseConfigured) return (await localAuth.verify(email, token)).id
    const { data, error } = await supabase.auth.verifyOtp({ email: email.trim(), token: String(token).trim(), type: 'signup' })
    if (error) fail('Código inválido ou expirado. Solicite um novo.')
    return data.user?.id
  },

  async resendConfirmation(email) {
    if (!isSupabaseConfigured) return localAuth.resend(email)
    const { error } = await supabase.auth.resend({
      type: 'signup', email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/confirmar` }
    })
    if (error) fail(error.message)
    return null
  },

  async requestPasswordReset(email) {
    if (!isSupabaseConfigured) return localAuth.reset(email)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/redefinir-senha`
    })
    if (error) fail(error.message)
    return null
  },

  async resetWithCode({ email, code, password }) {
    if (!isSupabaseConfigured) return localAuth.resetWithCode(email, code, password)
    const { error: vErr } = await supabase.auth.verifyOtp({ email: email.trim(), token: String(code).trim(), type: 'recovery' })
    if (vErr) fail('Código inválido ou expirado.')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) fail(error.message)
    return true
  },

  async updatePassword(password) {
    if (!isSupabaseConfigured) return true
    const { error } = await supabase.auth.updateUser({ password })
    if (error) fail(error.message)
    return true
  },

  async changePassword(userId, current, next) {
    if (!isSupabaseConfigured) return localAuth.changePassword(userId, current, next)
    const s = await auth.getSession()
    const { error: signErr } = await supabase.auth.signInWithPassword({ email: s.user.email, password: current })
    if (signErr) fail('Senha atual incorreta.')
    const { error } = await supabase.auth.updateUser({ password: next })
    if (error) fail(error.message)
    return true
  },

  async deleteAccount(userId) {
    if (!isSupabaseConfigured) return localAuth.deleteUser(userId)
    const { error } = await supabase.rpc('delete_my_account')
    if (error) fail(error.message)
    await supabase.auth.signOut()
    return true
  }
}

/* ------------------------------ perfis -------------------------------- */
export const profiles = {
  async get(userId) {
    const rows = await db.select('profiles', { id: userId })
    return rows[0] || null
  },
  async ensure(user) {
    const existing = await profiles.get(user.id)
    if (existing) return existing
    const meta = user.user_metadata || {}
    return db.insert('profiles', {
      id: user.id,
      first_name: meta.first_name || '',
      last_name: meta.last_name || '',
      email: user.email,
      onboarding_completed: false
    })
  },
  async update(userId, patch) {
    return db.update('profiles', userId, patch)
  },
  async athlete(userId) {
    const rows = await db.select('athlete_profiles', { user_id: userId })
    return rows[0] || null
  },
  async saveAthlete(userId, data) {
    const existing = await profiles.athlete(userId)
    if (existing) return db.updateWhere('athlete_profiles', { user_id: userId }, { ...data, updated_at: nowIso() })
    return db.insert('athlete_profiles', { user_id: userId, ...data })
  },
  async teacher(userId) {
    const rows = await db.select('teachers', { user_id: userId })
    return rows[0] || null
  },
  async saveTeacher(userId, data) {
    const existing = await profiles.teacher(userId)
    if (existing) return db.updateWhere('teachers', { user_id: userId }, data)
    return db.insert('teachers', { user_id: userId, ...data })
  },
  async setAccountType(userId, type) {
    return db.update('profiles', userId, { account_type: type, onboarding_completed: true })
  }
}

/* ---------------------------- exercícios ------------------------------- */
const mapRow = (row) => ({
  id: row.slug || row.id,
  dbId: row.id,
  name: row.name,
  description: row.description || row.objective,
  category: row.category,
  positions: row.positions || [],
  level: row.level,
  objective: row.objective,
  capacity: row.capacity,
  muscles: row.muscles,
  equipment: row.equipment || [],
  locations: row.locations || [],
  sets: row.sets,
  reps: row.reps,
  duration: row.duration_min,
  rest: row.rest,
  intensity: row.intensity,
  start: row.start_position,
  steps: row.steps || [],
  errors: row.errors || [],
  corrections: row.corrections || [],
  easier: row.easier,
  harder: row.harder,
  safety: row.safety,
  media_url: row.media_url,
  source: row.source,
  validated_by: row.validated_by,
  is_official: row.is_official,
  status: row.status,
  owner_id: row.owner_id,
  is_custom: row.is_official === false
})

let officialCache = null
let officialCacheAt = 0

export const exercises = {
  async all({ force = false } = {}) {
    if (force || !officialCache || Date.now() - officialCacheAt > 60_000) {
      let official = OFFICIAL_EXERCISES
      if (isSupabaseConfigured) {
        try {
          const rows = await db.select('exercises', { status: 'aprovado' })
          if (rows.length) official = rows.map(mapRow)
        } catch { /* mantém biblioteca local como contingência */ }
      }
      officialCache = official
      officialCacheAt = Date.now()
    }
    // exercícios personalizados são sempre consultados por usuário (nunca cacheados)
    const customs = await exercises.customAll().catch(() => [])
    return [...officialCache, ...customs]
  },
  async customAll() {
    const s = await auth.getSession()
    if (!s) return []
    const rows = await db.select('custom_exercises', { owner_id: s.user.id })
    return rows.map(r => ({
      id: r.id, dbId: r.id, name: r.name,
      description: r.objective || r.instructions?.slice(0, 120),
      category: r.category, positions: r.positions || [], level: r.level,
      objective: r.objective, capacity: r.objective,
      muscles: '', equipment: r.equipment || [], locations: r.locations || [],
      sets: r.sets, reps: r.reps, duration: r.duration_min, rest: r.rest,
      intensity: '', start: '', steps: r.instructions ? String(r.instructions).split('\n').filter(Boolean) : [],
      errors: r.errors ? String(r.errors).split('\n').filter(Boolean) : [],
      corrections: [], easier: '', harder: '', safety: r.safety || '',
      media_url: r.media_url, is_official: false, is_custom: true, owner_id: r.owner_id
    }))
  },
  async createCustom(userId, data) {
    const row = await db.insert('custom_exercises', {
      owner_id: userId, name: data.name, category: data.category, level: data.level,
      positions: data.positions || [], objective: data.objective,
      equipment: data.equipment || [], locations: data.locations || [],
      sets: data.sets, reps: data.reps, duration_min: Number(data.duration) || 10,
      rest: data.rest, instructions: data.instructions, errors: data.errors,
      safety: data.safety, visibility: data.visibility || 'privado'
    })
    officialCache = null
    return row
  },
  async updateCustom(id, data) {
    const row = await db.update('custom_exercises', id, {
      name: data.name, category: data.category, level: data.level,
      positions: data.positions || [], objective: data.objective,
      equipment: data.equipment || [], locations: data.locations || [],
      sets: data.sets, reps: data.reps, duration_min: Number(data.duration) || 10,
      rest: data.rest, instructions: data.instructions, errors: data.errors,
      safety: data.safety, visibility: data.visibility || 'privado'
    })
    return row
  },
  async removeCustom(id) {
    await db.remove('custom_exercises', id)
  },
  async byId(id) {
    const list = await exercises.all()
    return list.find(e => e.id === id || e.dbId === id) || exerciseById(id) || null
  }
}

/* ------------------------------ planos -------------------------------- */
const planMeta = (row) => {
  let meta = row.plan_meta
  if (typeof meta === 'string') { try { meta = JSON.parse(meta) } catch { meta = {} } }
  return meta || {}
}

export const plans = {
  async saveGenerated(plan, { studentId = null, classId = null, source = 'assistido' } = {}) {
    const s = await auth.getSession()
    if (!s) fail('Sessão expirada. Entre novamente.')
    const userId = s.user.id
    const list = await exercises.all()
    const slugToDb = new Map(list.map(e => [e.id, e.dbId]))

    const planRow = await db.insert('training_plans', {
      owner_id: userId,
      teacher_id: source === 'professor' ? userId : null,
      student_id: studentId || userId,
      class_id: classId,
      name: plan.name,
      source,
      position: plan.position,
      level: plan.level,
      weeks: plan.weeks,
      days_per_week: plan.daysPerWeek,
      minutes_per_session: plan.minutesPerSession,
      status: 'ativo',
      objectives: plan.objectives || [],
      intensity_distribution: plan.intensityDistribution || {},
      methodology_notes: plan.methodologyNotes || [],
      safety_notice: plan.safetyNotice || [],
      profile_snapshot: plan.profileSnapshot || {},
      generated_by: plan.generatedBy,
      plan_meta: {
        summary: plan.summary,
        capacities: plan.capacities,
        progression: plan.progression,
        goals: plan.goals,
        evaluations: plan.evaluations,
        aiUsed: !!plan.aiUsed
      }
    })

    for (const session of plan.weeklySchedule || []) {
      const dayRow = await db.insert('training_days', {
        plan_id: planRow.id, week: 1, day_index: session.dayIndex,
        title: session.title, focus: session.focus, duration_min: session.duration
      })
      const items = []
      let order = 0
      for (const block of session.blocks || []) {
        for (const item of block.items || []) {
          items.push({
            training_day_id: dayRow.id,
            exercise_id: slugToDb.get(item.exerciseId) || (isSupabaseConfigured ? null : item.exerciseId),
            custom_exercise_id: null,
            position_order: order++,
            block: block.type,
            sets: item.sets, reps: item.reps, duration_min: item.estimatedMin,
            rest: item.rest, intensity: item.intensity,
            prescription: { rpe: item.rpe, blockTitle: block.title }
          })
        }
      }
      const valid = items.filter(i => i.exercise_id)
      if (valid.length) await db.insertMany('training_exercises', valid)
    }
    return planRow
  },

  async list({ studentId, teacherId, ownerId } = {}) {
    const where = {}
    if (studentId) where.student_id = studentId
    if (teacherId) where.teacher_id = teacherId
    if (ownerId) where.owner_id = ownerId
    const rows = await db.select('training_plans', where, { order: 'created_at', asc: false })
    return rows
  },

  async active(userId) {
    const rows = await db.select('training_plans', { student_id: userId, status: 'ativo' }, { order: 'created_at', asc: false })
    if (!rows.length) {
      const own = await db.select('training_plans', { owner_id: userId, status: 'ativo' }, { order: 'created_at', asc: false })
      return own[0] || null
    }
    return rows[0]
  },

  async hydrate(row) {
    if (!row) return null
    const days = await db.select('training_days', { plan_id: row.id })
    const items = days.length
      ? await db.select('training_exercises', { training_day_id: days.map(d => d.id) })
      : []
    const all = await exercises.all()
    const byDbId = new Map(all.map(e => [e.dbId, e]))
    const bySlug = new Map(all.map(e => [e.id, e]))

    const schedule = days
      .sort((a, b) => a.week - b.week || a.day_index - b.day_index)
      .map(d => {
        const dayItems = items.filter(i => i.training_day_id === d.id).sort((a, b) => a.position_order - b.position_order)
        const blocks = []
        for (const it of dayItems) {
          const ex = bySlug.get(it.exercise_id) || byDbId.get(it.exercise_id) || null
          const blockType = it.block || 'main'
          let block = blocks.find(b => b.type === blockType)
          if (!block) {
            block = {
              type: blockType,
              title: it.prescription?.blockTitle || (blockType === 'warmup' ? 'Aquecimento e ativação' : blockType === 'cooldown' ? 'Volta à calma' : blockType === 'complement' ? 'Bloco complementar — físico' : 'Bloco principal — técnica'),
              items: []
            }
            blocks.push(block)
          }
          block.items.push({
            exerciseId: ex?.id || it.exercise_id,
            exercise: ex,
            sets: it.sets, reps: it.reps, rest: it.rest, intensity: it.intensity,
            estimatedMin: it.duration_min, rpe: it.prescription?.rpe || 5,
            dbId: it.id
          })
        }
        return {
          dbId: d.id,
          dayIndex: d.day_index, week: d.week, title: d.title, focus: d.focus,
          duration: d.duration_min, blocks,
          exerciseCount: blocks.reduce((n, b) => n + b.items.length, 0),
          avgRpe: dayItems.length ? Math.round((dayItems.reduce((s, i) => s + (i.prescription?.rpe || 5), 0) / dayItems.length) * 10) / 10 : 0
        }
      })

    const meta = planMeta(row)
    return {
      id: row.id,
      dbRow: row,
      name: row.name,
      position: row.position,
      level: row.level,
      weeks: row.weeks,
      daysPerWeek: row.days_per_week,
      minutesPerSession: row.minutes_per_session,
      objectives: row.objectives || [],
      intensityDistribution: row.intensity_distribution || {},
      methodologyNotes: row.methodology_notes || [],
      safetyNotice: row.safety_notice || [],
      profileSnapshot: row.profile_snapshot || {},
      generatedBy: row.generated_by,
      source: row.source,
      status: row.status,
      studentId: row.student_id,
      teacherId: row.teacher_id,
      createdAt: row.created_at,
      summary: meta.summary,
      capacities: meta.capacities || [],
      progression: meta.progression || [],
      goals: meta.goals || [],
      evaluations: meta.evaluations || [],
      weeklySchedule: schedule
    }
  },

  async get(id) {
    const rows = await db.select('training_plans', { id })
    return plans.hydrate(rows[0])
  },

  async archive(id) { return db.update('training_plans', id, { status: 'arquivado' }) },
  async remove(id) { return db.remove('training_plans', id) },

  async duplicate(id, { studentId = null, name } = {}) {
    const plan = await plans.get(id)
    if (!plan) fail('Plano não encontrado.')
    return plans.saveGenerated(
      {
        ...plan,
        name: name || `${plan.name} (cópia)`,
        weeklySchedule: plan.weeklySchedule
      },
      { studentId, source: plan.source === 'professor' ? 'professor' : 'independente' }
    )
  },

  async createManual({ name, level, position, weeks = 4, daysPerWeek = 3, minutesPerSession = 60, studentId = null, classId = null, objectives = [] }) {
    const s = await auth.getSession()
    const userId = s.user.id
    const row = await db.insert('training_plans', {
      owner_id: userId,
      teacher_id: studentId ? userId : null,
      student_id: studentId || userId,
      class_id: classId,
      name, source: studentId ? 'professor' : 'independente',
      position, level, weeks, days_per_week: daysPerWeek, minutes_per_session: minutesPerSession,
      status: 'rascunho', objectives, plan_meta: { summary: 'Plano criado manualmente.', progression: [], goals: [], evaluations: [] }
    })
    for (let i = 0; i < daysPerWeek; i++) {
      await db.insert('training_days', {
        plan_id: row.id, week: 1, day_index: (i * 2) % 7,
        title: `Dia ${i + 1}`, focus: 'tecnico', duration_min: minutesPerSession
      })
    }
    return row
  },

  async addItem(planId, dayId, { exerciseId, sets, reps, rest, notes }) {
    const all = await exercises.all()
    const ex = all.find(e => e.id === exerciseId || e.dbId === exerciseId)
    if (!ex) fail('Exercício não encontrado.')
    const existing = await db.select('training_exercises', { training_day_id: dayId })
    return db.insert('training_exercises', {
      training_day_id: dayId,
      exercise_id: ex.dbId || ex.id,
      position_order: existing.length,
      block: 'main', sets: String(sets || ex.sets || '3'), reps: reps || ex.reps,
      duration_min: ex.duration || 10, rest: rest || ex.rest, intensity: ex.intensity,
      notes, prescription: { rpe: 5 }
    })
  },

  async removeItem(itemId) { return db.remove('training_exercises', itemId) },
  async updateItem(itemId, patch) { return db.update('training_exercises', itemId, patch) },
  async publish(planId) { return db.update('training_plans', planId, { status: 'ativo' }) },

  async setDay(planId, dayIndex, patch) {
    const rows = await db.select('training_days', { plan_id: planId })
    const day = rows.find(d => d.day_index === dayIndex && d.week === 1)
    if (!day) return db.insert('training_days', { plan_id: planId, week: 1, day_index: dayIndex, title: patch.title || 'Treino', focus: patch.focus || 'tecnico', duration_min: patch.duration || 60 })
    return db.update('training_days', day.id, { title: patch.title, focus: patch.focus, duration_min: patch.duration, notes: patch.notes })
  }
}

/* --------------------- contexto do atleta (sanitizado) ----------------- */
export const athleteContexts = async (ids) => {
  const list = [...new Set(ids.filter(Boolean))]
  if (!list.length) return []
  if (!isSupabaseConfigured) {
    return localDb.selectAll('athlete_profiles').filter(c => list.includes(c.user_id))
  }
  const { data, error } = await supabase.from('athlete_training_context').select('*').in('user_id', list)
  if (error) return []
  return data || []
}

/* ------------------------------ sessões ------------------------------- */
export const sessions = {
  async list(studentId, { limit = 200 } = {}) {
    return db.select('workout_sessions', { student_id: studentId }, { order: 'scheduled_date', asc: false, limit })
  },
  async find(planId, dayIndex, week = 1) {
    const rows = await db.select('workout_sessions', { plan_id: planId, week })
    return rows.find(r => Number(r.day_index) === Number(dayIndex)) || null
  },
  async log({
    planId, dayIndex, week = 1, studentId, status = 'concluida',
    durationMin, rpe, quality, pain = false, painNotes = '', notes = '',
    scheduledDate, records = []
  }) {
    const s = await auth.getSession()
    const uidStudent = studentId || s.user.id
    const row = await db.insert('workout_sessions', {
      plan_id: planId, student_id: uidStudent, week,
      scheduled_date: scheduledDate || new Date().toISOString().slice(0, 10),
      status,
      started_at: nowIso(),
      completed_at: status === 'concluida' ? nowIso() : null,
      duration_min: Number(durationMin) || null,
      perceived_rpe: rpe ? Number(rpe) : null,
      quality: quality ? Number(quality) : null,
      pain: !!pain, pain_notes: painNotes || null, notes: notes || null,
      day_index: dayIndex
    })
    if (records.length) {
      await db.insertMany('exercise_records', records.map(r => ({
        workout_session_id: row.id, student_id: uidStudent,
        exercise_id: r.exerciseDbId || null,
        sets_done: r.setsDone ? Number(r.setsDone) : null,
        reps_done: r.repsDone ? Number(r.repsDone) : null,
        accuracy: r.accuracy ? Number(r.accuracy) : null,
        time_s: r.time ? Number(r.time) : null,
        distance_m: r.distance ? Number(r.distance) : null,
        load_kg: r.load ? Number(r.load) : null,
        difficulty: r.difficulty ? Number(r.difficulty) : null,
        notes: r.notes || null
      })))
    }
    return row
  },
  async remove(id) { return db.remove('workout_sessions', id) }
}

/* ---------------------------- avaliações ------------------------------ */
export const evaluations = {
  async list(studentId) {
    const rows = await db.select('evaluations', { student_id: studentId }, { order: 'performed_on', asc: false })
    if (!rows.length) return []
    const results = await db.select('evaluation_results', { evaluation_id: rows.map(r => r.id) })
    return rows.map(r => ({ ...r, results: results.filter(x => x.evaluation_id === r.id) }))
  },
  async create({ studentId, name, type = 'periodica', notes, performedOn, results = [] }) {
    const s = await auth.getSession()
    const row = await db.insert('evaluations', {
      student_id: studentId, teacher_id: s.user.id, name, type,
      notes, performed_on: performedOn || new Date().toISOString().slice(0, 10), created_by: s.user.id
    })
    if (results.length) {
      await db.insertMany('evaluation_results', results
        .filter(r => r.value !== '' && r.value !== null && r.value !== undefined)
        .map(r => ({ evaluation_id: row.id, test_id: r.testId, value: Number(r.value), unit: r.unit, notes: r.notes || null })))
    }
    return row
  },
  async remove(id) { return db.remove('evaluations', id) }
}

/* ------------------------------- metas -------------------------------- */
export const goals = {
  async list(userId) {
    return db.select('goals', { user_id: userId }, { order: 'created_at', asc: false })
  },
  async create(userId, data) {
    return db.insert('goals', {
      user_id: userId, plan_id: data.planId || null, title: data.title,
      metric: data.metric, baseline: data.baseline || null, target: data.target || null,
      current: data.current || null, unit: data.unit, due_date: data.dueDate || null,
      status: data.status || 'em_andamento'
    })
  },
  async update(id, patch) { return db.update('goals', id, patch) },
  async remove(id) { return db.remove('goals', id) }
}

/* ---------------------------- turmas/prof ----------------------------- */
const genCode = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
}

export const classes = {
  async listMine() {
    const s = await auth.getSession()
    if (!s) return []
    const rows = await db.select('classes', { teacher_id: s.user.id }, { order: 'created_at', asc: false })
    const members = rows.length ? await db.select('class_members', { class_id: rows.map(r => r.id) }) : []
    return rows.map(c => ({
      ...c,
      members: members.filter(m => m.class_id === c.id),
      activeCount: members.filter(m => m.class_id === c.id && m.status === 'ativo').length,
      pendingCount: members.filter(m => m.class_id === c.id && m.status === 'pendente').length
    }))
  },
  async create({ name, description, level }) {
    const s = await auth.getSession()
    const row = await db.insert('classes', {
      teacher_id: s.user.id, name, description, level,
      invite_code: genCode(), archived: false
    })
    await db.insert('invitations', {
      class_id: row.id, code: row.invite_code, created_by: s.user.id,
      max_uses: 100, uses: 0, active: true
    })
    return row
  },
  async update(id, patch) { return db.update('classes', id, patch) },
  async remove(id) { return db.remove('classes', id) },
  async regenerateCode(id) {
    const code = genCode()
    await db.update('classes', id, { invite_code: code })
    await db.insert('invitations', { class_id: id, code, max_uses: 100, active: true })
    return code
  },
  async members(classId) {
    const rows = await db.select('class_members', { class_id: classId })
    if (!rows.length) return []
    const profs = await db.select('profiles', { id: rows.map(r => r.student_id) })
    const contexts = await athleteContexts(rows.map(r => r.student_id))
    return rows.map(m => ({
      ...m,
      profile: profs.find(p => p.id === m.student_id) || null,
      context: contexts.find(c => c.user_id === m.student_id) || null
    }))
  },
  async approve(memberId) {
    return db.update('class_members', memberId, { status: 'ativo', joined_at: nowIso() })
  },
  async removeMember(memberId) { return db.remove('class_members', memberId) },
  async setStatus(memberId, status) { return db.update('class_members', memberId, { status }) },

  async join(code) {
    if (!isSupabaseConfigured) {
      const s = await auth.getSession()
      const upper = String(code || '').trim().toUpperCase()
      const found = localDb.selectAll('classes').find(c => c.invite_code === upper && !c.archived)
      if (!found) return { ok: false, error: 'codigo_invalido' }
      if (found.teacher_id === s.user.id) return { ok: false, error: 'professor_da_turma' }
      const existing = localDb.select('class_members', { class_id: found.id, student_id: s.user.id })[0]
      if (existing) {
        if (existing.status === 'ativo') return { ok: true, status: 'ativo', class_id: found.id, class_name: found.name }
        localDb.update('class_members', existing.id, { status: 'pendente' })
      } else {
        localDb.insert('class_members', { class_id: found.id, student_id: s.user.id, status: 'pendente', requested_by: s.user.id })
      }
      localDb.insert('notifications', {
        user_id: found.teacher_id, title: 'Nova solicitação de vinculação',
        body: 'Um atleta solicitou entrada na turma ' + found.name + '.', type: 'invite', link: '/professor/turmas'
      })
      const teacher = localDb.selectAll('profiles').find(p => p.id === found.teacher_id)
      return { ok: true, status: 'pendente', class_id: found.id, class_name: found.name, teacher_name: teacher?.first_name || 'Professor' }
    }
    const { data, error } = await supabase.rpc('claim_invite', { p_code: String(code).trim().toUpperCase() })
    if (error) return { ok: false, error: error.message }
    return data
  },

  async myMemberships() {
    const s = await auth.getSession()
    if (!s) return []
    const rows = await db.select('class_members', { student_id: s.user.id })
    if (!rows.length) return []
    const cls = await db.select('classes', { id: rows.map(r => r.class_id) })
    const teacherIds = [...new Set(cls.map(c => c.teacher_id))]
    const profs = teacherIds.length ? await db.select('profiles', { id: teacherIds }) : []
    return rows.map(m => {
      const c = cls.find(x => x.id === m.class_id)
      return {
        ...m,
        class: c || null,
        teacher: profs.find(p => p.id === c?.teacher_id) || null
      }
    })
  }
}

export const teacher = {
  async students() {
    const mine = await classes.listMine()
    const active = mine.flatMap(c => c.members.filter(m => m.status === 'ativo').map(m => ({ ...m, classId: c.id, className: c.name })))
    if (!active.length) return []
    const ids = [...new Set(active.map(a => a.student_id))]
    const profs = await db.select('profiles', { id: ids })
    const contexts = await athleteContexts(ids)
    const sessionsRows = await db.select('workout_sessions', { student_id: ids }, { order: 'scheduled_date', asc: false }).catch(() => [])
    return ids.map(id => {
      const own = sessionsRows.filter(s => s.student_id === id)
      const done = own.filter(s => s.status === 'concluida')
      return {
        id,
        profile: profs.find(p => p.id === id) || null,
        context: contexts.find(c => c.user_id === id) || null,
        classes: active.filter(a => a.student_id === id).map(a => a.className),
        sessions: own,
        completed: done.length,
        lastSession: done[0]?.completed_at || done[0]?.scheduled_date || null,
        adherence: own.length ? Math.round((done.length / own.length) * 100) : null
      }
    })
  },
  async pendingRequests() {
    const mine = await classes.listMine()
    const pending = mine.flatMap(c => c.members.filter(m => m.status === 'pendente').map(m => ({ ...m, classId: c.id, className: c.name })))
    if (!pending.length) return []
    const profs = await db.select('profiles', { id: pending.map(p => p.student_id) })
    return pending.map(p => ({ ...p, profile: profs.find(x => x.id === p.student_id) || null }))
  },
  async overview() {
    const [students, mine, pending] = await Promise.all([teacher.students(), classes.listMine(), teacher.pendingRequests()])
    const allSessions = students.flatMap(s => s.sessions)
    const done = allSessions.filter(s => s.status === 'concluida')
    const last30 = done.filter(s => {
      const d = new Date(s.completed_at || s.scheduled_date)
      return (Date.now() - d.getTime()) / 86400000 <= 30
    })
    const avgAdherence = students.filter(s => s.adherence !== null).map(s => s.adherence)
    return {
      students, classes: mine, pending,
      totalStudents: students.length,
      totalClasses: mine.length,
      completed: done.length,
      pendingCount: pending.length,
      last30: last30.length,
      avgAdherence: avgAdherence.length ? Math.round(avgAdherence.reduce((a, b) => a + b, 0) / avgAdherence.length) : null
    }
  }
}

/* ------------------------------ feedback ------------------------------ */
export const feedback = {
  async listFor(studentId) {
    const rows = await db.select('feedback', { student_id: studentId }, { order: 'created_at', asc: false })
    if (!rows.length) return []
    const profs = await db.select('profiles', { id: [...new Set(rows.map(r => r.teacher_id))] })
    return rows.map(r => ({ ...r, teacher: profs.find(p => p.id === r.teacher_id) || null }))
  },
  async send({ studentId, message, planId = null }) {
    const s = await auth.getSession()
    const row = await db.insert('feedback', { teacher_id: s.user.id, student_id: studentId, message, plan_id: planId })
    await db.insert('notifications', {
      user_id: studentId, title: 'Novo feedback do seu treinador', body: message.slice(0, 140),
      type: 'feedback', link: '/evolucao'
    })
    return row
  },
  async markRead(id) { return db.update('feedback', id, { read_at: nowIso() }) },
  async remove(id) { return db.remove('feedback', id) }
}

/* ---------------------------- notificações ---------------------------- */
export const notifications = {
  async list(userId) {
    return db.select('notifications', { user_id: userId }, { order: 'created_at', asc: false, limit: 30 })
  },
  async markAllRead(userId) {
    if (!isSupabaseConfigured) {
      localDb.select('notifications', { user_id: userId }).forEach(n => localDb.update('notifications', n.id, { read_at: nowIso() }))
      return true
    }
    await db.updateWhere('notifications', { user_id: userId }, { read_at: nowIso() })
    return true
  }
}

/* ------------------------------- admin -------------------------------- */
export const admin = {
  async stats() {
    if (!isSupabaseConfigured) {
      const p = localDb.selectAll('profiles')
      return {
        users: p.length,
        students: p.filter(x => ['aluno', 'independente', 'assistido'].includes(x.account_type)).length,
        teachers: p.filter(x => x.account_type === 'professor').length,
        classes: localDb.selectAll('classes').length,
        plans: localDb.selectAll('training_plans').length,
        sessions: localDb.selectAll('workout_sessions').filter(s => s.status === 'concluida').length,
        pending_exercises: localDb.selectAll('exercises').filter(e => e.status === 'pendente').length
      }
    }
    const { data, error } = await supabase.rpc('admin_stats')
    if (error) fail(error.message)
    return data
  },
  async users() {
    const rows = await db.select('profiles', {}, { order: 'created_at', asc: false })
    return rows
  },
  async setRole(userId, role) { return db.update('profiles', userId, { role }) },
  async pendingExercises() {
    return db.select('exercises', { status: 'pendente' }, { order: 'created_at', asc: false })
  },
  async approveExercise(id) { return db.update('exercises', id, { status: 'aprovado' }) },
  async rejectExercise(id) { return db.update('exercises', id, { status: 'rejeitado' }) }
}

/* --------------------------------- IA --------------------------------- */
export const ai = {
  configured: Boolean(AI_ENDPOINT),
  // Nunca simula IA: se não houver endpoint configurado, informa e retorna null.
  async requestAdjustment(payload) {
    if (!AI_ENDPOINT) return { configured: false, data: null }
    try {
      const s = await auth.getSession()
      const res = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(s?.access_token ? { Authorization: `Bearer ${s.access_token}` } : {})
        },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error(`Serviço de IA respondeu ${res.status}`)
      const data = await res.json()
      return { configured: true, data }
    } catch (e) {
      return { configured: true, data: null, error: e.message }
    }
  }
}

/* --------------------------- dados de exemplo ------------------------- */
export const demo = {
  async seedSessions(userId, plan) {
    if (!plan?.weeklySchedule?.length) return 0
    let created = 0
    for (let w = 1; w <= 3; w++) {
      for (const day of plan.weeklySchedule) {
        const skip = (w === 3 && day.dayIndex % 2 === 0)
        if (skip) continue
        const d = new Date()
        d.setDate(d.getDate() - ((4 - w) * 7 - (day.dayIndex % 7)))
        await sessions.log({
          planId: plan.id, dayIndex: day.dayIndex, week: w, studentId: userId,
          status: 'concluida', durationMin: plan.minutesPerSession,
          rpe: 4 + ((day.avgRpe || 5) > 5 ? 2 : 0) + (w === 3 ? 1 : 0),
          quality: 4, pain: false,
          notes: 'DADOS DE EXEMPLO — registros gerados para demonstração.',
          scheduledDate: d.toISOString().slice(0, 10)
        })
        created++
      }
    }
    return created
  },
  async reset() {
    localDb.resetAll()
  }
}

export { isSupabaseConfigured, uid, exerciseById }

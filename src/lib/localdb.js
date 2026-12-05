// ============================================================
// Adaptador LOCAL (modo demonstração)
// Espelha as tabelas do Supabase em localStorage para que o
// sistema seja 100% navegável sem credenciais.
// Os dados ficam apenas no navegador do usuário.
// ============================================================
const PREFIX = 'vp:db:'
const SESSION_KEY = 'vp:session'

const TABLES = [
  'profiles', 'account_types', 'athlete_profiles', 'teachers', 'classes', 'class_members',
  'invitations', 'exercises', 'custom_exercises', 'training_plans', 'training_days',
  'training_exercises', 'workout_sessions', 'exercise_records', 'evaluations',
  'evaluation_results', 'goals', 'feedback', 'notifications', 'ai_recommendations'
]

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36))

const now = () => new Date().toISOString()

function read(table) {
  try {
    const raw = localStorage.getItem(PREFIX + table)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}
function write(table, rows) {
  localStorage.setItem(PREFIX + table, JSON.stringify(rows))
}

export const localDb = {
  select(table, where = {}) {
    let rows = read(table)
    for (const [k, v] of Object.entries(where)) {
      if (v === undefined) continue
      rows = rows.filter(r => {
        if (Array.isArray(v)) return Array.isArray(r[k]) ? r[k].some(x => v.includes(x)) : v.includes(r[k])
        if (Array.isArray(r[k])) return r[k].includes(v)
        return r[k] === v
      })
    }
    return rows
  },
  selectAll(table) { return read(table) },
  insert(table, row) {
    const rows = read(table)
    const full = { id: row.id || uid(), created_at: row.created_at || now(), ...row }
    rows.push(full)
    write(table, rows)
    return full
  },
  update(table, id, patch) {
    const rows = read(table)
    const i = rows.findIndex(r => r.id === id)
    if (i === -1) return null
    rows[i] = { ...rows[i], ...patch, updated_at: now() }
    write(table, rows)
    return rows[i]
  },
  updateWhere(table, where, patch) {
    const rows = read(table)
    let changed = 0
    const out = rows.map(r => {
      const match = Object.entries(where).every(([k, v]) => r[k] === v)
      if (!match) return r
      changed++
      return { ...r, ...patch, updated_at: now() }
    })
    write(table, out)
    return changed
  },
  remove(table, id) {
    const rows = read(table)
    write(table, rows.filter(r => r.id !== id))
  },
  removeWhere(table, where) {
    const rows = read(table)
    write(table, rows.filter(r => !Object.entries(where).every(([k, v]) => r[k] === v)))
  },
  resetAll() {
    TABLES.forEach(t => localStorage.removeItem(PREFIX + t))
    localStorage.removeItem(SESSION_KEY)
  },
  exportAll() {
    const out = {}
    TABLES.forEach(t => { out[t] = read(t) })
    return out
  },
  importAll(obj) {
    TABLES.forEach(t => { if (Array.isArray(obj[t])) write(t, obj[t]) })
  }
}

/* ------------------------------ auth local ----------------------------- */
const USERS_KEY = 'vp:local-users'

const readUsers = () => {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') } catch { return [] }
}
const writeUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u))

async function hash(password, salt) {
  const data = new TextEncoder().encode(`${salt}::${password}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

const makeCode = () => String(Math.floor(100000 + Math.random() * 900000))

export const localAuth = {
  users: readUsers,
  async signUp({ firstName, lastName, email, password }) {
    const users = readUsers()
    const mail = email.toLowerCase().trim()
    if (users.some(u => u.email === mail)) {
      throw new Error('Já existe uma conta com este e-mail. Faça login ou recupere a senha.')
    }
    const salt = uid()
    const code = makeCode()
    const user = {
      id: uid(), email: mail, salt, password_hash: await hash(password, salt),
      first_name: firstName, last_name: lastName, confirmed: false,
      confirmation_code: code, created_at: now()
    }
    users.push(user)
    writeUsers(users)
    localDb.insert('profiles', {
      id: user.id, first_name: firstName, last_name: lastName, email: mail,
      account_type: null, role: 'user', onboarding_completed: false
    })
    return { user, code }
  },
  async verify(email, code) {
    const users = readUsers()
    const u = users.find(x => x.email === email.toLowerCase().trim())
    if (!u) throw new Error('E-mail não encontrado.')
    if (u.confirmed) return u
    if (String(code).trim() !== String(u.confirmation_code)) throw new Error('Código de confirmação inválido.')
    u.confirmed = true
    writeUsers(users)
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user: { id: u.id, email: u.email }, created_at: now() }))
    return u
  },
  async resend(email) {
    const users = readUsers()
    const u = users.find(x => x.email === email.toLowerCase().trim())
    if (!u) throw new Error('E-mail não encontrado.')
    u.confirmation_code = makeCode()
    writeUsers(users)
    return u.confirmation_code
  },
  async signIn(email, password) {
    const users = readUsers()
    const u = users.find(x => x.email === email.toLowerCase().trim())
    if (!u) throw new Error('E-mail ou senha incorretos.')
    const h = await hash(password, u.salt)
    if (h !== u.password_hash) throw new Error('E-mail ou senha incorretos.')
    if (!u.confirmed) {
      const err = new Error('Confirme seu e-mail antes de entrar.')
      err.code = 'email_not_confirmed'
      err.email = u.email
      throw err
    }
    const session = { user: { id: u.id, email: u.email }, created_at: now() }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  },
  getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') } catch { return null }
  },
  signOut() { localStorage.removeItem(SESSION_KEY) },
  async reset(email) {
    const users = readUsers()
    const u = users.find(x => x.email === email.toLowerCase().trim())
    if (!u) return null
    u.recovery_code = makeCode()
    writeUsers(users)
    return u.recovery_code
  },
  async resetWithCode(email, code, password) {
    const users = readUsers()
    const u = users.find(x => x.email === email.toLowerCase().trim())
    if (!u) throw new Error('E-mail não encontrado.')
    if (!u.recovery_code || String(u.recovery_code) !== String(code).trim()) {
      throw new Error('Código de recuperação inválido.')
    }
    u.salt = uid()
    u.password_hash = await hash(password, u.salt)
    u.recovery_code = null
    writeUsers(users)
    return u
  },
  async changePassword(userId, current, next) {
    const users = readUsers()
    const u = users.find(x => x.id === userId)
    if (!u) throw new Error('Usuário não encontrado.')
    const h = await hash(current, u.salt)
    if (h !== u.password_hash) throw new Error('Senha atual incorreta.')
    u.salt = uid()
    u.password_hash = await hash(next, u.salt)
    writeUsers(users)
    return true
  },
  async deleteUser(userId) {
    writeUsers(readUsers().filter(u => u.id !== userId))
    const profileTables = ['profiles', 'athlete_profiles', 'teachers', 'class_members', 'workout_sessions', 'exercise_records', 'evaluations', 'goals', 'notifications', 'ai_recommendations', 'custom_exercises', 'training_plans', 'feedback']
    profileTables.forEach(t => {
      localDb.removeWhere(t, t === 'profiles' || t === 'athlete_profiles' || t === 'teachers' ? { id: userId } : t === 'class_members' ? { student_id: userId } : t === 'evaluations' ? { student_id: userId } : t === 'workout_sessions' ? { student_id: userId } : t === 'exercise_records' ? { student_id: userId } : t === 'goals' || t === 'notifications' || t === 'ai_recommendations' || t === 'custom_exercises' ? { user_id: userId } : t === 'feedback' ? { student_id: userId } : { owner_id: userId })
    })
    localStorage.removeItem(SESSION_KEY)
  }
}

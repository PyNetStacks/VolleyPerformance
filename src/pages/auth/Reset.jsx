import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Lock, KeyRound, AlertTriangle, CheckCircle2 } from 'lucide-react'
import AuthShell from './AuthShell.jsx'
import { auth, isSupabaseConfigured } from '../../lib/api.js'
import { useToast } from '../../components/Toast.jsx'

export default function Reset() {
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { success } = useToast()
  const [hasSession, setHasSession] = useState(false)
  const [form, setForm] = useState({ email: params.get('email') || '', code: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    auth.getSession().then(s => setHasSession(!!s))
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (form.password.length < 8) errs.password = 'Use pelo menos 8 caracteres.'
    if (form.confirm !== form.password) errs.confirm = 'As senhas não coincidem.'
    if (!hasSession && !form.code) errs.code = 'Informe o código recebido.'
    if (!hasSession && !form.email) errs.email = 'Informe seu e-mail.'
    setErrors(errs); setError('')
    if (Object.keys(errs).length) return
    setLoading(true)
    try {
      if (hasSession) {
        await auth.updatePassword(form.password)
      } else {
        await auth.resetWithCode({ email: form.email, code: form.code, password: form.password })
      }
      success('Senha atualizada. Faça login novamente.')
      setDone(true)
      setTimeout(() => nav('/entrar', { replace: true }), 1200)
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  if (done) {
    return (
      <AuthShell title="Senha atualizada">
        <div className="vp-alert vp-alert-success">
          <CheckCircle2 size={18} className="mt-1" /><div className="small">Redirecionando para o login…</div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Definir nova senha" subtitle="Escolha uma senha forte e diferente das anteriores."
      footer={<Link to="/entrar" className="fw-semibold">Voltar ao login</Link>}>
      {error && (
        <div className="vp-alert vp-alert-danger mb-3">
          <AlertTriangle size={17} className="mt-1 flex-shrink-0" /><div className="small">{error}</div>
        </div>
      )}
      <form onSubmit={submit} noValidate>
        {!hasSession && (
          <>
            <div className="mb-3">
              <label className="form-label" htmlFor="email">E-mail</label>
              <input id="email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="code">Código de recuperação</label>
              <div className="vp-input-icon">
                <KeyRound size={16} />
                <input id="code" inputMode="numeric" className={`form-control vp-mono ${errors.code ? 'is-invalid' : ''}`}
                  value={form.code} onChange={e => setForm({ ...form, code: e.target.value.replace(/\s/g, '') })} placeholder="000000" />
              </div>
              {errors.code && <div className="invalid-feedback">{errors.code}</div>}
            </div>
          </>
        )}
        <div className="mb-3">
          <label className="form-label" htmlFor="password">Nova senha</label>
          <div className="vp-input-icon">
            <Lock size={16} />
            <input id="password" type="password" autoComplete="new-password" className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          {errors.password && <div className="invalid-feedback">{errors.password}</div>}
        </div>
        <div className="mb-4">
          <label className="form-label" htmlFor="confirm">Confirmar nova senha</label>
          <div className="vp-input-icon">
            <Lock size={16} />
            <input id="confirm" type="password" autoComplete="new-password" className={`form-control ${errors.confirm ? 'is-invalid' : ''}`}
              value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} />
          </div>
          {errors.confirm && <div className="invalid-feedback">{errors.confirm}</div>}
        </div>
        <button className="btn btn-vp w-100 btn-lg" disabled={loading}>{loading ? 'Salvando…' : 'Salvar nova senha'}</button>
      </form>
    </AuthShell>
  )
}

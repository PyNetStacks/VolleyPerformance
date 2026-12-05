import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, LogIn, AlertTriangle, ArrowRight } from 'lucide-react'
import AuthShell from './AuthShell.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../components/Toast.jsx'

export default function Login() {
  const { signIn, profile } = useAuth()
  const nav = useNavigate()
  const { success } = useToast()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [globalError, setGlobalError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Informe um e-mail válido.'
    if (!form.password) errs.password = 'Informe sua senha.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setLoading(true); setGlobalError('')
    try {
      const r = await signIn(form.email, form.password)
      const p = profile
      success('Bem-vindo de volta.')
      const needsOnboarding = p ? !p.account_type : true
      nav(needsOnboarding ? '/onboarding' : '/app', { replace: true })
      if (r?.user) sessionStorage.setItem('vp:last-login', new Date().toISOString())
    } catch (err) {
      if (err.code === 'email_not_confirmed') {
        nav(`/confirmar?email=${encodeURIComponent(form.email)}`)
        return
      }
      setGlobalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Entrar na plataforma"
      subtitle="Acesse seus treinos, avaliações e evolução."
      footer={<>
        Ainda não tem conta? <Link to="/criar-conta" className="fw-semibold">Criar conta</Link>
      </>}
    >
      {globalError && (
        <div className="vp-alert vp-alert-danger mb-3">
          <AlertTriangle size={17} className="mt-1 flex-shrink-0" />
          <div className="small">{globalError}</div>
        </div>
      )}
      <form onSubmit={submit} noValidate>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">E-mail</label>
          <div className="vp-input-icon">
            <Mail size={16} />
            <input id="email" type="email" autoComplete="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              placeholder="voce@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>
        <div className="mb-2">
          <label className="form-label" htmlFor="password">Senha</label>
          <div className="vp-input-icon">
            <Lock size={16} />
            <input id="password" type="password" autoComplete="current-password" className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              placeholder="Sua senha" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </div>
          {errors.password && <div className="invalid-feedback">{errors.password}</div>}
        </div>
        <div className="d-flex justify-content-end mb-4">
          <Link to="/esqueci-senha" className="small">Esqueci minha senha</Link>
        </div>
        <button className="btn btn-vp w-100 btn-lg" disabled={loading} type="submit">
          {loading ? 'Entrando…' : <>Entrar <LogIn size={17} className="ms-2" /></>}
        </button>
      </form>

      <div className="vp-panel p-3 mt-4">
        <div className="d-flex gap-2 align-items-start">
          <ArrowRight size={16} className="text-primary mt-1 flex-shrink-0" />
          <div className="small text-muted-2">
            É professor? A mesma tela serve para todos os perfis — o painel muda conforme a
            modalidade escolhida no primeiro acesso.
          </div>
        </div>
      </div>
    </AuthShell>
  )
}

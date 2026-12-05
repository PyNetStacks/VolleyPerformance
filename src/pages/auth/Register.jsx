import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react'
import AuthShell from './AuthShell.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { isSupabaseConfigured } from '../../lib/api.js'

export default function Register() {
  const { signUp } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '', terms: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(null)
  const [globalError, setGlobalError] = useState('')

  const strength = (() => {
    const p = form.password
    let s = 0
    if (p.length >= 8) s++
    if (/[A-Z]/.test(p)) s++
    if (/[0-9]/.test(p)) s++
    if (/[^A-Za-z0-9]/.test(p)) s++
    return s
  })()

  const validate = () => {
    const errs = {}
    if (form.firstName.trim().length < 2) errs.firstName = 'Informe seu nome.'
    if (form.lastName.trim().length < 2) errs.lastName = 'Informe seu sobrenome.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Informe um e-mail válido.'
    if (form.password.length < 8) errs.password = 'Use pelo menos 8 caracteres.'
    else if (strength < 2) errs.password = 'Combine maiúsculas, números ou símbolos.'
    if (form.confirm !== form.password) errs.confirm = 'As senhas não coincidem.'
    if (!form.terms) errs.terms = 'É necessário aceitar os termos para continuar.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true); setGlobalError('')
    try {
      const r = await signUp({ ...form })
      if (r.needsConfirmation === false) {
        nav('/onboarding', { replace: true })
        return
      }
      setDone({ email: form.email, code: r.code || null })
    } catch (err) {
      setGlobalError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <AuthShell title="Confirme seu e-mail" subtitle={`Enviamos as instruções para ${done.email}.`}
        footer={<Link to="/entrar" className="fw-semibold">Voltar ao login</Link>}>
        <div className="vp-alert vp-alert-info mb-3">
          <ShieldCheck size={18} className="mt-1 flex-shrink-0" />
          <div className="small">
            A confirmação é obrigatória para liberar as áreas protegidas da plataforma.
            {isSupabaseConfigured
              ? ' Abra o e-mail e clique no link ou use o código de 6 dígitos.'
              : ' Nesta demonstração local o código é exibido abaixo.'}
          </div>
        </div>
        {!isSupabaseConfigured && done.code && (
          <div className="vp-card vp-card-pad text-center mb-3">
            <div className="vp-eyebrow mb-2">Modo demonstração — código gerado</div>
            <div className="vp-display fs-2 vp-mono">{done.code}</div>
            <div className="small text-muted-2 mt-2">Em produção este código chega apenas por e-mail.</div>
          </div>
        )}
        <Link to={`/confirmar?email=${encodeURIComponent(done.email)}`} className="btn btn-vp w-100 btn-lg">
          Inserir código de confirmação
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Criar sua conta"
      subtitle="Comece pelo básico. Você escolhe a modalidade no próximo passo."
      footer={<>Já tem conta? <Link to="/entrar" className="fw-semibold">Entrar</Link></>}
    >
      {globalError && (
        <div className="vp-alert vp-alert-danger mb-3">
          <AlertTriangle size={17} className="mt-1 flex-shrink-0" /><div className="small">{globalError}</div>
        </div>
      )}
      <form onSubmit={submit} noValidate>
        <div className="row g-3 mb-3">
          <div className="col-6">
            <label className="form-label" htmlFor="firstName">Nome</label>
            <div className="vp-input-icon">
              <User size={16} />
              <input id="firstName" className={`form-control ${errors.firstName ? 'is-invalid' : ''}`} autoComplete="given-name"
                value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} placeholder="Ana" />
            </div>
            {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
          </div>
          <div className="col-6">
            <label className="form-label" htmlFor="lastName">Sobrenome</label>
            <input id="lastName" className={`form-control ${errors.lastName ? 'is-invalid' : ''}`} autoComplete="family-name"
              value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} placeholder="Souza" />
            {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">E-mail</label>
          <div className="vp-input-icon">
            <Mail size={16} />
            <input id="email" type="email" autoComplete="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="voce@email.com" />
          </div>
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="password">Senha</label>
          <div className="vp-input-icon">
            <Lock size={16} />
            <input id="password" type="password" autoComplete="new-password" className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Mínimo 8 caracteres" />
          </div>
          <div className="d-flex gap-1 mt-2">
            {[1, 2, 3, 4].map(n => (
              <span key={n} style={{
                height: 4, flex: 1, borderRadius: 9,
                background: strength >= n ? (strength <= 2 ? '#F5A524' : '#22C55E') : 'rgba(255,255,255,.08)'
              }} />
            ))}
          </div>
          {errors.password && <div className="invalid-feedback">{errors.password}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="confirm">Confirmar senha</label>
          <div className="vp-input-icon">
            <Lock size={16} />
            <input id="confirm" type="password" autoComplete="new-password" className={`form-control ${errors.confirm ? 'is-invalid' : ''}`}
              value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="Repita a senha" />
          </div>
          {errors.confirm && <div className="invalid-feedback">{errors.confirm}</div>}
        </div>
        <div className="form-check mb-4">
          <input className="form-check-input" type="checkbox" id="terms" checked={form.terms}
            onChange={e => setForm({ ...form, terms: e.target.checked })} />
          <label className="form-check-label small text-muted-2" htmlFor="terms">
            Aceito os termos de uso e a política de privacidade, incluindo o tratamento de dados
            de treino para personalização do programa.
          </label>
          {errors.terms && <div className="invalid-feedback">{errors.terms}</div>}
        </div>
        <button className="btn btn-vp w-100 btn-lg" disabled={loading} type="submit">
          {loading ? 'Criando conta…' : 'Criar conta'}
        </button>
      </form>
      <div className="d-flex align-items-center gap-2 small text-muted-2 mt-3">
        <CheckCircle2 size={15} className="text-success" />
        Confirmação de e-mail real, senha protegida e dados isolados por usuário.
      </div>
    </AuthShell>
  )
}

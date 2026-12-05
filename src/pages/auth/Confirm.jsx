import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Mail, KeyRound, CheckCircle2, AlertTriangle } from 'lucide-react'
import AuthShell from './AuthShell.jsx'
import { auth, isSupabaseConfigured } from '../../lib/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../components/Toast.jsx'

export default function Confirm() {
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { reload, user } = useAuth()
  const { success } = useToast()
  const [email, setEmail] = useState(params.get('email') || '')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resent, setResent] = useState(null)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    // Fluxo por link: o Supabase cria a sessão automaticamente
    if (isSupabaseConfigured && user) {
      const t = setTimeout(async () => { await reload(); nav('/onboarding', { replace: true }) }, 800)
      return () => clearTimeout(t)
    }
  }, [user, nav, reload])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !code) { setError('Informe o e-mail e o código recebido.'); return }
    setLoading(true)
    try {
      await auth.confirmEmail({ email, token: code })
      await reload()
      success('E-mail confirmado. Bem-vindo à plataforma.')
      setOk(true)
      setTimeout(() => nav('/onboarding', { replace: true }), 900)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const resend = async () => {
    setError('')
    try {
      const c = await auth.resendConfirmation(email)
      setResent(c || 'enviado')
      success('Novo código enviado.')
    } catch (err) { setError(err.message) }
  }

  if (ok) {
    return (
      <AuthShell title="E-mail confirmado" subtitle="Sua conta está ativa.">
        <div className="vp-alert vp-alert-success">
          <CheckCircle2 size={18} className="mt-1 flex-shrink-0" />
          <div className="small">Redirecionando para a escolha da modalidade…</div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Confirmar e-mail"
      subtitle="Digite o código de 6 dígitos enviado para o seu e-mail."
      footer={<>Já confirmou? <Link to="/entrar" className="fw-semibold">Entrar</Link></>}
    >
      {error && (
        <div className="vp-alert vp-alert-danger mb-3">
          <AlertTriangle size={17} className="mt-1 flex-shrink-0" /><div className="small">{error}</div>
        </div>
      )}
      {resent && (
        <div className="vp-alert vp-alert-info mb-3">
          <div className="small">
            Código reenviado. {!isSupabaseConfigured && resent !== 'enviado' && <>No modo demonstração o novo código é <b className="vp-mono">{resent}</b>.</>}
          </div>
        </div>
      )}
      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">E-mail</label>
          <div className="vp-input-icon">
            <Mail size={16} />
            <input id="email" type="email" className="form-control" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="voce@email.com" />
          </div>
        </div>
        <div className="mb-4">
          <label className="form-label" htmlFor="code">Código de confirmação</label>
          <div className="vp-input-icon">
            <KeyRound size={16} />
            <input id="code" inputMode="numeric" maxLength={8} className="form-control vp-mono"
              style={{ letterSpacing: '.35em', fontSize: '1.1rem' }} value={code}
              onChange={e => setCode(e.target.value.replace(/\s/g, ''))} placeholder="000000" />
          </div>
          <div className="form-text">Você também pode confirmar clicando no link do e-mail.</div>
        </div>
        <button className="btn btn-vp w-100 btn-lg" disabled={loading} type="submit">
          {loading ? 'Confirmando…' : 'Confirmar e continuar'}
        </button>
      </form>
      <button className="btn btn-vp-ghost w-100 mt-2" onClick={resend} type="button">Reenviar código</button>
    </AuthShell>
  )
}

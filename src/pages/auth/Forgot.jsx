import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, AlertTriangle, ShieldCheck } from 'lucide-react'
import AuthShell from './AuthShell.jsx'
import { auth, isSupabaseConfigured } from '../../lib/api.js'

export default function Forgot() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Informe um e-mail válido.'); return }
    setLoading(true); setError('')
    try {
      const c = await auth.requestPasswordReset(email)
      setCode(c)
      setSent(true)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <AuthShell
      title="Recuperar senha"
      subtitle="Enviaremos um código de recuperação para o seu e-mail."
      footer={<Link to="/entrar" className="fw-semibold">Voltar ao login</Link>}
    >
      {error && (
        <div className="vp-alert vp-alert-danger mb-3">
          <AlertTriangle size={17} className="mt-1 flex-shrink-0" /><div className="small">{error}</div>
        </div>
      )}
      {sent ? (
        <div>
          <div className="vp-alert vp-alert-info mb-3">
            <ShieldCheck size={18} className="mt-1 flex-shrink-0" />
            <div className="small">
              Se existir uma conta para <b>{email}</b>, as instruções foram enviadas.
              {!isSupabaseConfigured && code && <> No modo demonstração, o código é <b className="vp-mono">{code}</b>.</>}
            </div>
          </div>
          <button className="btn btn-vp w-100 btn-lg" onClick={() => nav(`/redefinir-senha?email=${encodeURIComponent(email)}`)}>
            Inserir código e nova senha
          </button>
          <button className="btn btn-vp-ghost w-100 mt-2" onClick={() => setSent(false)}>Usar outro e-mail</button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <div className="mb-4">
            <label className="form-label" htmlFor="email">E-mail cadastrado</label>
            <div className="vp-input-icon">
              <Mail size={16} />
              <input id="email" type="email" className="form-control" value={email}
                onChange={e => setEmail(e.target.value)} placeholder="voce@email.com" autoComplete="email" />
            </div>
          </div>
          <button className="btn btn-vp w-100 btn-lg" disabled={loading}>{loading ? 'Enviando…' : 'Enviar instruções'}</button>
        </form>
      )}
    </AuthShell>
  )
}

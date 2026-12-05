import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Settings as SettingsIcon, ShieldCheck, KeyRound, Trash2, LogOut, Download, Database,
  AlertTriangle, CheckCircle2, RefreshCw, Sparkles, UserCog
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { auth, profiles, plans as plansApi, demo, isSupabaseConfigured } from '../lib/api.js'
import { backendLabel } from '../lib/supabaseClient.js'
import { ACCOUNT_TYPES, accountTypeName } from '../data/categories.js'
import { Card, PageHeader, SectionTitle, Chip, ConfirmDialog, Loader } from '../components/ui.jsx'
import { useToast } from '../components/Toast.jsx'

export default function Settings() {
  const { user, profile, signOut, reload, setProfile } = useAuth()
  const nav = useNavigate()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(true)
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [type, setType] = useState('')
  const [saving, setSaving] = useState(false)
  const [delOpen, setDelOpen] = useState(false)
  const [delText, setDelText] = useState('')
  const [resetOpen, setResetOpen] = useState(false)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    if (profile) { setType(profile.account_type || ''); setLoading(false) }
  }, [profile])

  const changePassword = async () => {
    if (pw.next.length < 8) { error('A nova senha precisa ter pelo menos 8 caracteres.'); return }
    if (pw.next !== pw.confirm) { error('As senhas não coincidem.'); return }
    setSaving(true)
    try {
      await auth.changePassword(user.id, pw.current, pw.next)
      success('Senha alterada com sucesso.')
      setPw({ current: '', next: '', confirm: '' })
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  const changeType = async () => {
    if (!type || type === profile.account_type) return
    setSaving(true)
    try {
      const p = await profiles.setAccountType(user.id, type)
      setProfile(p)
      await reload()
      success(`Modalidade alterada para ${accountTypeName(type)}.`)
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  const exportData = () => {
    const payload = {
      exportado_em: new Date().toISOString(),
      perfil: profile,
      observacao: 'Exportação de dados pessoais da plataforma VOLLEY PERFORMANCE.'
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `volley-performance-dados-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    success('Exportação gerada.')
  }

  const seed = async () => {
    setSeeding(true)
    try {
      const row = await plansApi.active(user.id)
      if (!row) { error('Crie ou gere um plano antes de carregar dados de exemplo.'); return }
      const plan = await plansApi.hydrate(row)
      const n = await demo.seedSessions(user.id, plan)
      success(`${n} sessões de exemplo criadas, identificadas como DADOS DE EXEMPLO.`)
    } catch (e) { error(e.message) } finally { setSeeding(false) }
  }

  const deleteAccount = async () => {
    if (delText.trim().toUpperCase() !== 'EXCLUIR') { error('Digite EXCLUIR para confirmar.'); return }
    setSaving(true)
    try {
      await auth.deleteAccount(user.id)
      success('Conta excluída.')
      nav('/', { replace: true })
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  const resetLocal = async () => {
    await demo.reset()
    window.location.href = '/'
  }

  if (loading) return <Loader label="Abrindo configurações…" />

  return (
    <>
      <PageHeader eyebrow="Configurações" title="Conta e privacidade" icon={SettingsIcon}
        subtitle="Segurança, modalidade de conta, dados e integração com o backend." />

      <div className="row g-3">
        <div className="col-lg-6">
          <Card className="vp-card-pad mb-3">
            <SectionTitle title="Backend e armazenamento" subtitle="Onde seus dados estão sendo gravados agora" />
            <div className={`vp-alert ${isSupabaseConfigured ? 'vp-alert-success' : 'vp-alert-warn'}`}>
              {isSupabaseConfigured ? <CheckCircle2 size={18} className="mt-1 flex-shrink-0" /> : <Database size={18} className="mt-1 flex-shrink-0" />}
              <div className="small" style={{ lineHeight: 1.6 }}>
                <b>{backendLabel}.</b>{' '}
                {isSupabaseConfigured
                  ? 'Autenticação, banco PostgreSQL, políticas RLS e Storage estão ativos no seu projeto Supabase.'
                  : 'Neste modo, os dados ficam no localStorage deste navegador — ideal para avaliar o produto. Para uso real, configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY e execute os arquivos SQL de supabase/.'}
              </div>
            </div>
            {!isSupabaseConfigured && (
              <div className="d-grid gap-2 mt-3">
                <button className="btn btn-vp-ghost btn-sm" onClick={async () => {
                  const p = await profiles.update(user.id, { role: 'admin' })
                  setProfile(p); success('Modo administrador ativado (somente demonstração local).')
                }}>
                  <ShieldCheck size={14} className="me-2" />Ativar modo administrador (demo)
                </button>
                <button className="btn btn-vp-ghost btn-sm" onClick={seed} disabled={seeding}>
                  <Sparkles size={14} className="me-2" />{seeding ? 'Gerando…' : 'Carregar histórico de exemplo'}
                </button>
                <button className="btn btn-vp-danger btn-sm" onClick={() => setResetOpen(true)}>
                  <RefreshCw size={14} className="me-2" />Apagar todos os dados locais
                </button>
              </div>
            )}
            <div className="small text-muted-2 mt-3">
              Em produção, nunca use a chave <code>service_role</code> no frontend. A chave pública
              <code> anon</code> é protegida pelas políticas RLS.
            </div>
          </Card>

          <Card className="vp-card-pad">
            <SectionTitle title="Modalidade da conta" subtitle="Muda a experiência e as permissões" />
            <select className="form-select mb-2" value={type} onChange={e => setType(e.target.value)}>
              {ACCOUNT_TYPES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <div className="small text-muted-2 mb-3">
              Ao trocar para professor, você ganha acesso ao painel de turmas. Ao trocar para aluno,
              é necessário um código de convite para receber treinos.
            </div>
            <button className="btn btn-vp btn-sm" onClick={changeType} disabled={saving || type === profile.account_type}>
              <UserCog size={14} className="me-2" />Salvar modalidade
            </button>
          </Card>
        </div>

        <div className="col-lg-6">
          <Card className="vp-card-pad mb-3">
            <SectionTitle title="Alterar senha" subtitle="Mínimo de 8 caracteres" />
            <div className="d-grid gap-2">
              <div>
                <label className="form-label">Senha atual</label>
                <input type="password" autoComplete="current-password" className="form-control" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Nova senha</label>
                <input type="password" autoComplete="new-password" className="form-control" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Confirmar nova senha</label>
                <input type="password" autoComplete="new-password" className="form-control" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} />
              </div>
            </div>
            <button className="btn btn-vp btn-sm mt-3" onClick={changePassword} disabled={saving}>
              <KeyRound size={14} className="me-2" />Alterar senha
            </button>
          </Card>

          <Card className="vp-card-pad mb-3">
            <SectionTitle title="Sessão e dados" />
            <div className="d-flex flex-wrap gap-2">
              <button className="btn btn-vp-ghost btn-sm" onClick={exportData}><Download size={14} className="me-2" />Exportar meus dados</button>
              <button className="btn btn-vp-ghost btn-sm" onClick={async () => { await signOut(); nav('/entrar') }}>
                <LogOut size={14} className="me-2" />Encerrar sessão
              </button>
            </div>
            <div className="small text-muted-2 mt-3">
              A exportação contém seus dados de perfil. Registros de treino e avaliações ficam disponíveis
              nas respectivas áreas do aplicativo.
            </div>
          </Card>

          <Card className="vp-card-pad" style={{ borderColor: 'rgba(240,68,56,.35)' }}>
            <SectionTitle title="Excluir conta" subtitle="Ação permanente e irreversível" />
            <div className="vp-alert vp-alert-danger">
              <AlertTriangle size={18} className="mt-1 flex-shrink-0" />
              <div className="small" style={{ lineHeight: 1.6 }}>
                Perfil, planos, registros e avaliações serão removidos. Se você for professor, os alunos
                perdem o vínculo com suas turmas. Esta ação não pode ser desfeita.
              </div>
            </div>
            <button className="btn btn-vp-danger btn-sm mt-2" onClick={() => setDelOpen(true)}>
              <Trash2 size={14} className="me-2" />Quero excluir minha conta
            </button>
          </Card>
        </div>
      </div>

      <ConfirmDialog open={delOpen} onClose={() => { setDelOpen(false); setDelText('') }} danger loading={saving}
        title="Excluir conta definitivamente" confirmLabel="Excluir minha conta"
        onConfirm={deleteAccount}
        message={<>
          <p className="mb-2">Para confirmar, digite <b>EXCLUIR</b> no campo abaixo.</p>
          <input className="form-control" value={delText} onChange={e => setDelText(e.target.value)} placeholder="EXCLUIR" />
        </>} />

      <ConfirmDialog open={resetOpen} onClose={() => setResetOpen(false)} danger confirmLabel="Apagar tudo"
        title="Apagar dados locais" onConfirm={resetLocal}
        message="Todos os dados de demonstração deste navegador serão apagados, incluindo contas locais. Você será redirecionado para a página inicial." />
    </>
  )
}

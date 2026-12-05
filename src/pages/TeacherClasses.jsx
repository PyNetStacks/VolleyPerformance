import { useEffect, useState } from 'react'
import { Users, Plus, Copy, RefreshCw, Check, X, Trash2, KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { classes as classesApi } from '../lib/api.js'
import { LEVELS, levelName, WEEKDAYS } from '../data/categories.js'
import { Card, PageHeader, Loader, EmptyState, Chip, Modal, SectionTitle, Avatar, fullName, DataRow } from '../components/ui.jsx'
import { useToast } from '../components/Toast.jsx'
import { fmtDate } from '../lib/metrics.js'

export default function TeacherClasses() {
  const { user } = useAuth()
  const { success, error } = useToast()
  const [list, setList] = useState([])
  const [members, setMembers] = useState({})
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', level: 'iniciante' })
  const [saving, setSaving] = useState(false)
  const [selected, setSelected] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const rows = await classesApi.listMine()
      setList(rows)
      const map = {}
      for (const c of rows) map[c.id] = await classesApi.members(c.id)
      setMembers(map)
      if (selected) setSelected(rows.find(r => r.id === selected.id) || null)
    } catch (e) { error(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [user])

  const create = async () => {
    if (form.name.trim().length < 3) { error('Informe um nome com pelo menos 3 caracteres.'); return }
    setSaving(true)
    try {
      await classesApi.create(form)
      success('Turma criada e código gerado.')
      setCreateOpen(false)
      setForm({ name: '', description: '', level: 'iniciante' })
      load()
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  const copy = async (code) => {
    try { await navigator.clipboard.writeText(code); success('Código copiado.') } catch { error('Copie manualmente: ' + code) }
  }

  const approve = async (m) => {
    try { await classesApi.approve(m.id); success('Aluno aprovado.'); load() } catch (e) { error(e.message) }
  }
  const removeMember = async (m) => {
    if (!window.confirm(`Remover ${fullName(m.profile)} desta turma? O histórico de treino permanece com o atleta.`)) return
    try { await classesApi.removeMember(m.id); success('Aluno removido da turma.'); load() } catch (e) { error(e.message) }
  }
  const regen = async (c) => {
    try { const code = await classesApi.regenerateCode(c.id); success(`Novo código: ${code}`); load() } catch (e) { error(e.message) }
  }
  const archive = async (c) => {
    if (!window.confirm(`Arquivar a turma ${c.name}? Os vínculos deixam de aparecer como ativos.`)) return
    try { await classesApi.update(c.id, { archived: true }); success('Turma arquivada.'); load() } catch (e) { error(e.message) }
  }

  if (loading) return <Loader label="Carregando turmas…" />

  return (
    <>
      <PageHeader eyebrow="Professor" title="Turmas e convites" icon={Users}
        subtitle="Cada turma gera um código exclusivo. O atleta solicita a vinculação e você aprova antes de liberar treinos."
        actions={<button className="btn btn-vp" onClick={() => setCreateOpen(true)}><Plus size={16} className="me-2" />Nova turma</button>} />

      {list.length === 0 ? (
        <Card className="vp-card-pad">
          <EmptyState icon={Users} title="Nenhuma turma criada"
            description="Crie sua primeira turma, compartilhe o código e comece a acompanhar atletas."
            action={<button className="btn btn-vp" onClick={() => setCreateOpen(true)}>Criar turma</button>} />
        </Card>
      ) : (
        <div className="row g-3">
          {list.map(c => {
            const ms = members[c.id] || []
            const pending = ms.filter(m => m.status === 'pendente')
            const active = ms.filter(m => m.status === 'ativo')
            return (
              <div className="col-lg-6" key={c.id}>
                <Card className="vp-card-pad h-100">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <h2 className="h5 mb-1">{c.name}</h2>
                      <div className="small text-muted-2">{c.description || 'Sem descrição'} · {c.level ? levelName(c.level) : 'nível livre'}</div>
                    </div>
                    <Chip tone={c.archived ? 'danger' : 'green'}>{c.archived ? 'arquivada' : 'ativa'}</Chip>
                  </div>

                  <div className="vp-panel p-3 my-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="vp-eyebrow">Código de convite</span>
                      <button className="btn btn-sm btn-vp-ghost" onClick={() => copy(c.invite_code)}><Copy size={13} className="me-1" />Copiar</button>
                    </div>
                    <div className="vp-display fs-3 vp-mono" style={{ letterSpacing: '.12em' }}>{c.invite_code}</div>
                    <div className="small text-muted-2 mt-1">O atleta usa este código no primeiro acesso ou na tela de vinculação.</div>
                  </div>

                  <div className="d-flex flex-wrap gap-2 mb-3">
                    <Chip tone="blue">{active.length} ativos</Chip>
                    <Chip tone={pending.length ? 'amber' : ''}>{pending.length} pendentes</Chip>
                    <Chip>Criada em {fmtDate(c.created_at)}</Chip>
                  </div>

                  {pending.length > 0 && (
                    <>
                      <SectionTitle title="Solicitações" subtitle="Aprove ou recuse a entrada" />
                      {pending.map(m => (
                        <div key={m.id} className="vp-panel p-2 px-3 mb-2 d-flex align-items-center gap-2">
                          <Avatar profile={m.profile} />
                          <div className="flex-grow-1 min-w-0">
                            <div className="small fw-semibold text-truncate">{fullName(m.profile)}</div>
                            <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{m.profile?.email}</div>
                          </div>
                          <button className="btn btn-sm btn-vp-green" onClick={() => approve(m)} aria-label="Aprovar"><Check size={14} /></button>
                          <button className="btn btn-sm btn-vp-danger" onClick={() => removeMember(m)} aria-label="Recusar"><X size={14} /></button>
                        </div>
                      ))}
                    </>
                  )}

                  <div className="d-flex flex-wrap gap-2 mt-3">
                    <button className="btn btn-sm btn-vp-ghost" onClick={() => setSelected(c)}><Users size={14} className="me-1" />Ver alunos</button>
                    <button className="btn btn-sm btn-vp-ghost" onClick={() => regen(c)}><RefreshCw size={14} className="me-1" />Novo código</button>
                    {!c.archived && <button className="btn btn-sm btn-vp-danger" onClick={() => archive(c)}>Arquivar</button>}
                  </div>
                </Card>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Nova turma" icon={Users} size="sm"
        subtitle="Um código de convite será gerado automaticamente."
        footer={<><button className="btn btn-vp-ghost" onClick={() => setCreateOpen(false)}>Cancelar</button><button className="btn btn-vp" onClick={create} disabled={saving}>Criar turma</button></>}>
        <div className="d-grid gap-3">
          <div>
            <label className="form-label">Nome da turma</label>
            <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Sub-17 — Masculino" />
          </div>
          <div>
            <label className="form-label">Nível predominante</label>
            <select className="form-select" value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
              {LEVELS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Descrição</label>
            <textarea className="form-control" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Objetivo, horários, categoria…" />
          </div>
        </div>
      </Modal>

      <Modal open={!!selected} onClose={() => setSelected(null)} size="lg" title={selected?.name || 'Turma'}
        subtitle={`${(members[selected?.id] || []).filter(m => m.status === 'ativo').length} atletas ativos`}>
        {selected && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <Chip className="vp-mono" icon={KeyRound}>{selected.invite_code}</Chip>
              <button className="btn btn-sm btn-vp-ghost" onClick={() => copy(selected.invite_code)}><Copy size={13} className="me-1" />Copiar código</button>
            </div>
            {(members[selected.id] || []).length === 0 && <div className="small text-muted-2">Nenhum atleta nesta turma ainda.</div>}
            {(members[selected.id] || []).map(m => (
              <div key={m.id} className="vp-panel p-2 px-3 mb-2 d-flex align-items-center gap-2">
                <Avatar profile={m.profile} />
                <div className="flex-grow-1 min-w-0">
                  <div className="small fw-semibold">{fullName(m.profile)}</div>
                  <div className="text-muted-2" style={{ fontSize: '.7rem' }}>
                    {m.context?.position ? `${m.context.position} · ${m.context.level || ''}` : m.profile?.email}
                  </div>
                </div>
                <Chip tone={m.status === 'ativo' ? 'green' : m.status === 'pendente' ? 'amber' : ''}>{m.status}</Chip>
                {m.status === 'pendente' && <button className="btn btn-sm btn-vp-green" onClick={() => approve(m)}>Aprovar</button>}
                <button className="btn btn-sm btn-icon btn-vp-danger" onClick={() => removeMember(m)} aria-label="Remover"><Trash2 size={13} /></button>
              </div>
            ))}
          </>
        )}
      </Modal>
    </>
  )
}

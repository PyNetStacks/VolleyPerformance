import { useEffect, useMemo, useState } from 'react'
import { ClipboardCheck, Plus, Trash2, Info, TrendingUp, TrendingDown, Minus, Target } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { useAuth } from '../context/AuthContext.jsx'
import { evaluations as evalApi, athleteContexts } from '../lib/api.js'
import { EVALUATION_TESTS, POSITION_METHODOLOGY } from '../data/methodology.js'
import { positionName, levelName } from '../data/categories.js'
import { Card, PageHeader, Loader, EmptyState, Chip, SectionTitle, Modal, DataRow } from '../components/ui.jsx'
import { fmtDate } from '../lib/metrics.js'
import { useToast } from '../components/Toast.jsx'

const typeLabel = { inicial: 'Inicial', periodica: 'Periódica', final: 'Final', livre: 'Livre' }

export default function EvaluationsPage() {
  const { user } = useAuth()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(true)
  const [list, setList] = useState([])
  const [ctx, setCtx] = useState(null)
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'periodica', date: new Date().toISOString().slice(0, 10), notes: '', results: {} })

  const load = async () => {
    setLoading(true)
    const [evals, contexts] = await Promise.all([evalApi.list(user.id), athleteContexts([user.id])])
    setList(evals)
    setCtx(contexts[0] || null)
    setLoading(false)
  }
  useEffect(() => { load() }, [user])

  const recommended = useMemo(() => {
    const keys = POSITION_METHODOLOGY[ctx?.position || 'universal']?.keyTests || []
    return EVALUATION_TESTS.filter(t => keys.includes(t.id))
  }, [ctx])

  const others = useMemo(() => EVALUATION_TESTS.filter(t => !recommended.some(r => r.id === t.id)), [recommended])

  const openNew = () => {
    setForm({
      name: list.length === 0 ? 'Avaliação inicial' : 'Avaliação periódica',
      type: list.length === 0 ? 'inicial' : 'periodica',
      date: new Date().toISOString().slice(0, 10),
      notes: '',
      results: Object.fromEntries(recommended.map(t => [t.id, '']))
    })
    setOpen(true)
  }

  const save = async () => {
    const results = Object.entries(form.results)
      .filter(([, v]) => v !== '' && v !== null)
      .map(([testId, value]) => {
        const t = EVALUATION_TESTS.find(x => x.id === testId)
        return { testId, value, unit: t?.unit, notes: '' }
      })
    if (!form.name.trim()) { error('Dê um nome à avaliação.'); return }
    if (!results.length) { error('Registre pelo menos um resultado.'); return }
    setSaving(true)
    try {
      await evalApi.create({ studentId: user.id, name: form.name, type: form.type, notes: form.notes, performedOn: form.date, results })
      success('Avaliação registrada.')
      setOpen(false)
      load()
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  const remove = async (id) => {
    if (!window.confirm('Excluir esta avaliação e seus resultados?')) return
    try { await evalApi.remove(id); success('Avaliação excluída.'); setDetail(null); load() } catch (e) { error(e.message) }
  }

  const comparison = useMemo(() => {
    if (list.length < 2) return []
    const sorted = [...list].sort((a, b) => new Date(a.performed_on) - new Date(b.performed_on))
    const first = sorted[0]
    const last = sorted[sorted.length - 1]
    const ids = [...new Set(first.results.map(r => r.test_id))]
    return ids.map(id => {
      const test = EVALUATION_TESTS.find(t => t.id === id)
      const a = first.results.find(r => r.test_id === id)
      const b = last.results.find(r => r.test_id === id)
      if (!a || !b) return null
      return { name: test?.name || id, anterior: Number(a.value), atual: Number(b.value), unit: test?.unit, direction: test?.direction }
    }).filter(Boolean)
  }, [list])

  if (loading) return <Loader label="Carregando avaliações…" />

  return (
    <>
      <PageHeader eyebrow="Avaliações" title="Medir para evoluir com critério" icon={ClipboardCheck}
        subtitle="Testes específicos para a sua posição. A comparação é sempre com o seu próprio histórico — nunca com outro atleta."
        actions={<button className="btn btn-vp" onClick={openNew}><Plus size={16} className="me-2" />Nova avaliação</button>} />

      <div className="row g-3 mb-4">
        <div className="col-lg-4">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Seu perfil de avaliação" />
            <DataRow label="Posição" value={ctx?.position ? positionName(ctx.position) : 'Não informada'} />
            <DataRow label="Nível" value={ctx?.level ? levelName(ctx.level) : 'Não informado'} />
            <DataRow label="Avaliações registradas" value={list.length} />
            <DataRow label="Última avaliação" value={list[0] ? fmtDate(list[0].performed_on) : '—'} />
            <div className="vp-alert vp-alert-info mt-3">
              <Info size={16} className="mt-1 flex-shrink-0" />
              <div className="small" style={{ lineHeight: 1.55 }}>
                Os testes recomendados mudam conforme a posição. Se você mudar de função, gere uma nova
                avaliação inicial para ter uma base justa.
              </div>
            </div>
          </Card>
        </div>

        <div className="col-lg-8">
          <Card className="vp-card-pad h-100">
            <SectionTitle title="Testes recomendados para sua posição" subtitle="Instruções completas em cada teste" />
            <div className="row g-2">
              {[...recommended, ...others.slice(0, 3)].map(t => (
                <div className="col-md-6" key={t.id}>
                  <div className="vp-panel p-3 h-100">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                      <div className="small fw-semibold">{t.name}</div>
                      <Chip>{t.unit}</Chip>
                    </div>
                    <div className="small text-muted-2 vp-clamp-3" style={{ lineHeight: 1.5 }}>{t.instructions}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {comparison.length > 0 && (
        <Card className="vp-card-pad mb-4">
          <SectionTitle title="Comparação entre avaliações" subtitle={`${fmtDate([...list].sort((a,b)=>new Date(a.performed_on)-new Date(b.performed_on))[0]?.performed_on)} → ${fmtDate(list[0]?.performed_on)}`} />
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparison} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval={0} angle={-12} textAnchor="end" height={50} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '.75rem' }} />
                <Bar dataKey="anterior" name="Primeira" fill="#4b5563" radius={[6, 6, 0, 0]} />
                <Bar dataKey="atual" name="Atual" fill="#247BFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card className="vp-card-pad">
        <SectionTitle title="Histórico de avaliações" subtitle="Clique para ver todos os resultados" />
        {list.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="Nenhuma avaliação registrada"
            description="Registre a avaliação inicial antes de começar o ciclo. Ela é a base para medir sua evolução de verdade."
            action={<button className="btn btn-vp" onClick={openNew}>Registrar avaliação inicial</button>} />
        ) : (
          <div className="row g-3">
            {list.map(e => (
              <div className="col-md-6 col-lg-4" key={e.id}>
                <button className="vp-panel p-3 w-100 text-start h-100" onClick={() => setDetail(e)} style={{ color: 'inherit' }}>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <div className="small fw-semibold">{e.name}</div>
                      <div className="text-muted-2" style={{ fontSize: '.72rem' }}>{fmtDate(e.performed_on)}</div>
                    </div>
                    <Chip tone={e.type === 'inicial' ? 'blue' : e.type === 'final' ? 'green' : ''}>{typeLabel[e.type]}</Chip>
                  </div>
                  {e.results.slice(0, 3).map(r => {
                    const t = EVALUATION_TESTS.find(x => x.id === r.test_id)
                    return (
                      <div key={r.id} className="d-flex justify-content-between small py-1" style={{ borderTop: '1px dashed var(--vp-line)' }}>
                        <span className="text-muted-2">{t?.name || r.test_id}</span>
                        <b className="vp-mono">{r.value} {r.unit}</b>
                      </div>
                    )
                  })}
                  {e.results.length > 3 && <div className="text-muted-2 mt-1" style={{ fontSize: '.68rem' }}>+{e.results.length - 3} resultados</div>}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.name || 'Avaliação'} size="sm"
        subtitle={detail ? `${fmtDate(detail.performed_on)} · ${typeLabel[detail.type]}` : ''}
        footer={<><button className="btn btn-vp-danger" onClick={() => remove(detail.id)}><Trash2 size={14} className="me-2" />Excluir</button><button className="btn btn-vp-ghost" onClick={() => setDetail(null)}>Fechar</button></>}>
        {detail?.notes && <p className="small text-muted-2">{detail.notes}</p>}
        {detail?.results.map(r => {
          const t = EVALUATION_TESTS.find(x => x.id === r.test_id)
          return <DataRow key={r.id} label={t?.name || r.test_id} value={`${r.value} ${r.unit || ''}`} mono />
        })}
        <div className="small text-muted-2 mt-3">
          Compare apenas com o seu próprio histórico. Idades, níveis e posições diferentes não são comparáveis.
        </div>
      </Modal>

      <Modal open={open} onClose={() => setOpen(false)} size="lg" title="Registrar avaliação" icon={ClipboardCheck}
        subtitle="Preencha apenas os testes realizados. Campos vazios são ignorados."
        footer={<><button className="btn btn-vp-ghost" onClick={() => setOpen(false)}>Cancelar</button><button className="btn btn-vp" onClick={save} disabled={saving}>{saving ? 'Salvando…' : 'Salvar avaliação'}</button></>}>
        <div className="row g-3 mb-3">
          <div className="col-md-5">
            <label className="form-label">Nome</label>
            <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="col-md-3">
            <label className="form-label">Tipo</label>
            <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              {Object.entries(typeLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label">Data</label>
            <input type="date" className="form-control" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
        </div>

        <div className="vp-eyebrow mb-2">Resultados</div>
        <div className="d-grid gap-2 mb-3">
          {[...recommended, ...others].map(t => (
            <div className="vp-panel p-2 px-3" key={t.id}>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <div className="flex-grow-1">
                  <div className="small fw-semibold">{t.name} <span className="text-muted-2">({t.unit})</span></div>
                  {recommended.some(r => r.id === t.id) && <Chip tone="blue" className="mt-1">recomendado para {positionName(ctx?.position || 'universal')}</Chip>}
                </div>
                <input type="number" step="0.1" className="form-control form-control-sm" style={{ maxWidth: 120 }}
                  placeholder="valor" value={form.results[t.id] ?? ''}
                  onChange={e => setForm({ ...form, results: { ...form.results, [t.id]: e.target.value } })} />
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="form-label">Observações (opcional)</label>
          <textarea className="form-control" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>
      </Modal>
    </>
  )
}

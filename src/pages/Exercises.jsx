import { useEffect, useMemo, useState } from 'react'
import { Search, Filter, Plus, Dumbbell, X, ShieldCheck, Pencil, Trash2, SlidersHorizontal } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { exercises as exApi } from '../lib/api.js'
import { CATEGORIES, POSITIONS, LEVELS, EQUIPMENT, LOCATIONS, categoryName } from '../data/categories.js'
import { Card, PageHeader, Loader, ErrorState, EmptyState, Chip, Modal, SectionTitle, ChoiceCard } from '../components/ui.jsx'
import ExerciseCard from '../components/ExerciseCard.jsx'
import ExerciseDetail from '../components/ExerciseDetail.jsx'
import { useToast } from '../components/Toast.jsx'

const emptyForm = {
  name: '', category: 'tecnica', level: 'intermediario', positions: ['universal'],
  objective: '', equipment: ['Bola de voleibol'], locations: ['Quadra'],
  sets: '3', reps: '10', duration: 10, rest: '60 s',
  instructions: '', errors: '', safety: '', visibility: 'privado'
}

export default function ExercisesPage() {
  const { user, profile } = useAuth()
  const { success, error } = useToast()
  const [all, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [filters, setFilters] = useState({ q: '', category: '', level: '', position: '', equipment: '', mine: false })
  const [showFilters, setShowFilters] = useState(false)
  const [detail, setDetail] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async (force = false) => {
    setLoading(true); setLoadError('')
    try {
      const list = await exApi.all({ force })
      setAll(list)
    } catch (e) { setLoadError(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return all.filter(e => {
      if (filters.mine && !e.is_custom) return false
      if (filters.category && e.category !== filters.category) return false
      if (filters.level && e.level !== filters.level) return false
      if (filters.position && !(e.positions || []).includes(filters.position)) return false
      if (filters.equipment && !(e.equipment || []).includes(filters.equipment)) return false
      if (filters.q) {
        const q = filters.q.toLowerCase()
        const hay = [e.name, e.objective, e.capacity, e.muscles, categoryName(e.category)].join(' ').toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [all, filters])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setFormOpen(true) }
  const openEdit = (ex) => {
    setEditing(ex)
    setForm({
      name: ex.name, category: ex.category, level: ex.level, positions: ex.positions || [],
      objective: ex.objective || '', equipment: ex.equipment || [], locations: ex.locations || [],
      sets: ex.sets || '', reps: ex.reps || '', duration: ex.duration || 10, rest: ex.rest || '',
      instructions: (ex.steps || []).join('\n'), errors: (ex.errors || []).join('\n'),
      safety: ex.safety || '', visibility: 'privado'
    })
    setFormOpen(true)
  }

  const toggleArray = (key, value) => setForm(f => ({
    ...f,
    [key]: f[key].includes(value) ? f[key].filter(x => x !== value) : [...f[key], value]
  }))

  const save = async () => {
    if (!form.name.trim() || form.name.trim().length < 3) { error('Dê um nome com pelo menos 3 caracteres.'); return }
    if (!form.objective.trim()) { error('Descreva o objetivo do exercício.'); return }
    setSaving(true)
    try {
      if (editing) {
        await exApi.updateCustom(editing.id, form)
        success('Exercício atualizado.')
      } else {
        await exApi.createCustom(user.id, form)
        success('Exercício criado na sua biblioteca.')
      }
      setFormOpen(false)
      await load(true)
    } catch (e) { error(e.message) } finally { setSaving(false) }
  }

  const remove = async (ex) => {
    if (!window.confirm(`Excluir o exercício “${ex.name}”? Planos que usam este exercício não poderão mais exibi-lo.`)) return
    try {
      await exApi.removeCustom(ex.dbId)
      success('Exercício excluído.')
      setDetail(null)
      await load(true)
    } catch (e) { error(e.message) }
  }

  const activeFilters = Object.entries(filters).filter(([k, v]) => v && k !== 'q').length

  if (loading) return <Loader label="Abrindo a biblioteca…" />
  if (loadError) return <ErrorState message={loadError} onRetry={() => load(true)} />

  return (
    <>
      <PageHeader eyebrow="Biblioteca" title="Exercícios de voleibol" icon={Dumbbell}
        subtitle={`${all.length} exercícios revisados tecnicamente, com execução, erros, correções, variações e segurança.`}
        actions={<>
          <button className="btn btn-vp-ghost" onClick={() => setShowFilters(v => !v)}>
            <SlidersHorizontal size={16} className="me-2" />Filtros {activeFilters > 0 && <span className="badge bg-primary ms-1">{activeFilters}</span>}
          </button>
          <button className="btn btn-vp" onClick={openCreate}><Plus size={16} className="me-2" />Novo exercício</button>
        </>} />

      <Card className="vp-card-pad mb-3">
        <div className="row g-2 align-items-center">
          <div className="col-md-6">
            <div className="vp-input-icon">
              <Search size={16} />
              <input className="form-control" placeholder="Buscar por nome, objetivo, capacidade ou músculo…"
                value={filters.q} onChange={e => setFilters({ ...filters, q: e.target.value })} aria-label="Buscar exercícios" />
            </div>
          </div>
          <div className="col-md-6">
            <div className="d-flex gap-2 justify-content-md-end">
              <button className={`btn btn-sm ${filters.mine ? 'btn-vp' : 'btn-vp-ghost'}`} onClick={() => setFilters({ ...filters, mine: !filters.mine })}>
                Meus exercícios
              </button>
              <button className="btn btn-sm btn-vp-ghost" onClick={() => setFilters({ q: '', category: '', level: '', position: '', equipment: '', mine: false })}>
                Limpar
              </button>
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="row g-2 mt-3 pt-3" style={{ borderTop: '1px solid var(--vp-line)' }}>
            <div className="col-6 col-md-3">
              <label className="form-label">Nível</label>
              <select className="form-select form-select-sm" value={filters.level} onChange={e => setFilters({ ...filters, level: e.target.value })}>
                <option value="">Todos</option>
                {LEVELS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label">Posição</label>
              <select className="form-select form-select-sm" value={filters.position} onChange={e => setFilters({ ...filters, position: e.target.value })}>
                <option value="">Todas</option>
                {POSITIONS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label">Equipamento</label>
              <select className="form-select form-select-sm" value={filters.equipment} onChange={e => setFilters({ ...filters, equipment: e.target.value })}>
                <option value="">Todos</option>
                {EQUIPMENT.map(eq => <option key={eq} value={eq}>{eq}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label">Duração máxima</label>
              <select className="form-select form-select-sm" value={filters.maxDuration || ''} onChange={e => setFilters({ ...filters, maxDuration: e.target.value })}>
                <option value="">Qualquer</option>
                <option value="10">até 10 min</option>
                <option value="15">até 15 min</option>
                <option value="20">até 20 min</option>
              </select>
            </div>
          </div>
        )}

        <div className="d-flex gap-2 overflow-auto mt-3 pb-1" style={{ scrollbarWidth: 'thin' }}>
          <button className={`btn btn-sm flex-shrink-0 ${!filters.category ? 'btn-vp' : 'btn-vp-ghost'}`} onClick={() => setFilters({ ...filters, category: '' })}>Todas</button>
          {CATEGORIES.map(c => (
            <button key={c.id} className={`btn btn-sm flex-shrink-0 ${filters.category === c.id ? 'btn-vp' : 'btn-vp-ghost'}`}
              onClick={() => setFilters({ ...filters, category: filters.category === c.id ? '' : c.id })}>
              {c.name}
            </button>
          ))}
        </div>
      </Card>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="small text-muted-2">{filtered.length} resultado(s)</div>
        <div className="d-flex gap-2">
          {filters.category && <Chip tone="blue">{categoryName(filters.category)} <button className="btn p-0 ms-1 text-reset" onClick={() => setFilters({ ...filters, category: '' })} aria-label="Remover filtro"><X size={11} /></button></Chip>}
          {filters.mine && <Chip tone="green">Meus exercícios</Chip>}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="vp-card-pad">
          <EmptyState icon={Dumbbell} title="Nenhum exercício encontrado"
            description="Ajuste os filtros ou crie um exercício próprio para a sua realidade."
            action={<button className="btn btn-vp" onClick={openCreate}>Criar exercício</button>} />
        </Card>
      ) : (
        <div className="row g-3">
          {filtered.map(e => (
            <div className="col-sm-6 col-lg-4" key={e.dbId || e.id}>
              <ExerciseCard exercise={e} onClick={() => setDetail(e)} />
            </div>
          ))}
        </div>
      )}

      <ExerciseDetail exercise={detail} open={!!detail} onClose={() => setDetail(null)}
        onStart={detail?.is_custom ? undefined : undefined} />

      {detail?.is_custom && (
        <div className="d-flex justify-content-end gap-2 mt-2">
          <button className="btn btn-sm btn-vp-ghost" onClick={() => { openEdit(detail); setDetail(null) }}><Pencil size={14} className="me-1" />Editar</button>
          <button className="btn btn-sm btn-vp-danger" onClick={() => remove(detail)}><Trash2 size={14} className="me-1" />Excluir</button>
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} size="lg" icon={Dumbbell}
        title={editing ? 'Editar exercício' : 'Novo exercício'}
        subtitle="Exercícios próprios não alteram a biblioteca oficial e ficam disponíveis apenas para você."
        footer={<>
          <button className="btn btn-vp-ghost" onClick={() => setFormOpen(false)}>Cancelar</button>
          <button className="btn btn-vp" onClick={save} disabled={saving}>{saving ? 'Salvando…' : 'Salvar exercício'}</button>
        </>}>
        <div className="row g-3">
          <div className="col-md-8">
            <label className="form-label" htmlFor="exname">Nome do exercício</label>
            <input id="exname" className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Recepção com deslocamento em diagonal" />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="excat">Categoria</label>
            <select id="excat" className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="exlvl">Nível</label>
            <select id="exlvl" className="form-select" value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
              {LEVELS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="exobj">Objetivo</label>
            <input id="exobj" className="form-control" value={form.objective} onChange={e => setForm({ ...form, objective: e.target.value })} placeholder="O que este exercício desenvolve?" />
          </div>
          <div className="col-12">
            <label className="form-label">Posições indicadas</label>
            <div className="d-flex flex-wrap gap-2">
              {POSITIONS.map(p => (
                <button key={p.id} type="button" className={`btn btn-sm ${form.positions.includes(p.id) ? 'btn-vp' : 'btn-vp-ghost'}`}
                  onClick={() => toggleArray('positions', p.id)}>{p.name}</button>
              ))}
            </div>
          </div>
          <div className="col-md-6">
            <label className="form-label">Equipamentos</label>
            <div className="d-flex flex-wrap gap-2">
              {EQUIPMENT.map(eq => (
                <button key={eq} type="button" className={`btn btn-sm ${form.equipment.includes(eq) ? 'btn-vp' : 'btn-vp-ghost'}`}
                  onClick={() => toggleArray('equipment', eq)}>{eq}</button>
              ))}
            </div>
          </div>
          <div className="col-md-6">
            <label className="form-label">Locais</label>
            <div className="d-flex flex-wrap gap-2">
              {LOCATIONS.map(l => (
                <button key={l} type="button" className={`btn btn-sm ${form.locations.includes(l) ? 'btn-vp' : 'btn-vp-ghost'}`}
                  onClick={() => toggleArray('locations', l)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label" htmlFor="exsets">Séries</label>
            <input id="exsets" className="form-control" value={form.sets} onChange={e => setForm({ ...form, sets: e.target.value })} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label" htmlFor="exreps">Repetições</label>
            <input id="exreps" className="form-control" value={form.reps} onChange={e => setForm({ ...form, reps: e.target.value })} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label" htmlFor="exdur">Duração (min)</label>
            <input id="exdur" type="number" min="1" className="form-control" value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label" htmlFor="exrest">Descanso</label>
            <input id="exrest" className="form-control" value={form.rest} onChange={e => setForm({ ...form, rest: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="exsteps">Execução passo a passo (uma instrução por linha)</label>
            <textarea id="exsteps" className="form-control" rows={5} value={form.instructions}
              onChange={e => setForm({ ...form, instructions: e.target.value })} placeholder={'Posicione os pés…\nDesloque-se…\nExecute o movimento…'} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="exerr">Erros comuns (um por linha)</label>
            <textarea id="exerr" className="form-control" rows={3} value={form.errors} onChange={e => setForm({ ...form, errors: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label" htmlFor="exsafe">Cuidados de segurança</label>
            <textarea id="exsafe" className="form-control" rows={3} value={form.safety} onChange={e => setForm({ ...form, safety: e.target.value })} />
          </div>
        </div>
      </Modal>
    </>
  )
}

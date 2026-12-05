import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ClipboardList, CalendarDays, Dumbbell, TrendingUp, ClipboardCheck,
  User, Settings, LogOut, Bell, Menu, X, Trophy, Users, GraduationCap, ShieldCheck, Sparkles,
  AlertTriangle, ChevronRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { notifications as notifApi, isSupabaseConfigured } from '../lib/api.js'
import { Avatar, fullName, Chip } from './ui.jsx'
import { accountTypeName } from '../data/categories.js'

const NAV_ATHLETE = [
  { to: '/app', label: 'Início', icon: LayoutDashboard, end: true },
  { to: '/app/treino', label: 'Meu treinamento', icon: ClipboardList },
  { to: '/app/calendario', label: 'Calendário', icon: CalendarDays },
  { to: '/app/exercicios', label: 'Exercícios', icon: Dumbbell },
  { to: '/app/evolucao', label: 'Minha evolução', icon: TrendingUp },
  { to: '/app/avaliacoes', label: 'Avaliações', icon: ClipboardCheck },
  { to: '/app/perfil', label: 'Perfil', icon: User },
  { to: '/app/configuracoes', label: 'Configurações', icon: Settings }
]
const NAV_TEACHER = [
  { to: '/app/professor', label: 'Painel do professor', icon: GraduationCap, end: true },
  { to: '/app/professor/turmas', label: 'Turmas e convites', icon: Users },
  { to: '/app/professor/alunos', label: 'Alunos', icon: ClipboardList },
  { to: '/app/professor/planos', label: 'Planos de treino', icon: ClipboardCheck },
  { to: '/app/exercicios', label: 'Biblioteca', icon: Dumbbell },
  { to: '/app/perfil', label: 'Perfil', icon: User },
  { to: '/app/configuracoes', label: 'Configurações', icon: Settings }
]
const NAV_ADMIN = [
  { to: '/app/admin', label: 'Administração', icon: ShieldCheck, end: true },
  { to: '/app/exercicios', label: 'Biblioteca', icon: Dumbbell },
  { to: '/app/perfil', label: 'Perfil', icon: User },
  { to: '/app/configuracoes', label: 'Configurações', icon: Settings }
]

const BOTTOM = {
  athlete: [
    { to: '/app', label: 'Início', icon: LayoutDashboard, end: true },
    { to: '/app/treino', label: 'Treino', icon: ClipboardList },
    { to: '/app/calendario', label: 'Agenda', icon: CalendarDays },
    { to: '/app/evolucao', label: 'Evolução', icon: TrendingUp },
    { to: '/app/perfil', label: 'Perfil', icon: User }
  ],
  teacher: [
    { to: '/app/professor', label: 'Painel', icon: GraduationCap, end: true },
    { to: '/app/professor/turmas', label: 'Turmas', icon: Users },
    { to: '/app/professor/alunos', label: 'Alunos', icon: ClipboardList },
    { to: '/app/professor/planos', label: 'Planos', icon: ClipboardCheck },
    { to: '/app/perfil', label: 'Perfil', icon: User }
  ],
  admin: [
    { to: '/app/admin', label: 'Admin', icon: ShieldCheck, end: true },
    { to: '/app/exercicios', label: 'Biblioteca', icon: Dumbbell },
    { to: '/app/perfil', label: 'Perfil', icon: User }
  ]
}

export default function Layout() {
  const { profile, user, signOut, isDemo } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const [items, setItems] = useState([])
  const [banner, setBanner] = useState(isDemo)

  const isTeacher = profile?.account_type === 'professor'
  const isAdmin = profile?.role === 'admin'
  const navItems = isAdmin ? NAV_ADMIN : isTeacher ? NAV_TEACHER : NAV_ATHLETE
  const bottom = isAdmin ? BOTTOM.admin : isTeacher ? BOTTOM.teacher : BOTTOM.athlete

  useEffect(() => { setMobileOpen(false); setBellOpen(false) }, [loc.pathname])

  useEffect(() => {
    if (!user) return
    notifApi.list(user.id).then(setItems).catch(() => {})
  }, [user, loc.pathname])

  const unread = useMemo(() => items.filter(n => !n.read_at).length, [items])

  const doLogout = async () => {
    await signOut()
    nav('/entrar', { replace: true })
  }

  const sidebar = (
    <div className="d-flex flex-column h-100">
      <Link to="/app" className="vp-brand">
        <span className="vp-brand-mark"><Trophy size={19} /></span>
        <span>
          <span className="vp-brand-name d-block">VOLLEY</span>
          <span className="vp-brand-sub d-block">PERFORMANCE</span>
        </span>
      </Link>

      <div className="flex-grow-1 mt-2">
        <div className="vp-nav-label">Principal</div>
        {navItems.slice(0, 6).map(i => (
          <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `vp-nav-link mb-1 ${isActive ? 'active' : ''}`}>
            <i.icon size={17} /><span>{i.label}</span>
          </NavLink>
        ))}
        <div className="vp-nav-label">Conta</div>
        {navItems.slice(6).map(i => (
          <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `vp-nav-link mb-1 ${isActive ? 'active' : ''}`}>
            <i.icon size={17} /><span>{i.label}</span>
          </NavLink>
        ))}
        {profile?.account_type === 'assistido' && (
          <>
            <div className="vp-nav-label">Programa</div>
            <NavLink to="/app/questionario" className={({ isActive }) => `vp-nav-link mb-1 ${isActive ? 'active' : ''}`}>
              <Sparkles size={17} /><span>Refazer questionário</span>
            </NavLink>
          </>
        )}
      </div>

      <div className="vp-panel p-2 mt-3">
        <div className="d-flex align-items-center gap-2 px-1 py-1">
          <Avatar profile={profile} />
          <div className="flex-grow-1 min-w-0">
            <div className="small fw-semibold text-truncate">{fullName(profile)}</div>
            <div className="text-muted-2" style={{ fontSize: '.7rem' }}>{accountTypeName(profile?.account_type)}</div>
          </div>
          <button className="btn btn-sm btn-icon btn-vp-ghost" onClick={doLogout} title="Encerrar sessão" aria-label="Encerrar sessão">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="vp-shell">
      <aside className="vp-sidebar d-none d-lg-block">{sidebar}</aside>

      {mobileOpen && (
        <div className="vp-modal-backdrop d-lg-none" style={{ zIndex: 60 }} onMouseDown={(e) => { if (e.target === e.currentTarget) setMobileOpen(false) }}>
          <div className="vp-sidebar d-block" style={{ borderRadius: 16, height: 'auto', minHeight: 420, width: 280 }}>
            <div className="d-flex justify-content-end mb-2">
              <button className="btn btn-sm btn-icon btn-vp-ghost" onClick={() => setMobileOpen(false)}><X size={16} /></button>
            </div>
            {sidebar}
          </div>
        </div>
      )}

      <div className="vp-content">
        {banner && isDemo && (
          <div className="d-flex align-items-start gap-2 px-3 py-2" style={{ background: 'rgba(245,165,36,.12)', borderBottom: '1px solid rgba(245,165,36,.28)', fontSize: '.76rem', lineHeight: 1.45 }}>
            <AlertTriangle size={15} className="text-warning flex-shrink-0 mt-1" />
            <div className="flex-grow-1" style={{ color: '#f8d39a' }}>
              <b>Modo demonstração:</b> os dados são salvos apenas neste navegador. Configure o Supabase para uso real.
            </div>
            <button className="btn btn-sm p-0 text-muted-2" onClick={() => setBanner(false)} aria-label="Fechar aviso"><X size={14} /></button>
          </div>
        )}

        <div className="vp-topbar">
          <div className="d-flex align-items-center gap-2">
            <button className="btn btn-sm btn-icon btn-vp-ghost d-lg-none" onClick={() => setMobileOpen(true)} aria-label="Abrir menu">
              <Menu size={18} />
            </button>
            <div>
              <div className="text-muted-2" style={{ fontSize: '.7rem' }}>Olá, {profile?.first_name || 'atleta'}</div>
              <div className="fw-semibold d-none d-sm-block" style={{ fontSize: '.82rem' }}>
                {isTeacher ? 'Painel do treinador' : isAdmin ? 'Administração' : 'Seu desempenho hoje'}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {!isSupabaseConfigured && <Chip tone="amber" className="d-none d-md-inline-flex">Demo local</Chip>}
            <div className="position-relative">
              <button className="btn btn-sm btn-icon btn-vp-ghost position-relative" onClick={() => setBellOpen(v => !v)} aria-label="Notificações">
                <Bell size={17} />
                {unread > 0 && (
                  <span className="position-absolute top-0 end-0 translate-middle badge rounded-pill bg-primary" style={{ fontSize: '.6rem' }}>
                    {unread}
                  </span>
                )}
              </button>
              {bellOpen && (
                <div className="vp-card position-absolute end-0 mt-2 p-2" style={{ width: 320, zIndex: 40 }}>
                  <div className="d-flex justify-content-between align-items-center px-2 py-1">
                    <span className="vp-eyebrow">Notificações</span>
                    {unread > 0 && (
                      <button className="btn btn-sm p-0 small" onClick={async () => {
                        await notifApi.markAllRead(user.id)
                        setItems(items.map(i => ({ ...i, read_at: new Date().toISOString() })))
                      }}>Marcar lidas</button>
                    )}
                  </div>
                  <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                    {items.length === 0 && <div className="small text-muted-2 p-3">Nenhuma notificação.</div>}
                    {items.slice(0, 8).map(n => (
                      <Link key={n.id} to={n.link || '/app'} className="d-block p-2 rounded-3 text-decoration-none" style={{ background: n.read_at ? 'transparent' : 'rgba(36,123,255,.08)' }}>
                        <div className="small fw-semibold">{n.title}</div>
                        <div className="small text-muted-2" style={{ lineHeight: 1.45 }}>{n.body}</div>
                        <div className="text-muted-2" style={{ fontSize: '.65rem' }}>
                          {new Date(n.created_at).toLocaleDateString('pt-BR')}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Link to="/app/perfil" className="d-flex align-items-center gap-2 text-decoration-none">
              <Avatar profile={profile} />
              <div className="d-none d-md-block">
                <div className="small fw-semibold" style={{ lineHeight: 1.1 }}>{profile?.first_name}</div>
                <div className="text-muted-2" style={{ fontSize: '.68rem' }}>{accountTypeName(profile?.account_type)}</div>
              </div>
              <ChevronRight size={14} className="text-muted-2 d-none d-md-block" />
            </Link>
          </div>
        </div>

        <main className="vp-main">
          <Outlet />
        </main>

        <nav className="vp-bottom-nav" aria-label="Navegação principal">
          {bottom.map(i => (
            <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => isActive ? 'active' : ''}>
              <i.icon size={20} /><span>{i.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}

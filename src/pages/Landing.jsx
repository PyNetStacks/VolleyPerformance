import { Link } from 'react-router-dom'
import {
  ArrowRight, Activity, ClipboardList, Sparkles, ShieldCheck, LineChart, Users,
  Target, Zap, Brain, Dumbbell, ChevronRight, PlayCircle, CheckCircle2, Trophy
} from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { Chip } from '../components/ui.jsx'

const evolution = [
  { semana: 'S1', tecnica: 42, fisico: 38, decisao: 35 },
  { semana: 'S2', tecnica: 48, fisico: 44, decisao: 41 },
  { semana: 'S3', tecnica: 55, fisico: 51, decisao: 47 },
  { semana: 'S4', tecnica: 58, fisico: 57, decisao: 52 },
  { semana: 'S5', tecnica: 66, fisico: 62, decisao: 58 },
  { semana: 'S6', tecnica: 72, fisico: 68, decisao: 65 }
]

const features = [
  { icon: Target, title: 'Programa por posição', text: 'Levantador, oposto, ponteiro, central, líbero e universal têm metodologias e prioridades próprias — não um treino genérico.' },
  { icon: ClipboardList, title: 'Exercícios com instrução real', text: 'Cada exercício traz execução passo a passo, erros comuns, correções, variações e cuidados de segurança.' },
  { icon: LineChart, title: 'Evolução comparada a você', text: 'Gráficos de frequência, carga, qualidade e avaliações. A referência é o seu próprio histórico, nunca outro atleta.' },
  { icon: Users, title: 'Professor e aluno conectados', text: 'Turmas, códigos de convite, treinos atribuídos, feedback e acompanhamento individual em um só lugar.' },
  { icon: Brain, title: 'Assistente com regras claras', text: 'O gerador seleciona exercícios da biblioteca revisada e respeita nível, equipamentos, tempo e recuperação.' },
  { icon: ShieldCheck, title: 'Privacidade por padrão', text: 'Cada atleta acessa apenas os próprios dados. Informações de saúde ficam privadas e nunca são expostas ao professor.' }
]

const modalities = [
  { icon: Users, tag: '01', title: 'Aluno vinculado', text: 'Receba treinos do seu professor, execute, registre resultados e receba feedback.', to: '/criar-conta' },
  { icon: ClipboardList, tag: '02', title: 'Professor / Treinador', text: 'Crie turmas, convide atletas, monte treinos e acompanhe a evolução de cada um.', to: '/criar-conta' },
  { icon: Dumbbell, tag: '03', title: 'Atleta independente', text: 'Monte sua própria rotina com a biblioteca completa e cronograma semanal.', to: '/criar-conta' },
  { icon: Sparkles, tag: '04', title: 'Treinador inteligente', text: 'Responda o questionário e receba um ciclo periodizado para o seu perfil.', to: '/criar-conta' }
]

const steps = [
  { title: 'Diagnóstico', text: 'Questionário de nível, posição, disponibilidade, estrutura e objetivos.' },
  { title: 'Programa', text: 'Ciclo de 4 a 6 semanas com distribuição de intensidade e metas.' },
  { title: 'Execução', text: 'Sessões guiadas, com registro de séries, RPE, dor e qualidade.' },
  { title: 'Ajuste', text: 'O próximo ciclo parte dos seus registros — não de um aumento automático.' }
]

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', overflow: 'hidden' }}>
      <div className="container" style={{ maxWidth: 1180 }}>
        <header className="vp-nav-public">
          <Link to="/" className="vp-brand p-0">
            <span className="vp-brand-mark"><Trophy size={20} /></span>
            <span>
              <span className="vp-brand-name d-block">VOLLEY</span>
              <span className="vp-brand-sub d-block">PERFORMANCE</span>
            </span>
          </Link>
          <nav className="d-none d-lg-flex align-items-center gap-4">
            <a className="text-muted-2 small fw-semibold" href="#plataforma">Plataforma</a>
            <a className="text-muted-2 small fw-semibold" href="#modalidades">Modalidades</a>
            <a className="text-muted-2 small fw-semibold" href="#metodo">Método</a>
            <a className="text-muted-2 small fw-semibold" href="#evolucao">Evolução</a>
          </nav>
          <div className="d-flex gap-2">
            <Link to="/entrar" className="btn btn-sm btn-vp-ghost px-3">Entrar</Link>
            <Link to="/criar-conta" className="btn btn-sm btn-vp px-3">Criar conta</Link>
          </div>
        </header>

        {/* HERO */}
        <section className="vp-hero row align-items-center g-4 g-lg-5 pb-4">
          <div className="col-lg-6">
            <Chip tone="blue" icon={Activity} className="mb-3">Plataforma de treinamento de voleibol</Chip>
            <h1 className="vp-display vp-hero-title mb-3">
              Sua evolução não<br />acontece por acaso.<br />
              <span className="vp-gradient-text">Ela é construída.</span>
            </h1>
            <p className="text-muted-2 mb-4" style={{ fontSize: '1.05rem', lineHeight: 1.7, maxWidth: 520 }}>
              Treinos específicos para a sua posição, o seu nível e a sua rotina.
              Técnica, força, decisão e recuperação organizadas em um plano que
              acompanha o que você registra — com biblioteca técnica revisada.
            </p>
            <div className="d-flex flex-wrap gap-2 mb-4">
              <Link to="/criar-conta" className="btn btn-vp btn-lg">
                Começar agora <ArrowRight size={17} className="ms-1" />
              </Link>
              <a href="#plataforma" className="btn btn-vp-ghost btn-lg">
                <PlayCircle size={18} className="me-2" /> Conhecer a plataforma
              </a>
            </div>
            <div className="d-flex flex-wrap gap-4 text-muted-2 small">
              <span className="d-flex align-items-center gap-2"><CheckCircle2 size={15} className="text-success" /> 45 exercícios técnicos</span>
              <span className="d-flex align-items-center gap-2"><CheckCircle2 size={15} className="text-success" /> 18 categorias</span>
              <span className="d-flex align-items-center gap-2"><CheckCircle2 size={15} className="text-success" /> 6 posições</span>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="vp-hero-visual p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="vp-eyebrow">Painel do atleta</div>
                  <div className="fw-bold">Ciclo de 6 semanas</div>
                </div>
                <Chip tone="green"><span className="vp-dot" /> Em progresso</Chip>
              </div>
              <div className="row g-2 mb-3">
                {[
                  { l: 'Frequência', v: '86%', t: 'text-success' },
                  { l: 'Sessões', v: '14', t: '' },
                  { l: 'RPE médio', v: '6,4', t: '' }
                ].map(k => (
                  <div className="col-4" key={k.l}>
                    <div className="vp-panel p-2 px-3">
                      <div className="vp-eyebrow" style={{ fontSize: '.6rem' }}>{k.l}</div>
                      <div className={`fw-bold vp-mono fs-5 ${k.t}`}>{k.v}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ height: 210 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={evolution} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gTec" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#247BFF" stopOpacity={0.6} />
                        <stop offset="100%" stopColor="#247BFF" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gFis" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22C55E" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="semana" tickLine={false} axisLine={false} />
                    <YAxis hide domain={[20, 85]} />
                    <Tooltip />
                    <Area type="monotone" dataKey="tecnica" name="Técnica" stroke="#247BFF" strokeWidth={2.4} fill="url(#gTec)" />
                    <Area type="monotone" dataKey="fisico" name="Físico" stroke="#22C55E" strokeWidth={2.2} fill="url(#gFis)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="d-flex justify-content-between small text-muted-2 mt-2">
                <span>Dados ilustrativos de exemplo</span>
                <span className="d-flex align-items-center gap-3">
                  <span className="d-flex align-items-center gap-1"><i style={{ width: 8, height: 8, borderRadius: 2, background: '#247BFF', display: 'inline-block' }} /> Técnica</span>
                  <span className="d-flex align-items-center gap-1"><i style={{ width: 8, height: 8, borderRadius: 2, background: '#22C55E', display: 'inline-block' }} /> Físico</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FAIXA */}
        <section className="py-4">
          <div className="vp-panel p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="vp-display fs-4 text-white">4 modalidades.</div>
              <div className="text-muted-2 small d-none d-md-block">Um sistema construído para atletas, professores e treinadores.</div>
            </div>
            <div className="d-flex flex-wrap gap-2">
              {['Aluno', 'Professor', 'Independente', 'Assistido'].map(t => <Chip key={t}>{t}</Chip>)}
            </div>
          </div>
        </section>

        {/* PLATAFORMA */}
        <section id="plataforma" className="vp-section">
          <div className="text-center mb-5">
            <div className="vp-eyebrow mb-2">O que existe dentro</div>
            <h2 className="vp-display fs-1 mb-3">Tecnologia esportiva,<br />não um app de treino genérico.</h2>
            <p className="text-muted-2 mx-auto mb-0" style={{ maxWidth: 620 }}>
              Cada parte da plataforma existe para resolver um problema real de quem treina voleibol:
              falta de método, falta de referência técnica e falta de acompanhamento.
            </p>
          </div>
          <div className="row g-3">
            {features.map(f => (
              <div className="col-md-6 col-lg-4" key={f.title}>
                <div className="vp-card vp-card-hover vp-card-pad h-100">
                  <div className="vp-feature-icon mb-3"><f.icon size={21} /></div>
                  <h3 className="h6 mb-2">{f.title}</h3>
                  <p className="small text-muted-2 mb-0" style={{ lineHeight: 1.65 }}>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MODALIDADES */}
        <section id="modalidades" className="vp-section">
          <div className="row align-items-end mb-4 g-3">
            <div className="col-lg-7">
              <div className="vp-eyebrow mb-2">Quatro formas de usar</div>
              <h2 className="vp-display fs-1 mb-0">Escolha como você<br />quer evoluir.</h2>
            </div>
            <div className="col-lg-5">
              <p className="text-muted-2 mb-0">
                No primeiro acesso você define sua modalidade. É possível alterar depois,
                e cada modalidade tem sua própria experiência — não é apenas uma permissão diferente.
              </p>
            </div>
          </div>
          <div className="row g-3">
            {modalities.map(m => (
              <div className="col-md-6" key={m.title}>
                <div className="vp-card vp-card-hover p-4 h-100 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="vp-feature-icon"><m.icon size={21} /></div>
                    <span className="vp-eyebrow">{m.tag}</span>
                  </div>
                  <h3 className="h5 mb-2">{m.title}</h3>
                  <p className="small text-muted-2 flex-grow-1" style={{ lineHeight: 1.65 }}>{m.text}</p>
                  <Link to={m.to} className="small fw-semibold d-inline-flex align-items-center gap-1 mt-2">
                    Criar conta <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MÉTODO */}
        <section id="metodo" className="vp-section">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5">
              <div className="vp-eyebrow mb-2">Como o plano é construído</div>
              <h2 className="vp-display fs-1 mb-3">Regras antes de<br />intensidade.</h2>
              <p className="text-muted-2 mb-4" style={{ lineHeight: 1.7 }}>
                O gerador cruza posição, nível, objetivos, dias disponíveis, local, equipamentos
                e limitações antes de escolher qualquer exercício. Depois organiza aquecimento,
                bloco principal, complemento físico e recuperação dentro do seu tempo real.
              </p>
              <ul className="list-unstyled d-grid gap-3 mb-0">
                {[
                  'Exercícios vindos de uma biblioteca revisada — a IA não inventa movimentos.',
                  'Progressão em 4 semanas, com semana de recuperação programada.',
                  'Volume de saltos e impacto controlado por nível e histórico.',
                  'Nenhum aumento automático de carga: o RPE e a dor são considerados.'
                ].map(t => (
                  <li key={t} className="d-flex gap-2 small">
                    <CheckCircle2 size={17} className="text-success flex-shrink-0 mt-1" />
                    <span className="text-muted-2" style={{ lineHeight: 1.6 }}>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-lg-7">
              <div className="vp-card p-3 p-md-4">
                <div className="row g-2">
                  {steps.map((s, i) => (
                    <div className="col-6" key={s.title}>
                      <div className="vp-panel p-3 h-100">
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <span className="vp-step-badge">{i + 1}</span>
                          <span className="fw-semibold small">{s.title}</span>
                        </div>
                        <div className="small text-muted-2" style={{ lineHeight: 1.55 }}>{s.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="vp-panel p-3 mt-2">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="vp-eyebrow">Distribuição semanal (exemplo)</span>
                    <Chip tone="blue">4 dias · 60 min</Chip>
                  </div>
                  <div className="row g-2">
                    {[
                      { d: 'SEG', t: 'Técnico', c: '#247BFF', p: '60%' },
                      { d: 'QUA', t: 'Físico', c: '#22C55E', p: '75%' },
                      { d: 'SEX', t: 'Tático', c: '#38BDF8', p: '55%' },
                      { d: 'SÁB', t: 'Técnico', c: '#247BFF', p: '45%' }
                    ].map(x => (
                      <div className="col-3" key={x.d}>
                        <div className="p-2 rounded-3" style={{ background: 'rgba(255,255,255,.03)', border: '1px solid var(--vp-line)' }}>
                          <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>{x.d}</div>
                          <div className="small fw-semibold mb-2">{x.t}</div>
                          <div style={{ height: 4, borderRadius: 9, background: 'rgba(255,255,255,.08)' }}>
                            <div style={{ height: 4, width: x.p, background: x.c, borderRadius: 9 }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EVOLUÇÃO */}
        <section id="evolucao" className="vp-section">
          <div className="vp-card p-4 p-md-5 vp-grid-lines" style={{ overflow: 'hidden' }}>
            <div className="row g-4 align-items-center">
              <div className="col-lg-5">
                <div className="vp-eyebrow mb-2">Acompanhamento</div>
                <h2 className="vp-display fs-1 mb-3">A única comparação<br />justa é com você.</h2>
                <p className="text-muted-2 mb-4">
                  Avaliações específicas por posição, registros de esforço e histórico de sessões.
                  Nada de ranking entre atletas de idades ou níveis diferentes.
                </p>
                <div className="row g-2">
                  {[
                    { icon: Zap, t: 'RPE e qualidade', d: 'Registre como o treino foi, não só se foi feito.' },
                    { icon: Trophy, t: 'Metas por teste', d: 'Alvos definidos a partir da sua avaliação inicial.' },
                    { icon: ShieldCheck, t: 'Dor sinalizada', d: 'Relatos de dor adaptam o ciclo seguinte.' }
                  ].map(x => (
                    <div className="col-12" key={x.t}>
                      <div className="d-flex gap-3 align-items-start">
                        <div className="vp-kpi-icon green" style={{ width: 36, height: 36 }}><x.icon size={16} /></div>
                        <div>
                          <div className="small fw-semibold">{x.t}</div>
                          <div className="small text-muted-2">{x.d}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-lg-7">
                <div className="row g-2 mb-2">
                  {[
                    { l: 'Semanas seguidas', v: '6' },
                    { l: 'Aderência', v: '86%' },
                    { l: 'Evolução técnica', v: '+24%' },
                    { l: 'Sessões totais', v: '14' }
                  ].map(k => (
                    <div className="col-6 col-md-3" key={k.l}>
                      <div className="vp-panel p-2 px-3">
                        <div className="vp-eyebrow" style={{ fontSize: '.58rem' }}>{k.l}</div>
                        <div className="fw-bold vp-mono fs-5">{k.v}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="vp-panel p-3">
                  <div style={{ height: 220 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={evolution} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gDec" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.5} />
                            <stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="semana" tickLine={false} axisLine={false} />
                        <YAxis tickLine={false} axisLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="decisao" name="Decisão" stroke="#38BDF8" strokeWidth={2.4} fill="url(#gDec)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="small text-muted-2 text-center mt-2">Exemplo ilustrativo de evolução em tomada de decisão.</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="vp-section text-center">
          <div className="vp-eyebrow mb-2">Comece pela sua realidade</div>
          <h2 className="vp-display fs-1 mb-3">O próximo ciclo começa<br />com uma decisão.</h2>
          <p className="text-muted-2 mb-4 mx-auto" style={{ maxWidth: 520 }}>
            Crie sua conta, escolha sua modalidade e monte o primeiro plano em poucos minutos.
          </p>
          <div className="d-flex justify-content-center flex-wrap gap-2">
            <Link to="/criar-conta" className="btn btn-vp btn-lg">Criar minha conta <ArrowRight size={17} className="ms-1" /></Link>
            <Link to="/entrar" className="btn btn-vp-ghost btn-lg">Já tenho conta</Link>
          </div>
        </section>

        <footer className="py-4 border-top" style={{ borderColor: 'var(--vp-line)' }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div className="d-flex align-items-center gap-2">
              <span className="vp-brand-mark" style={{ width: 32, height: 32, borderRadius: 10 }}><Trophy size={16} /></span>
              <span className="small fw-semibold">VOLLEY PERFORMANCE</span>
            </div>
            <div className="small text-muted-2">Treinamento de voleibol com método, dados e segurança.</div>
            <div className="small text-muted-2">© {new Date().getFullYear()} VOLLEY PERFORMANCE</div>
          </div>
        </footer>
      </div>
    </div>
  )
}

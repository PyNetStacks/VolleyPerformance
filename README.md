# VOLLEY PERFORMANCE

Plataforma de treinamento de voleibol para atletas, professores e treinadores.  
**Sua evolução não acontece por acaso. Ela é construída.**

Sistema React + Bootstrap 5 + Supabase, com quatro modalidades de conta, biblioteca técnica de 45 exercícios,
gerador determinístico de programas, avaliações por posição, acompanhamento de evolução e RLS no banco.

---

## 1. O que está pronto

| Requisito | Status | Onde |
|---|---|---|
| Identidade visual esportiva (preto/azul, cards, gráficos) | ✅ | `src/styles/theme.css`, `src/pages/Landing.jsx` |
| Cadastro com nome, sobrenome, e-mail e senha | ✅ | `src/pages/auth/Register.jsx` |
| Confirmação de e-mail real (link e código de 6 dígitos) | ✅ Supabase / ✅ demo local | `Confirm.jsx`, `supabase/01_schema.sql` (trigger de perfil) |
| Login, recuperação e alteração de senha | ✅ | `Login.jsx`, `Forgot.jsx`, `Reset.jsx`, `Settings.jsx` |
| Exclusão de conta | ✅ | RPC `delete_my_account()` + `Settings.jsx` |
| 4 modalidades de conta | ✅ | `Onboarding.jsx`, `profiles.account_type` |
| Aluno vinculado por código + aprovação do professor | ✅ | RPC `claim_invite()`, `TeacherClasses.jsx` |
| Painel do professor com turmas, alunos, treinos e feedback | ✅ | `src/pages/Teacher*.jsx`, `StudentDetail.jsx` |
| Atleta independente com biblioteca e planos próprios | ✅ | `Exercises.jsx`, `TeacherPlans.jsx` (modo manual) |
| Treinador inteligente: questionário em 5 etapas | ✅ | `src/pages/Questionnaire.jsx` |
| Geração personalizada por posição/nível/tempo/equipamento | ✅ | `src/lib/generator.js`, `src/data/methodology.js` |
| Biblioteca global com 45 exercícios completos | ✅ | `src/data/exercises.js`, seed SQL |
| Detalhe do exercício (execução, erros, correções, variações, segurança) | ✅ | `src/components/ExerciseDetail.jsx` |
| Sessão guiada com registro de séries/RPE/qualidade/dor | ✅ | `src/components/SessionRunner.jsx` |
| Dashboard do atleta, meta semanal, próximos treinos, gráficos | ✅ | `src/pages/Dashboard.jsx` |
| Minha evolução, histórico e adaptação por regras | ✅ | `src/pages/Evolution.jsx`, `buildAdaptation()` |
| Avaliações específicas por posição + comparação com o próprio histórico | ✅ | `src/pages/Evaluations.jsx` |
| Administração separada (usuários, exercícios, estatísticas) | ✅ | `src/pages/Admin.jsx` |
| Banco relacional (21 tabelas), índices, triggers e RLS | ✅ | `supabase/01_schema.sql`, `02_rls.sql` |
| Storage para mídia de exercícios e avatares | ✅ | `supabase/03_storage.sql` |
| Integração de IA opcional, sem inventar exercícios | ✅ | `api/ai-review.js` |
| Deploy na Vercel | ✅ | `vercel.json` |

**Testado neste ambiente:** build de produção sem erros, fluxo completo de cadastro → confirmação → onboarding →
questionário → geração de plano → execução de sessão → dashboard/evolução, fluxo professor (turma → código →
aprovação → geração/atribuição de plano → feedback) e aluno vinculado executando o plano atribuído, em desktop e mobile.

---

## 2. Rodar localmente

```bash
npm install
npm run dev          # http://localhost:5173
```

Sem variáveis de ambiente o app inicia em **modo demonstração local**:

- contas, perfis, planos, sessões e avaliações ficam no `localStorage` do navegador;
- o código de confirmação de e-mail aparece na tela (em produção vai apenas por e-mail);
- em **Configurações** é possível ativar o modo administrador e carregar um histórico de exemplo
  (marcado como “DADOS DE EXEMPLO”).

> No modo demonstração os dados são isolados por navegador/contexto. Para fluxos entre pessoas diferentes
> (professor ↔ aluno em dispositivos distintos), use o Supabase.

Build de produção:

```bash
npm run build
npm run preview
```

---

## 3. Configurar o Supabase (produção)

### 3.1 Criar o projeto
1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.
   *Nunca use `service_role` no frontend.*

### 3.2 Executar o banco, nesta ordem
No **SQL Editor**, execute:

1. `supabase/01_schema.sql` — tabelas, enums, índices, triggers, funções (`claim_invite`, `delete_my_account`, `admin_stats`).
2. `supabase/02_rls.sql` — habilita RLS e cria todas as políticas + visão sanitizada `athlete_training_context`.
3. `supabase/03_storage.sql` — buckets `exercise-media` e `avatars` com políticas.
4. `supabase/04_seed_exercises.sql` — 45 exercícios oficiais + tipos de conta (reexecutável, upsert por `slug`).

### 3.3 Autenticação e e-mail
Em **Authentication → Providers → Email**:
- mantenha **Confirm email** habilitado;
- em **Authentication → URL Configuration**, adicione `http://localhost:5173` e a URL da Vercel;
- ajuste **Redirect URLs** para `.../confirmar` e `.../redefinir-senha`.

O app aceita dois formatos:
- **Link**: templates padrão do Supabase (o app detecta a sessão em `/confirmar`);
- **Código de 6 dígitos**: no template de *Confirm signup* use `{{ .Token }}`.
  Exemplo de assunto: `Seu código VOLLEY PERFORMANCE: {{ .Token }}`.
  Para recuperação, use `{{ .Token }}` no template de *Reset password*.

### 3.4 Variáveis de ambiente

Crie `.env.local` (local) e configure na Vercel:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON
VITE_DEMO_MODE=false
# opcional — endpoint de IA (ver seção 5)
VITE_AI_ENDPOINT=/api/ai-review
```

### 3.5 Primeiro administrador
O cadastro público **não** oferece a modalidade administrativa. Após criar sua conta, promova-a no SQL Editor:

```sql
update public.profiles set role = 'admin' where email = 'seu-email@dominio.com';
```

A área administrativa fica em `/app/admin` (rota protegida por RLS + guarda de rota).

---

## 4. Deploy na Vercel

1. Envie o projeto para um repositório Git.
2. Na Vercel: **New Project → Import** (framework detectado: Vite).
3. Build Command: `npm run build` — Output: `dist`.
4. Em **Environment Variables**, adicione as três variáveis acima (Production e Preview).
5. Deploy. O `vercel.json` já:
   - preserva rotas de API (`handle: filesystem`) e faz fallback do SPA;
   - aplica cabeçalhos de segurança (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`).
6. No Supabase, adicione o domínio da Vercel em **URL Configuration**.

---

## 5. Inteligência artificial (opcional e controlada)

Sem `VITE_AI_ENDPOINT`/`AI_API_KEY`, o sistema **não simula IA**: usa o motor de regras e informa isso na interface.
Com a integração configurada:

- o frontend envia perfil, resumo do plano, **IDs dos exercícios disponíveis** e registros recentes;
- `api/ai-review.js` (serverless na Vercel) chama o provedor com `response_format: json_object`;
- o servidor **descarta qualquer ID que não esteja na lista permitida** antes de responder;
- a resposta é apenas sugestão — nada é aplicado automaticamente.

Configuração na Vercel:

```env
AI_API_KEY=sua-chave-do-provedor
AI_BASE_URL=https://api.openai.com/v1   # opcional (compatível com OpenAI)
AI_MODEL=gpt-4o-mini                    # opcional
VITE_AI_ENDPOINT=/api/ai-review
```

A chave de IA fica **somente no servidor**. Nenhuma recomendação é gravada como treino sem ação do usuário.

---

## 6. Arquitetura

```
src/
  App.jsx                 rotas + guards de autenticação/papel
  main.jsx                bootstrap React + Bootstrap + tema
  components/             Layout, UI, ExerciseCard/Detail, PlanCalendar, SessionRunner, Toast
  context/AuthContext.jsx sessão + perfil + modo demo
  data/
    categories.js         18 categorias, posições, níveis, objetivos, modalidades
    exercises.js          45 exercícios oficiais (conteúdo técnico completo)
    methodology.js        metodologia por posição, pesos de objetivos, 12 testes
  lib/
    supabaseClient.js     cliente + detecção de configuração
    localdb.js            espelho das tabelas em localStorage (demo)
    api.js               camada única de dados (Supabase OU local), regras de acesso
    generator.js         gerador determinístico + adaptação por registros
    metrics.js           frequência, aderência, séries semanais
  pages/                  landing, auth, onboarding, atleta, professor, admin
supabase/                 01 schema · 02 RLS · 03 storage · 04 seed
api/ai-review.js          proxy de IA com validação de IDs
```

### Modelo de dados (21 tabelas)
`profiles`, `account_types`, `athlete_profiles`, `teachers`, `classes`, `class_members`, `invitations`,
`exercises`, `custom_exercises`, `training_plans`, `training_days`, `training_exercises`,
`workout_sessions`, `exercise_records`, `evaluations`, `evaluation_results`, `goals`, `feedback`,
`notifications`, `ai_recommendations` (+ `athlete_training_context`, view sanitizada).

### Regras de segurança (RLS)
- atleta lê/escreve apenas os próprios dados;
- professor vê apenas alunos com vínculo **ativo** em suas turmas (`teacher_has_student`);
- independente/assistido acessa apenas os próprios planos;
- aluno não altera estrutura de plano do professor (política de escrita restrita a dono/professor);
- exercícios oficiais só são alterados por administrador; exercícios próprios ficam isolados por dono;
- `pain_notes` (dor/lesão) **nunca** é exposto ao professor — a view `athlete_training_context` omite o campo;
- promoção a admin é bloqueada por trigger (`prevent_role_escalation`);
- `service_role` não é usada em nenhum lugar do frontend.

---

## 7. Como o programa é gerado

1. Normaliza o perfil (posição, nível, dias reais, minutos, local, equipamentos, objetivos, dores).
2. Filtra a biblioteca por nível, equipamentos disponíveis, locais, treino solo e riscos (palavras-chave de lesão).
3. Pondera categorias pela metodologia da posição × objetivos e pelo foco do dia (técnico/físico/tático/regenerativo).
4. Monta blocos dentro do tempo disponível: aquecimento (≈14%), principal (técnica), complementar (físico) e volta à calma.
5. Define séries por nível e progressão de 4–6 semanas com **semana de recuperação (−35%)**.
6. Agenda avaliações e metas ligadas aos testes da posição.
7. A adaptação seguinte usa RPE, qualidade, dor e adesão — **sem aumento automático de carga**.

---

## 8. Limitações conhecidas / próximos passos

- **Mídia demonstrativa**: o campo `media_url` existe e a UI está pronta, mas os 45 exercícios não vêm com vídeos.
  Faça upload em `exercise-media` e atualize `exercises.media_url` (ou `custom_exercises.media_url`).
- Sem gateway de pagamento/assinatura (não fazia parte do escopo).
- Notificações são in-app (tabela `notifications`); e-mail transacional além da autenticação não está incluído.
- O modo local não aplica RLS (é apenas demonstração) e não compartilha dados entre navegadores.
- Testes automatizados de UI não fazem parte do pacote; os fluxos foram validados com Chromium headless neste ambiente.

---

## 9. Scripts

```bash
npm run dev       # desenvolvimento
npm run build     # build de produção
npm run preview   # servir o build
```

## 10. link

https://volley-performance-iota.vercel.app/

© VOLLEY PERFORMANCE — treinamento de voleibol com método, dados e segurança.

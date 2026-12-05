/**
 * VOLLEY PERFORMANCE — proxy de IA (Vercel Serverless Function)
 *
 * A IA NÃO cria exercícios. Ela recebe a lista de IDs da biblioteca oficial
 * disponível para o atleta e só pode selecionar/ordenar/explicar esses itens.
 * Qualquer ID fora da lista é descartado no servidor antes de responder.
 *
 * Variáveis de ambiente (Vercel > Settings > Environment Variables):
 *   AI_API_KEY   — chave do provedor (obrigatória; NUNCA no frontend)
 *   AI_BASE_URL  — opcional, default https://api.openai.com/v1
 *   AI_MODEL     — opcional, default gpt-4o-mini
 */

const MAX_EXERCISES = 80
const MAX_RECORDS = 60

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' })
  }

  const apiKey = process.env.AI_API_KEY
  if (!apiKey) {
    return res.status(503).json({
      error: 'AI_NOT_CONFIGURED',
      message: 'Integração de IA não configurada neste ambiente. O plano continua sendo gerado pelo motor de regras.'
    })
  }

  let body
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch {
    return res.status(400).json({ error: 'INVALID_JSON' })
  }

  const { profile = {}, plan = {}, exerciseIds = [], records = [], question = '' } = body || {}
  if (!Array.isArray(exerciseIds) || exerciseIds.length === 0) {
    return res.status(400).json({ error: 'MISSING_EXERCISE_IDS' })
  }

  const allowed = new Set(
    exerciseIds.filter(id => typeof id === 'string' && id.length <= 80).slice(0, MAX_EXERCISES)
  )
  const safeRecords = (Array.isArray(records) ? records : []).slice(0, MAX_RECORDS).map(r => ({
    rpe: Number(r.rpe) || null,
    quality: Number(r.quality) || null,
    pain: !!r.pain,
    completed: !!r.completed
  }))

  const system = [
    'Você é um assistente técnico de voleibol da plataforma VOLLEY PERFORMANCE.',
    'Regra absoluta: você NÃO pode inventar exercícios. Só pode citar IDs presentes em "exercicios_disponiveis".',
    'Você não prescreve cargas novas automaticamente; considera RPE, dor e qualidade registrados.',
    'Nunca faça comparações entre atletas diferentes. Compare o atleta com o próprio histórico.',
    'Se houver dor relatada, priorize redução de impacto e recomende avaliação profissional.',
    'Responda SOMENTE com JSON válido no formato:',
    '{"resumo":"...","ajustes":[{"titulo":"...","justificativa":"...","exercicio_ids":["id"]}],"foco_proximo_ciclo":["..."]}',
    'Máximo de 4 ajustes e 8 IDs no total. Texto em português do Brasil, objetivo e didático.'
  ].join(' ')

  const user = JSON.stringify({
    pergunta: String(question || '').slice(0, 500),
    perfil: profile,
    plano: plan,
    exercicios_disponiveis: [...allowed],
    registros_recentes: safeRecords
  }).slice(0, 60000)

  const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '')
  const model = process.env.AI_MODEL || 'gpt-4o-mini'

  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 900,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ]
      })
    })

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => '')
      return res.status(502).json({
        error: 'AI_UPSTREAM_ERROR',
        status: upstream.status,
        message: 'O provedor de IA não respondeu como esperado.',
        detail: detail.slice(0, 300)
      })
    }

    const data = await upstream.json()
    const raw = data?.choices?.[0]?.message?.content || '{}'
    let parsed
    try { parsed = JSON.parse(raw) } catch { parsed = {} }

    // Sanitização: descarta qualquer exercício fora da biblioteca permitida.
    const ajustes = (Array.isArray(parsed.ajustes) ? parsed.ajustes : []).slice(0, 4).map(a => ({
      titulo: String(a?.titulo || '').slice(0, 140),
      justificativa: String(a?.justificativa || '').slice(0, 600),
      exercicio_ids: (Array.isArray(a?.exercicio_ids) ? a.exercicio_ids : [])
        .filter(id => allowed.has(id)).slice(0, 3)
    }))
    const resumo = String(parsed.resumo || '').slice(0, 800)
    const foco = (Array.isArray(parsed.foco_proximo_ciclo) ? parsed.foco_proximo_ciclo : [])
      .map(x => String(x).slice(0, 120)).slice(0, 5)

    return res.status(200).json({
      source: 'ia',
      model,
      resumo,
      ajustes,
      foco_proximo_ciclo: foco,
      descartados: (Array.isArray(parsed.ajustes) ? parsed.ajustes : [])
        .flatMap(a => (a?.exercicio_ids || []))
        .filter(id => !allowed.has(id)).length
    })
  } catch (e) {
    return res.status(502).json({ error: 'AI_REQUEST_FAILED', message: e.message })
  }
}

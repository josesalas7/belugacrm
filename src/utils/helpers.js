import { formatDistanceToNow, differenceInDays, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function timeAgo(dateStr) {
  if (!dateStr) return ''
  return formatDistanceToNow(parseISO(dateStr), { addSuffix: true, locale: ptBR })
}

export function formatDate(dateStr, fmt = "dd/MM/yyyy 'às' HH:mm") {
  if (!dateStr) return ''
  return format(parseISO(dateStr), fmt, { locale: ptBR })
}

export function daysSinceInteraction(dateStr) {
  if (!dateStr) return 999
  return differenceInDays(new Date(), parseISO(dateStr))
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}

export function getStageLabel(stageId, stages) {
  return stages.find(s => s.id === stageId)?.label || stageId
}

export function getStageColor(stageId, stages) {
  return stages.find(s => s.id === stageId)?.color || 'bg-gray-100 text-gray-600'
}

export function generateAIInsights(lead) {
  const pd = lead.preDiagnostico
  if (!pd) return null
  return {
    contexto: `${lead.company} busca ${pd.projeto}. Orçamento estimado de ${pd.orcamento} com prazo de ${pd.prazo}. ${pd.descricao}`,
    dores: [
      'Processos atuais são manuais e ineficientes',
      'Dificuldade de escalar com o crescimento da empresa',
      'Falta de visibilidade e dados para tomada de decisão',
    ],
    pontosExplorar: [
      'Integrações com sistemas existentes',
      'Requisitos de segurança e compliance',
      'Plano de crescimento e escalabilidade',
    ],
    perguntasRecomendadas: [
      'Quais ferramentas vocês usam atualmente?',
      'Quantos usuários vão utilizar o sistema?',
      'Qual a maior frustração com o processo atual?',
      `O prazo de ${pd.prazo} é flexível ou é uma data fixa?`,
    ],
  }
}

export function generateReport(lead) {
  const pd = lead.preDiagnostico
  return {
    dores: `O cliente enfrenta limitações significativas com o processo atual. Necessita de ${pd?.projeto || 'solução digital'} para resolver gargalos operacionais.`,
    objecoes: 'Preocupação com prazo de entrega e custo total do projeto. Necessita de garantias sobre qualidade e suporte pós-entrega.',
    orcamento: pd?.orcamento || 'A definir',
    prazo: pd?.prazo || 'A definir',
    riscos: 'Escopo pode crescer durante o desenvolvimento. Dependência de APIs de terceiros. Necessidade de treinamento do time.',
    proximosPassos: 'Elaborar proposta comercial detalhada com cronograma e milestones de entrega.',
  }
}

export function generateProposal(lead) {
  const pd = lead.preDiagnostico
  const rel = lead.relatorio
  return {
    entendimento: rel?.dores || `${lead.company} precisa de ${pd?.projeto || 'uma solução digital'} para resolver desafios operacionais atuais.`,
    solucao: `Desenvolvimento completo da solução com entregas incrementais. Tecnologia moderna, escalável e com foco na experiência do usuário. Prazo estimado: ${pd?.prazo || '8 semanas'}.`,
    proximosPassos: '1. Aprovação da proposta\n2. Kickoff do projeto\n3. Início do primeiro sprint em D+5\n4. Entregas quinzenais com review',
    faixaPreco: pd?.orcamento || 'Sob consulta',
  }
}

export function getConversionStats(leads, stages) {
  const stageOrder = stages.map(s => s.id)
  const counts = {}
  stages.forEach(s => { counts[s.id] = 0 })
  leads.forEach(l => { counts[l.stage] = (counts[l.stage] || 0) + 1 })

  const conversions = []
  for (let i = 0; i < stageOrder.length - 1; i++) {
    const from = stageOrder[i]
    const to = stageOrder[i + 1]
    const fromTotal = stageOrder.slice(i).reduce((sum, s) => sum + (counts[s] || 0), 0)
    const toTotal = stageOrder.slice(i + 1).reduce((sum, s) => sum + (counts[s] || 0), 0)
    conversions.push({
      from: stages[i].label,
      to: stages[i + 1].label,
      rate: fromTotal > 0 ? Math.round((toTotal / fromTotal) * 100) : 0,
    })
  }
  return { counts, conversions }
}

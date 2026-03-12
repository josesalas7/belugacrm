import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Sparkles, Calendar, FileText, FileCheck, Trash2, ChevronDown, X,
  Building2, Mail, Phone, Clock, MessageCircle, Loader2, CheckCircle2, AlertTriangle
} from 'lucide-react'
import { useCRM } from '../context/CRMContext'
import { formatDate, timeAgo, getStageColor, generateAIInsights, generateReport, generateProposal } from '../utils/helpers'

export default function LeadDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { leads, stages, moveLead, setAiInsights, setReuniao, setRelatorio, setProposta, deleteLead } = useCRM()
  const lead = leads.find(l => l.id === id)
  const [activeTab, setActiveTab] = useState('info')
  const [aiLoading, setAiLoading] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [proposalLoading, setProposalLoading] = useState(false)
  const [showScheduler, setShowScheduler] = useState(false)
  const [showTranscript, setShowTranscript] = useState(false)
  const [reuniaoForm, setReuniaoForm] = useState({ data: '', hora: '', local: 'Google Meet', assessor: 'Carlos Mendes' })
  const [transcriptText, setTranscriptText] = useState('')

  if (!lead) return <div className="flex items-center justify-center h-full"><p className="text-ink-tertiary">Lead não encontrado</p></div>

  const stageColor = getStageColor(lead.stage, stages)
  const stageLabel = stages.find(s => s.id === lead.stage)?.label

  const handleGenerateInsights = () => { setAiLoading(true); setTimeout(() => { setAiInsights(lead.id, generateAIInsights(lead)); setAiLoading(false); setActiveTab('ai') }, 1500) }
  const handleSchedule = (e) => { e.preventDefault(); setReuniao(lead.id, { data: `${reuniaoForm.data}T${reuniaoForm.hora}:00`, local: reuniaoForm.local, assessor: reuniaoForm.assessor, lembrete24h: true, lembrete1h: true }); setShowScheduler(false) }
  const handleGenerateReport = () => { setReportLoading(true); setTimeout(() => { setRelatorio(lead.id, generateReport(lead)); setReportLoading(false); setActiveTab('relatorio') }, 1500) }
  const handleUploadTranscript = () => { setReportLoading(true); setShowTranscript(false); setTimeout(() => { const r = generateReport(lead); if (transcriptText) r.dores = `Baseado na transcrição: ${transcriptText.substring(0, 200)}...`; setRelatorio(lead.id, r); setReportLoading(false); setActiveTab('relatorio') }, 2000) }
  const handleGenerateProposal = () => { setProposalLoading(true); setTimeout(() => { setProposta(lead.id, generateProposal(lead)); setProposalLoading(false); setActiveTab('proposta') }, 1500) }
  const handleDelete = () => { if (window.confirm('Tem certeza que deseja excluir este lead?')) { deleteLead(lead.id); navigate('/pipeline') } }

  const tabs = [
    { id: 'info', label: 'Informações' },
    { id: 'ai', label: 'AI Insights', show: !!lead.aiInsights },
    { id: 'relatorio', label: 'Relatório', show: !!lead.relatorio },
    { id: 'proposta', label: 'Proposta', show: !!lead.proposta },
    { id: 'historico', label: 'Histórico' },
  ].filter(t => t.show !== false)

  return (
    <div className="h-full flex flex-col">
      <div className="px-5 lg:px-8 py-5 flex items-center justify-between border-b border-surface-200 bg-white dark:bg-neutral-900 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2.5 -ml-2 rounded-xl hover:bg-surface-100 dark:hover:bg-neutral-800"><ArrowLeft size={20} /></button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-display font-bold">{lead.name}</h1>
              <span className={`badge ${stageColor}`}>{stageLabel}</span>
            </div>
            <p className="text-xs text-ink-tertiary mt-0.5">{lead.company}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <button className="btn-secondary text-xs py-2.5 px-4">Mover para <ChevronDown size={14} /></button>
            <div className="absolute right-0 top-full mt-1 card shadow-lg py-1.5 w-48 hidden group-hover:block z-10">
              {stages.filter(s => s.id !== lead.stage).map(s => (
                <button key={s.id} onClick={() => moveLead(lead.id, s.id)} className="w-full text-left px-4 py-2.5 text-sm hover:bg-surface-50 dark:hover:bg-neutral-800 flex items-center gap-2">
                  <span className={`badge ${s.color} text-[10px]`}>{s.label}</span>
                </button>
              ))}
            </div>
          </div>
          <button onClick={handleDelete} className="btn-danger text-xs py-2.5 px-4"><Trash2 size={14} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-5 lg:px-8 py-8">
          {/* Quick actions */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <button onClick={handleGenerateInsights} disabled={aiLoading} className="card p-5 text-left hover:border-brand-200 dark:hover:border-neutral-600 hover:shadow-md transition-all">
              {aiLoading ? <Loader2 size={22} className="text-brand-500 animate-spin mb-2.5" /> : <Sparkles size={22} className="text-brand-500 mb-2.5" />}
              <p className="font-semibold text-sm">{lead.aiInsights ? 'Atualizar' : 'Gerar'} AI Insights</p>
              <p className="text-xs text-ink-tertiary mt-1">Análise pré-reunião</p>
            </button>
            <button onClick={() => setShowScheduler(true)} className="card p-5 text-left hover:border-amber-300 dark:hover:border-amber-800 hover:shadow-md transition-all">
              <Calendar size={22} className="text-amber-500 mb-2.5" />
              <p className="font-semibold text-sm">{lead.reuniao ? 'Reagendar' : 'Agendar'} Reunião</p>
              <p className="text-xs text-ink-tertiary mt-1">{lead.reuniao ? formatDate(lead.reuniao.data, "dd/MM 'às' HH:mm") : 'Google Agenda'}</p>
            </button>
            <button onClick={() => lead.relatorio ? setActiveTab('relatorio') : setShowTranscript(true)} disabled={reportLoading} className="card p-5 text-left hover:border-purple-300 dark:hover:border-purple-800 hover:shadow-md transition-all">
              {reportLoading ? <Loader2 size={22} className="text-purple-500 animate-spin mb-2.5" /> : <FileText size={22} className="text-purple-500 mb-2.5" />}
              <p className="font-semibold text-sm">{lead.relatorio ? 'Ver' : 'Gerar'} Relatório</p>
              <p className="text-xs text-ink-tertiary mt-1">Diagnóstico pós-reunião</p>
            </button>
            <button onClick={lead.proposta ? () => setActiveTab('proposta') : handleGenerateProposal} disabled={proposalLoading} className="card p-5 text-left hover:border-green-300 dark:hover:border-green-800 hover:shadow-md transition-all">
              {proposalLoading ? <Loader2 size={22} className="text-green-500 animate-spin mb-2.5" /> : <FileCheck size={22} className="text-green-500 mb-2.5" />}
              <p className="font-semibold text-sm">{lead.proposta ? 'Ver' : 'Gerar'} Proposta</p>
              <p className="text-xs text-ink-tertiary mt-1">Proposta comercial com IA</p>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-8 border-b border-surface-200">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? 'border-brand-500 text-brand-500' : 'border-transparent text-ink-tertiary hover:text-ink-secondary'}`}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="font-display font-bold text-sm mb-5">Contato</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[
                    [Mail, 'E-mail', lead.email],
                    [Phone, 'Telefone', lead.phone],
                    [MessageCircle, 'Origem', lead.source],
                    [Clock, 'Criado em', formatDate(lead.createdAt, 'dd/MM/yyyy')],
                  ].map(([Icon, label, value]) => (
                    <div key={label} className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-surface-100 dark:bg-neutral-800 flex items-center justify-center"><Icon size={17} className="text-ink-tertiary" /></div>
                      <div><p className="text-xs text-ink-tertiary">{label}</p><p className="text-sm font-medium capitalize">{value || '—'}</p></div>
                    </div>
                  ))}
                </div>
              </div>
              {lead.preDiagnostico && (
                <div className="card p-6">
                  <h3 className="font-display font-bold text-sm mb-5">Pré-Diagnóstico</h3>
                  <div className="space-y-4">
                    {[['Projeto', lead.preDiagnostico.projeto], ['Orçamento', lead.preDiagnostico.orcamento], ['Prazo', lead.preDiagnostico.prazo], ['Descrição', lead.preDiagnostico.descricao]].map(([l, v]) => v && (
                      <div key={l}><p className="label mb-1.5">{l}</p><p className="text-sm leading-relaxed">{v}</p></div>
                    ))}
                  </div>
                </div>
              )}
              {lead.reuniao && (
                <div className="card p-6 border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/20">
                  <div className="flex items-center gap-2.5 mb-4"><Calendar size={18} className="text-amber-600 dark:text-amber-400" /><h3 className="font-display font-bold text-sm">Reunião Agendada</h3></div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="text-ink-tertiary">Data:</span> <span className="font-medium">{formatDate(lead.reuniao.data)}</span></div>
                    <div><span className="text-ink-tertiary">Local:</span> <span className="font-medium">{lead.reuniao.local}</span></div>
                    <div><span className="text-ink-tertiary">Assessor:</span> <span className="font-medium">{lead.reuniao.assessor}</span></div>
                    <div className="flex items-center gap-2">
                      {lead.reuniao.lembrete24h && <span className="badge bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[10px]">24h</span>}
                      {lead.reuniao.lembrete1h && <span className="badge bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[10px]">1h</span>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'ai' && lead.aiInsights && (
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-9 h-9 rounded-lg bg-brand-500 dark:bg-white flex items-center justify-center"><Sparkles size={17} className="text-white dark:text-black" /></div>
                <div><h3 className="font-display font-bold text-sm">AI Insights</h3><p className="text-xs text-ink-tertiary">{lead.name} — {lead.company}</p></div>
              </div>
              <div className="space-y-6">
                <div><p className="label mb-2">Contexto</p><p className="text-sm leading-relaxed bg-surface-50 dark:bg-neutral-800 p-4 rounded-xl">{lead.aiInsights.contexto}</p></div>
                <div><p className="label mb-2">Dores Identificadas</p><ul className="space-y-2">{lead.aiInsights.dores.map((d, i) => (<li key={i} className="flex items-start gap-2.5 text-sm"><AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />{d}</li>))}</ul></div>
                <div><p className="label mb-2">Pontos a Explorar</p><ul className="space-y-2">{lead.aiInsights.pontosExplorar.map((p, i) => (<li key={i} className="flex items-start gap-2.5 text-sm"><CheckCircle2 size={15} className="text-brand-500 shrink-0 mt-0.5" />{p}</li>))}</ul></div>
                <div><p className="label mb-2">Perguntas Recomendadas</p><ol className="space-y-2.5">{lead.aiInsights.perguntasRecomendadas.map((q, i) => (<li key={i} className="text-sm bg-brand-500/[0.05] dark:bg-white/[0.05] p-4 rounded-xl border border-brand-100 dark:border-neutral-700"><span className="font-semibold text-brand-600 dark:text-neutral-300">{i + 1}.</span> {q}</li>))}</ol></div>
              </div>
            </div>
          )}

          {activeTab === 'relatorio' && lead.relatorio && (
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-6"><FileText size={22} className="text-purple-500" /><h3 className="font-display font-bold text-sm">Relatório Diagnóstico</h3></div>
              <div className="space-y-5">
                {[['Dores', lead.relatorio.dores], ['Objeções', lead.relatorio.objecoes], ['Orçamento', lead.relatorio.orcamento], ['Prazo', lead.relatorio.prazo], ['Riscos', lead.relatorio.riscos], ['Próximos Passos', lead.relatorio.proximosPassos]].map(([l, v]) => (
                  <div key={l}><p className="label mb-2">{l}</p><p className="text-sm leading-relaxed bg-surface-50 dark:bg-neutral-800 p-4 rounded-xl">{v}</p></div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'proposta' && lead.proposta && (
            <div className="card overflow-hidden">
              <div className="bg-brand-500 dark:bg-white p-6 text-white dark:text-black">
                <h3 className="font-display font-bold text-lg">Proposta Comercial</h3>
                <p className="text-sm opacity-60">{lead.company} — Gerada por IA</p>
              </div>
              <div className="p-6 space-y-6">
                {[['Entendimento do Problema', lead.proposta.entendimento], ['Solução Proposta', lead.proposta.solucao]].map(([l, v]) => (
                  <div key={l}><p className="label mb-2 text-brand-500">{l}</p><p className="text-sm leading-relaxed">{v}</p></div>
                ))}
                <div><p className="label mb-2 text-brand-500">Próximos Passos</p><p className="text-sm leading-relaxed whitespace-pre-line">{lead.proposta.proximosPassos}</p></div>
                <div className="bg-surface-50 dark:bg-neutral-800 p-5 rounded-xl">
                  <p className="label mb-1.5">Investimento Sugerido</p>
                  <p className="text-2xl font-display font-bold">{lead.proposta.faixaPreco}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'historico' && (
            <div className="card p-6">
              <h3 className="font-display font-bold text-sm mb-5">Histórico de Conversas</h3>
              {lead.conversas?.length > 0 ? (
                <div className="space-y-3">
                  {lead.conversas.map((msg, i) => (
                    <div key={i} className={`flex ${msg.de === 'lead' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[75%] px-5 py-3 rounded-2xl text-sm ${msg.de === 'lead' ? 'bg-surface-100 dark:bg-neutral-800 rounded-bl-md' : 'bg-brand-500 dark:bg-white text-white dark:text-black rounded-br-md'}`}>
                        <p>{msg.msg}</p>
                        <p className={`text-[10px] mt-1 ${msg.de === 'lead' ? 'text-ink-tertiary' : 'opacity-60'}`}>{msg.hora}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-ink-tertiary text-center py-10">Nenhuma conversa registrada</p>}
            </div>
          )}
        </div>
      </div>

      {/* Schedule modal */}
      {showScheduler && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowScheduler(false)}>
          <div className="card w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-7 py-5 border-b border-surface-200"><h2 className="font-display font-bold text-lg">Agendar Reunião</h2><button onClick={() => setShowScheduler(false)} className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-neutral-800"><X size={18} /></button></div>
            <form onSubmit={handleSchedule} className="p-7 space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div><label className="label mb-2 block">Data *</label><input type="date" className="input" required value={reuniaoForm.data} onChange={e => setReuniaoForm(f => ({ ...f, data: e.target.value }))} /></div>
                <div><label className="label mb-2 block">Hora *</label><input type="time" className="input" required value={reuniaoForm.hora} onChange={e => setReuniaoForm(f => ({ ...f, hora: e.target.value }))} /></div>
              </div>
              <div><label className="label mb-2 block">Local</label><select className="input" value={reuniaoForm.local} onChange={e => setReuniaoForm(f => ({ ...f, local: e.target.value }))}><option>Google Meet</option><option>Zoom</option><option>Presencial</option><option>Microsoft Teams</option></select></div>
              <div><label className="label mb-2 block">Assessor</label><select className="input" value={reuniaoForm.assessor} onChange={e => setReuniaoForm(f => ({ ...f, assessor: e.target.value }))}><option>Carlos Mendes</option><option>Ana Ribeiro</option><option>Lucas Oliveira</option></select></div>
              <div className="bg-amber-50 dark:bg-amber-950/30 p-4 rounded-xl text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2.5">
                <Calendar size={15} className="shrink-0 mt-0.5" /><span>Lembretes automáticos serão enviados 24h e 1h antes via WhatsApp e notificação.</span>
              </div>
              <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowScheduler(false)} className="btn-ghost">Cancelar</button><button type="submit" className="btn-primary">Agendar</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Transcript modal */}
      {showTranscript && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowTranscript(false)}>
          <div className="card w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-7 py-5 border-b border-surface-200"><h2 className="font-display font-bold text-lg">Relatório Pós-Reunião</h2><button onClick={() => setShowTranscript(false)} className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-neutral-800"><X size={18} /></button></div>
            <div className="p-7 space-y-5">
              <p className="text-sm text-ink-secondary">Cole a transcrição ou resumo da reunião. A IA vai gerar um relatório completo.</p>
              <textarea className="input min-h-[180px]" placeholder="Cole aqui a transcrição ou resumo..." value={transcriptText} onChange={e => setTranscriptText(e.target.value)} />
              <div className="flex justify-end gap-3">
                <button onClick={handleGenerateReport} className="btn-ghost">Gerar sem transcrição</button>
                <button onClick={handleUploadTranscript} className="btn-primary" disabled={!transcriptText.trim()}><Sparkles size={15} /> Gerar com IA</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

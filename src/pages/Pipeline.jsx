import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Sparkles, Calendar, Building2, Clock } from 'lucide-react'
import { useCRM } from '../context/CRMContext'
import { timeAgo, getStageColor } from '../utils/helpers'
import NewLeadModal from '../components/NewLeadModal'

export default function Pipeline() {
  const { leads, stages, moveLead } = useCRM()
  const [showNewLead, setShowNewLead] = useState(false)
  const [draggedLead, setDraggedLead] = useState(null)
  const navigate = useNavigate()

  const handleDragStart = (e, leadId) => {
    setDraggedLead(leadId)
    e.dataTransfer.effectAllowed = 'move'
  }
  const handleDragOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move' }
  const handleDrop = (e, stageId) => { e.preventDefault(); if (draggedLead) { moveLead(draggedLead, stageId); setDraggedLead(null) } }
  const handleDragEnd = () => setDraggedLead(null)

  return (
    <div className="h-full flex flex-col">
      <div className="px-5 lg:px-8 py-5 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-display font-bold tracking-tight">Pipeline</h1>
          <p className="text-sm text-ink-tertiary mt-1">{leads.length} leads no funil</p>
        </div>
        <button onClick={() => setShowNewLead(true)} className="btn-primary">
          <Plus size={18} /> Novo Lead
        </button>
      </div>

      <div className="flex-1 overflow-x-auto px-5 lg:px-8 pb-8">
        <div className="flex gap-5 h-full min-w-[900px]">
          {stages.map(stage => {
            const stageLeads = leads.filter(l => l.stage === stage.id)
            return (
              <div key={stage.id} className="flex-1 min-w-[240px] flex flex-col"
                onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, stage.id)}>
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-2.5">
                    <span className={`badge ${stage.color}`}>{stage.label}</span>
                    <span className="text-xs text-ink-tertiary font-medium">{stageLeads.length}</span>
                  </div>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl bg-surface-100/60 dark:bg-neutral-800/40 p-3 min-h-[200px]">
                  {stageLeads.map(lead => (
                    <div key={lead.id} draggable onDragStart={(e) => handleDragStart(e, lead.id)} onDragEnd={handleDragEnd}
                      onClick={() => navigate(`/lead/${lead.id}`)}
                      className={`card p-4 cursor-pointer hover:shadow-md hover:border-brand-200 dark:hover:border-neutral-600 transition-all duration-200 ${
                        draggedLead === lead.id ? 'opacity-40 scale-95' : ''}`}>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-sm truncate">{lead.name}</h3>
                        {lead.source === 'whatsapp' && (
                          <span className="badge bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-[10px] shrink-0 ml-2">WA</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-ink-tertiary mb-2.5">
                        <Building2 size={13} /> <span className="truncate">{lead.company}</span>
                      </div>
                      {lead.preDiagnostico?.orcamento && (
                        <p className="text-xs text-ink-secondary font-medium mb-2.5">{lead.preDiagnostico.orcamento}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[11px] text-ink-tertiary">
                          <Clock size={11} /> {timeAgo(lead.lastInteraction)}
                        </div>
                        <div className="flex gap-1.5">
                          {lead.aiInsights && (
                            <span className="flex items-center gap-0.5 text-[11px] text-brand-500 font-semibold">
                              <Sparkles size={11} /> AI
                            </span>
                          )}
                          {lead.reuniao && <span className="flex items-center text-[11px] text-amber-600 dark:text-amber-400 font-semibold"><Calendar size={11} /></span>}
                        </div>
                      </div>
                    </div>
                  ))}
                  {stageLeads.length === 0 && (
                    <div className="flex items-center justify-center h-28 text-xs text-ink-tertiary">Arraste leads aqui</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {showNewLead && <NewLeadModal onClose={() => setShowNewLead(false)} />}
    </div>
  )
}

import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Building2, Clock, Sparkles, Filter } from 'lucide-react'
import { useCRM } from '../context/CRMContext'
import { timeAgo, getStageColor, daysSinceInteraction } from '../utils/helpers'
import NewLeadModal from '../components/NewLeadModal'

export default function Leads() {
  const { leads, stages, alertDays } = useCRM()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filterStage, setFilterStage] = useState('all')
  const [showNewLead, setShowNewLead] = useState(false)

  const filtered = leads.filter(l => {
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) || l.company.toLowerCase().includes(search.toLowerCase()) || l.email?.toLowerCase().includes(search.toLowerCase())
    const matchStage = filterStage === 'all' || l.stage === filterStage
    return matchSearch && matchStage
  })

  return (
    <div className="p-5 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-display font-bold tracking-tight">Leads</h1>
          <p className="text-sm text-ink-tertiary mt-1">{leads.length} leads cadastrados</p>
        </div>
        <button onClick={() => setShowNewLead(true)} className="btn-primary"><Plus size={18} /> Novo Lead</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-tertiary" />
          <input className="input pl-11" placeholder="Buscar por nome, empresa ou e-mail..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
          <Filter size={17} className="text-ink-tertiary" />
          <select className="input w-auto" value={filterStage} onChange={e => setFilterStage(e.target.value)}>
            <option value="all">Todas as etapas</option>
            {stages.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200">
                {['Nome', 'Empresa', 'Etapa', 'Origem', 'Última interação', 'IA'].map(h => (
                  <th key={h} className="label px-6 py-4 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(lead => {
                const stale = daysSinceInteraction(lead.lastInteraction) >= alertDays && lead.stage !== 'fechamento'
                return (
                  <tr key={lead.id} onClick={() => navigate(`/lead/${lead.id}`)}
                    className={`border-b border-surface-100 cursor-pointer transition-colors hover:bg-surface-50 dark:hover:bg-neutral-800 ${stale ? 'bg-amber-50/50 dark:bg-amber-950/20' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-full bg-surface-100 dark:bg-neutral-800 flex items-center justify-center text-xs font-bold text-ink-secondary">
                          {lead.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div><p className="text-sm font-semibold">{lead.name}</p><p className="text-xs text-ink-tertiary">{lead.email}</p></div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><div className="flex items-center gap-2 text-sm text-ink-secondary"><Building2 size={14} />{lead.company}</div></td>
                    <td className="px-6 py-4"><span className={`badge ${getStageColor(lead.stage, stages)}`}>{stages.find(s => s.id === lead.stage)?.label}</span></td>
                    <td className="px-6 py-4"><span className="text-sm text-ink-secondary capitalize">{lead.source}</span></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-ink-secondary">
                        <Clock size={14} className={stale ? 'text-amber-500' : ''} />
                        <span className={stale ? 'text-amber-600 dark:text-amber-400 font-medium' : ''}>{timeAgo(lead.lastInteraction)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {lead.aiInsights && <span className="badge bg-brand-50 dark:bg-neutral-800 text-brand-600 dark:text-neutral-300"><Sparkles size={10} /> Insights</span>}
                        {lead.relatorio && <span className="badge bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400">Relatório</span>}
                        {lead.proposta && <span className="badge bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400">Proposta</span>}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && <tr><td colSpan={6} className="text-center py-16 text-sm text-ink-tertiary">Nenhum lead encontrado</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {showNewLead && <NewLeadModal onClose={() => setShowNewLead(false)} />}
    </div>
  )
}

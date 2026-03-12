import React, { useState } from 'react'
import { X } from 'lucide-react'
import { useCRM } from '../context/CRMContext'

export default function NewLeadModal({ onClose }) {
  const { addLead } = useCRM()
  const [form, setForm] = useState({
    name: '', company: '', email: '', phone: '', source: 'whatsapp',
    projeto: '', orcamento: '', prazo: '', descricao: '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    addLead({
      name: form.name, company: form.company, email: form.email, phone: form.phone,
      stage: 'lead', source: form.source,
      createdAt: new Date().toISOString(), lastInteraction: new Date().toISOString(),
      preDiagnostico: { projeto: form.projeto, orcamento: form.orcamento, prazo: form.prazo, descricao: form.descricao },
      aiInsights: null, reuniao: null, relatorio: null, proposta: null, conversas: [],
    })
    onClose()
  }
  const set = (f, v) => setForm(p => ({ ...p, [f]: v }))

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card w-full max-w-xl shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-7 py-5 border-b border-surface-200">
          <h2 className="font-display font-bold text-lg">Novo Lead</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-neutral-800"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <div><label className="label mb-2 block">Nome *</label><input className="input" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Nome completo" /></div>
            <div><label className="label mb-2 block">Empresa *</label><input className="input" required value={form.company} onChange={e => set('company', e.target.value)} placeholder="Nome da empresa" /></div>
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div><label className="label mb-2 block">E-mail</label><input className="input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@empresa.com" /></div>
            <div><label className="label mb-2 block">Telefone</label><input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+55 11 99999-0000" /></div>
          </div>
          <div><label className="label mb-2 block">Origem</label>
            <select className="input" value={form.source} onChange={e => set('source', e.target.value)}>
              <option value="whatsapp">WhatsApp</option><option value="site">Site</option><option value="indicacao">Indicação</option><option value="outro">Outro</option>
            </select>
          </div>
          <hr className="border-surface-200 dark:border-neutral-700" />
          <p className="label">Pré-Diagnóstico</p>
          <div><label className="label mb-2 block">Projeto</label><input className="input" value={form.projeto} onChange={e => set('projeto', e.target.value)} placeholder="Descreva o projeto" /></div>
          <div className="grid grid-cols-2 gap-5">
            <div><label className="label mb-2 block">Orçamento</label><input className="input" value={form.orcamento} onChange={e => set('orcamento', e.target.value)} placeholder="R$ 30k — R$ 50k" /></div>
            <div><label className="label mb-2 block">Prazo</label><input className="input" value={form.prazo} onChange={e => set('prazo', e.target.value)} placeholder="2 meses" /></div>
          </div>
          <div><label className="label mb-2 block">Descrição</label><textarea className="input min-h-[100px]" value={form.descricao} onChange={e => set('descricao', e.target.value)} placeholder="Contexto adicional..." /></div>
          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={onClose} className="btn-ghost">Cancelar</button>
            <button type="submit" className="btn-primary">Criar Lead</button>
          </div>
        </form>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { Save, GripVertical, ToggleLeft, ToggleRight, Bell, Bot, Moon, Sun, Palette } from 'lucide-react'
import { useCRM } from '../context/CRMContext'
import { useTheme } from '../App'

export default function Settings() {
  const { botQuestions, updateBotQuestions, alertDays, setAlertDays } = useCRM()
  const { dark, toggle } = useTheme()
  const [questions, setQuestions] = useState(botQuestions)
  const [days, setDays] = useState(alertDays)
  const [saved, setSaved] = useState(false)

  const toggleQuestion = (id) => setQuestions(prev => prev.map(q => q.id === id ? { ...q, enabled: !q.enabled } : q))
  const updatePlaceholder = (id, value) => setQuestions(prev => prev.map(q => q.id === id ? { ...q, placeholder: value } : q))

  const handleSave = () => { updateBotQuestions(questions); setAlertDays(days); setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="p-5 lg:p-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-display font-bold tracking-tight">Configurações</h1>
          <p className="text-sm text-ink-tertiary mt-1">Personalize o comportamento do CRM</p>
        </div>
        <button onClick={handleSave} className="btn-primary"><Save size={17} /> {saved ? 'Salvo!' : 'Salvar'}</button>
      </div>

      {/* Aparência */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-surface-100 dark:bg-neutral-800 flex items-center justify-center"><Palette size={20} className="text-ink-secondary" /></div>
          <div><h2 className="font-display font-bold text-sm">Aparência</h2><p className="text-xs text-ink-tertiary">Tema visual do sistema</p></div>
        </div>
        <div className="flex items-center justify-between p-4 bg-surface-50 dark:bg-neutral-800 rounded-xl">
          <div className="flex items-center gap-3">
            {dark ? <Moon size={18} className="text-neutral-400" /> : <Sun size={18} className="text-amber-500" />}
            <span className="text-sm font-medium">{dark ? 'Modo Escuro' : 'Modo Claro'}</span>
          </div>
          <button onClick={toggle}>
            {dark ? <ToggleRight size={32} className="text-white" /> : <ToggleLeft size={32} className="text-surface-300" />}
          </button>
        </div>
      </div>

      {/* Bot */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-950/30 flex items-center justify-center"><Bot size={20} className="text-green-600 dark:text-green-400" /></div>
          <div><h2 className="font-display font-bold text-sm">Bot de Pré-Diagnóstico</h2><p className="text-xs text-ink-tertiary">Configure as perguntas automáticas do WhatsApp</p></div>
        </div>
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q.id} className="flex items-center gap-4 p-4 bg-surface-50 dark:bg-neutral-800 rounded-xl">
              <GripVertical size={17} className="text-ink-tertiary cursor-grab shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-sm font-semibold">{q.label}</span>
                  <span className="text-[10px] text-ink-tertiary bg-surface-200 dark:bg-neutral-700 px-2 py-0.5 rounded">{q.field}</span>
                </div>
                <input className="input text-xs py-2" value={q.placeholder} onChange={(e) => updatePlaceholder(q.id, e.target.value)} placeholder="Texto da pergunta..." />
              </div>
              <button onClick={() => toggleQuestion(q.id)} className="shrink-0">
                {q.enabled ? <ToggleRight size={30} className="text-green-500" /> : <ToggleLeft size={30} className="text-surface-300 dark:text-neutral-600" />}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Alertas */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center"><Bell size={20} className="text-amber-600 dark:text-amber-400" /></div>
          <div><h2 className="font-display font-bold text-sm">Alertas de Lead Parado</h2><p className="text-xs text-ink-tertiary">Notificar quando leads ficarem sem interação</p></div>
        </div>
        <div className="flex items-center gap-4">
          <label className="text-sm text-ink-secondary">Notificar após</label>
          <input type="number" className="input w-24 text-center" min={1} max={30} value={days} onChange={e => setDays(parseInt(e.target.value) || 1)} />
          <label className="text-sm text-ink-secondary">dias sem interação</label>
        </div>
        <p className="text-xs text-ink-tertiary mt-4">O assessor receberá uma notificação quando um lead ficar {days} dias sem atualização.</p>
      </div>

      {/* Integrações */}
      <div className="card p-6">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-neutral-800 flex items-center justify-center"><span className="text-lg">🔌</span></div>
          <div><h2 className="font-display font-bold text-sm">Integrações</h2><p className="text-xs text-ink-tertiary">Conecte suas ferramentas</p></div>
        </div>
        <div className="space-y-3">
          {[
            { name: 'WhatsApp Business API', desc: 'Envio e recebimento de mensagens' },
            { name: 'Google Calendar', desc: 'Agendamento e lembretes automáticos' },
            { name: 'Google Meet / Zoom', desc: 'Links de reunião automáticos' },
          ].map((int, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-surface-50 dark:bg-neutral-800 rounded-xl">
              <div><p className="text-sm font-semibold">{int.name}</p><p className="text-xs text-ink-tertiary">{int.desc}</p></div>
              <button className="btn-secondary text-xs py-2 px-4">Configurar</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

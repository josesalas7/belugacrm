import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, Bot, ArrowRight } from 'lucide-react'
import { useCRM } from '../context/CRMContext'

const BOT_FLOW = [
  { question: 'Olá! Bem-vindo ao atendimento da Beluga 🐳\nVou te fazer algumas perguntas rápidas para entender melhor como podemos te ajudar.\n\nQual é o seu nome completo?', field: 'name' },
  { question: 'Prazer, {name}! Qual o nome da sua empresa?', field: 'company' },
  { question: 'Qual o seu e-mail de contato?', field: 'email' },
  { question: 'Agora me conta: qual o projeto que vocês têm em mente?', field: 'projeto' },
  { question: 'Qual a faixa de orçamento que estão considerando?', field: 'orcamento' },
  { question: 'E qual o prazo ideal para entrega?', field: 'prazo' },
  { question: 'Perfeito! Já registrei todas as informações. Um dos nossos assessores vai entrar em contato para agendar uma reunião diagnóstica. Obrigado! 🚀', field: null },
]

export default function WhatsApp() {
  const { addLead } = useCRM()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [step, setStep] = useState(-1)
  const [formData, setFormData] = useState({})
  const [finished, setFinished] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const now = () => { const d = new Date(); return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}` }
  const replaceVars = (t, d) => t.replace(/{(\w+)}/g, (_, k) => d[k] || k)

  const startConversation = () => { setMessages([{ de: 'bot', msg: BOT_FLOW[0].question, hora: now() }]); setStep(0) }

  const handleSend = () => {
    if (!input.trim() || finished) return
    const userMsg = { de: 'lead', msg: input.trim(), hora: now() }
    const newMessages = [...messages, userMsg]
    const newData = { ...formData }
    if (BOT_FLOW[step]?.field) newData[BOT_FLOW[step].field] = input.trim()
    setFormData(newData); setInput('')
    const nextStep = step + 1
    if (nextStep < BOT_FLOW.length) {
      const nextQ = replaceVars(BOT_FLOW[nextStep].question, newData)
      setTimeout(() => {
        setMessages(prev => [...prev, { de: 'bot', msg: nextQ, hora: now() }])
        if (!BOT_FLOW[nextStep].field) {
          setFinished(true)
          addLead({
            name: newData.name || 'Novo Lead', company: newData.company || '', email: newData.email || '', phone: '', stage: 'lead', source: 'whatsapp',
            createdAt: new Date().toISOString(), lastInteraction: new Date().toISOString(),
            preDiagnostico: { projeto: newData.projeto || '', orcamento: newData.orcamento || '', prazo: newData.prazo || '', descricao: newData.projeto || '' },
            aiInsights: null, reuniao: null, relatorio: null, proposta: null,
            conversas: [...newMessages, { de: 'bot', msg: nextQ, hora: now() }],
          })
        }
      }, 800)
      setStep(nextStep)
    }
    setMessages(newMessages)
  }

  return (
    <div className="p-5 lg:p-8 h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-xl font-display font-bold tracking-tight">WhatsApp Bot</h1>
        <p className="text-sm text-ink-tertiary mt-1">Simule o bot de pré-diagnóstico</p>
      </div>

      <div className="flex-1 card flex flex-col overflow-hidden max-w-2xl w-full mx-auto">
        <div className="px-6 py-4 border-b border-surface-200 flex items-center gap-4 bg-green-600 text-white rounded-t-2xl">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"><Bot size={20} /></div>
          <div><p className="font-semibold text-sm">Beluga Bot</p><p className="text-xs text-white/70">Pré-diagnóstico automático</p></div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#e5ddd5] dark:bg-neutral-900">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <button onClick={startConversation} className="bg-white dark:bg-neutral-800 px-8 py-6 rounded-2xl shadow-md text-center hover:shadow-lg transition-shadow">
                <Bot size={36} className="text-green-600 mx-auto mb-3" />
                <p className="font-semibold">Iniciar Simulação</p>
                <p className="text-xs text-ink-tertiary mt-1.5">Clique para simular um lead entrando pelo WhatsApp</p>
              </button>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.de === 'lead' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-5 py-3 text-sm shadow-sm ${msg.de === 'lead' ? 'bg-[#dcf8c6] dark:bg-green-900 dark:text-green-100 rounded-2xl rounded-br-md' : 'bg-white dark:bg-neutral-800 rounded-2xl rounded-bl-md'}`}>
                <p className="whitespace-pre-line">{msg.msg}</p>
                <p className="text-[10px] text-gray-500 dark:text-neutral-500 mt-1 text-right">{msg.hora}</p>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t border-surface-200 bg-surface-50 dark:bg-neutral-900">
          {finished ? (
            <div className="flex items-center justify-center gap-4 py-2">
              <p className="text-sm text-green-600 dark:text-green-400 font-semibold">Lead criado com sucesso!</p>
              <button onClick={() => navigate('/pipeline')} className="btn-primary text-xs py-2.5">Ver no Pipeline <ArrowRight size={15} /></button>
            </div>
          ) : messages.length > 0 ? (
            <div className="flex gap-3">
              <input className="input flex-1" placeholder="Digite sua resposta..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} autoFocus />
              <button onClick={handleSend} className="btn-primary px-5"><Send size={17} /></button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

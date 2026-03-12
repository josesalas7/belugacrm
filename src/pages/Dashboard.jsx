import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, Users, DollarSign, AlertTriangle, ArrowRight } from 'lucide-react'
import { useCRM } from '../context/CRMContext'
import { useTheme } from '../App'
import { getConversionStats, daysSinceInteraction } from '../utils/helpers'

const COLORS = ['#1d1d1f', '#f59e0b', '#8b5cf6', '#22c55e']
const COLORS_DARK = ['#e5e5e5', '#f59e0b', '#a78bfa', '#4ade80']

export default function Dashboard() {
  const { leads, stages, alertDays, assessores } = useCRM()
  const { dark } = useTheme()
  const { counts, conversions } = getConversionStats(leads, stages)
  const colors = dark ? COLORS_DARK : COLORS

  const pipelineData = stages.map(s => ({ name: s.label, leads: counts[s.id] || 0 }))
  const pieData = stages.map((s, i) => ({ name: s.label, value: counts[s.id] || 0, color: colors[i] })).filter(d => d.value > 0)

  const totalLeads = leads.length
  const closedLeads = counts['fechamento'] || 0
  const conversionRate = totalLeads > 0 ? Math.round((closedLeads / totalLeads) * 100) : 0
  const staleLeads = leads.filter(l => l.stage !== 'fechamento' && daysSinceInteraction(l.lastInteraction) >= alertDays)

  const totalPotential = leads.reduce((sum, l) => {
    const orc = l.preDiagnostico?.orcamento || ''
    const match = orc.match(/[\d.]+/g)
    return match ? sum + parseInt(match[0]) * 1000 : sum
  }, 0)

  const assessorStats = assessores.map(a => {
    const aLeads = leads.filter(l => l.reuniao?.assessor === a.name)
    const aClosed = aLeads.filter(l => l.stage === 'fechamento')
    return { name: a.name, avatar: a.avatar, total: aLeads.length, closed: aClosed.length, rate: aLeads.length > 0 ? Math.round((aClosed.length / aLeads.length) * 100) : 0 }
  })

  const chartTextColor = dark ? '#6e6e73' : '#86868b'
  const chartGridColor = dark ? '#2c2c2e' : '#e8e8ed'
  const chartBarColor = dark ? '#ffffff' : '#1d1d1f'

  return (
    <div className="p-5 lg:p-8">
      <div className="mb-8">
        <h1 className="text-xl font-display font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-ink-tertiary mt-1">Visão geral do funil comercial</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[
          { icon: Users, color: 'bg-blue-50 dark:bg-blue-950/30', iconColor: 'text-blue-500', value: totalLeads, label: 'Total de Leads' },
          { icon: TrendingUp, color: 'bg-green-50 dark:bg-green-950/30', iconColor: 'text-green-500', value: `${conversionRate}%`, label: 'Taxa de Conversão' },
          { icon: DollarSign, color: 'bg-purple-50 dark:bg-purple-950/30', iconColor: 'text-purple-500', value: `R$ ${(totalPotential / 1000).toFixed(0)}k`, label: 'Valor Potencial' },
          { icon: AlertTriangle, color: 'bg-amber-50 dark:bg-amber-950/30', iconColor: 'text-amber-500', value: staleLeads.length, label: 'Leads Parados' },
        ].map(({ icon: Icon, color, iconColor, value, label }) => (
          <div key={label} className="card p-6">
            <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center mb-4`}>
              <Icon size={20} className={iconColor} />
            </div>
            <p className="text-2xl font-display font-bold">{value}</p>
            <p className="text-xs text-ink-tertiary mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        <div className="card p-6">
          <h3 className="font-display font-bold text-sm mb-5">Leads por Etapa</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} barSize={44}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: chartTextColor }} />
                <YAxis tick={{ fontSize: 12, fill: chartTextColor }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: `1px solid ${chartGridColor}`, background: dark ? '#1c1c1e' : '#fff', color: dark ? '#f5f5f7' : '#1d1d1f' }} />
                <Bar dataKey="leads" fill={chartBarColor} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-display font-bold text-sm mb-5">Distribuição do Funil</h3>
          <div className="h-72 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={95} innerRadius={55} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: `1px solid ${chartGridColor}`, background: dark ? '#1c1c1e' : '#fff', color: dark ? '#f5f5f7' : '#1d1d1f' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3 shrink-0 pr-4">
              {pieData.map((d, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }} />
                  <span className="text-xs text-ink-secondary whitespace-nowrap">{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-6">
          <h3 className="font-display font-bold text-sm mb-5">Conversão entre Etapas</h3>
          <div className="space-y-5">
            {conversions.map((c, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm"><span className="font-medium">{c.from}</span><ArrowRight size={14} className="text-ink-tertiary" /><span className="font-medium">{c.to}</span></div>
                  <span className="text-sm font-bold text-brand-500">{c.rate}%</span>
                </div>
                <div className="h-2.5 bg-surface-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-500 dark:bg-white rounded-full transition-all duration-500" style={{ width: `${c.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-display font-bold text-sm mb-5">Performance por Assessor</h3>
          <div className="space-y-5">
            {assessorStats.map((a, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-brand-50 dark:bg-neutral-800 flex items-center justify-center text-brand-600 dark:text-neutral-300 font-bold text-xs shrink-0">{a.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5"><p className="text-sm font-semibold truncate">{a.name}</p><span className="text-xs text-ink-tertiary">{a.total} leads · {a.closed} fechados</span></div>
                  <div className="h-2.5 bg-surface-100 dark:bg-neutral-800 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${a.rate}%` }} /></div>
                </div>
                <span className="text-sm font-bold text-green-600 dark:text-green-400 w-14 text-right">{a.rate}%</span>
              </div>
            ))}
            {assessorStats.every(a => a.total === 0) && <p className="text-sm text-ink-tertiary text-center py-6">Nenhuma reunião atribuída</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

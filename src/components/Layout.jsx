import React, { useState, useEffect } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { LayoutGrid, Users, MessageCircle, BarChart3, Settings, Bell, X, AlertTriangle, Menu, Moon, Sun } from 'lucide-react'
import { useCRM } from '../context/CRMContext'
import { useTheme } from '../App'
import { daysSinceInteraction, timeAgo } from '../utils/helpers'

const NAV_ITEMS = [
  { to: '/pipeline', icon: LayoutGrid, label: 'Pipeline' },
  { to: '/leads', icon: Users, label: 'Leads' },
  { to: '/whatsapp', icon: MessageCircle, label: 'WhatsApp' },
  { to: '/dashboard', icon: BarChart3, label: 'Dashboard' },
  { to: '/settings', icon: Settings, label: 'Configurações' },
]

export default function Layout() {
  const { leads, alertDays, notifications, addNotification, dismissNotification } = useCRM()
  const { dark, toggle } = useTheme()
  const [showNotifs, setShowNotifs] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { setSidebarOpen(false) }, [location])

  useEffect(() => {
    const stale = leads.filter(l =>
      l.stage !== 'fechamento' && daysSinceInteraction(l.lastInteraction) >= alertDays
    )
    stale.forEach(lead => {
      const alreadyNotified = notifications.some(n => n.leadId === lead.id && n.type === 'stale')
      if (!alreadyNotified) {
        addNotification({ type: 'stale', leadId: lead.id, title: `Lead parado: ${lead.name}`, message: `${lead.company} está sem interação há ${daysSinceInteraction(lead.lastInteraction)} dias.` })
      }
    })
  }, [leads, alertDays]) // eslint-disable-line

  const unreadCount = notifications.length

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-page)' }}>
      {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-[260px] flex flex-col transform transition-transform duration-200 ease-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border-default)' }}>
        <div className="h-16 flex items-center px-6 shrink-0" style={{ borderBottom: '1px solid var(--border-default)' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" stroke="var(--bg-card)" strokeWidth="2.5" strokeLinecap="round">
                <path d="M4 12C4 12 8 6 12 6C16 6 16 10 16 10C16 10 16 14 20 14" />
              </svg>
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Beluga</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <item.icon size={20} /> {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-5" style={{ borderTop: '1px solid var(--border-default)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm" style={{ background: 'var(--bg-muted)', color: 'var(--text-2)' }}>CM</div>
            <div className="flex-1"><p className="text-sm font-semibold leading-tight">Carlos Mendes</p><p className="text-xs" style={{ color: 'var(--text-3)' }}>Assessor</p></div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 backdrop-blur-xl flex items-center justify-between px-5 lg:px-8 shrink-0 sticky top-0 z-20"
          style={{ background: 'var(--bg-card-80)', borderBottom: '1px solid var(--border-default)' }}>
          <button className="lg:hidden p-2.5 -ml-2 rounded-xl" onClick={() => setSidebarOpen(true)} style={{ color: 'var(--text-1)' }}>
            <Menu size={22} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-2.5 rounded-xl transition-colors" style={{ color: 'var(--text-3)' }} title={dark ? 'Modo claro' : 'Modo escuro'}>
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="relative">
              <button onClick={() => setShowNotifs(!showNotifs)} className="relative p-2.5 rounded-xl transition-colors" style={{ color: 'var(--text-2)' }}>
                <Bell size={20} />
                {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{unreadCount > 9 ? '9+' : unreadCount}</span>}
              </button>
              {showNotifs && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifs(false)} />
                  <div className="absolute right-0 top-14 w-96 card shadow-xl z-50 overflow-hidden">
                    <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-default)' }}>
                      <span className="font-semibold text-sm">Notificações</span>
                      <span className="text-xs" style={{ color: 'var(--text-3)' }}>{unreadCount} alertas</span>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-sm" style={{ color: 'var(--text-3)' }}>Nenhuma notificação</div>
                      ) : notifications.map(n => (
                        <div key={n.id} className="px-5 py-4 flex gap-3 hover:opacity-80" style={{ borderBottom: '1px solid var(--border-light)' }}>
                          <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{n.title}</p>
                            <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-3)' }}>{n.message}</p>
                            <p className="text-[11px] mt-1.5" style={{ color: 'var(--text-3)' }}>{timeAgo(n.timestamp)}</p>
                          </div>
                          <button onClick={() => dismissNotification(n.id)} className="shrink-0 p-1.5 rounded-lg"><X size={14} style={{ color: 'var(--text-3)' }} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto" style={{ background: 'var(--bg-page)' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

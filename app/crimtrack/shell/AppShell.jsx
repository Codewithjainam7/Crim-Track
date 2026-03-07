'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { Activity, FileText, Plus, Grid, Map, Printer, Database, TrendingUp, Link, Star, AlertTriangle, LogOut, ChevronRight } from 'lucide-react'
import { formatTime } from '../utils'
import { logAudit } from '../utils'

const OFFICER_NAV = [
    { id: 'dashboard', icon: Activity, label: 'DASHBOARD' },
    { id: 'cases', icon: FileText, label: 'CASES' },
    { id: 'new-case', icon: Plus, label: 'NEW CASE' },
    { id: 'board', icon: Grid, label: 'INVEST. BOARD' },
    { id: 'heatmap', icon: Map, label: 'HEATMAP' },
    { id: 'reports', icon: Printer, label: 'REPORTS' },
    { id: 'audit', icon: Database, label: 'AUDIT LOG' },
]

const SENIOR_NAV = [
    { id: 'command', icon: TrendingUp, label: 'COMMAND' },
    { id: 'all-cases', icon: FileText, label: 'ALL CASES' },
    { id: 'board', icon: Grid, label: 'INVEST. BOARD' },
    { id: 'heatmap', icon: Map, label: 'HEATMAP' },
    { id: 'correlation', icon: Link, label: 'CORRELATION' },
    { id: 'reports', icon: Printer, label: 'REPORTS' },
    { id: 'audit', icon: Database, label: 'AUDIT LOG' },
    { id: 'flagged', icon: Star, label: 'FLAGGED CASES' },
]

const SidebarItem = ({ id, icon: Icon, label, active, onClick }) => {
    const [hov, setHov] = useState(false)
    return (
        <button
            onClick={() => onClick(id)}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 14px', background: active ? 'rgba(232,160,32,0.08)' : 'transparent',
                border: 'none',
                borderLeft: `3px solid ${active ? '#E8A020' : 'transparent'}`,
                color: active ? '#E8A020' : hov ? '#E8EAF0' : '#8A8F9E',
                fontFamily: 'Bebas Neue, cursive', fontSize: '13px', letterSpacing: '1.5px',
                cursor: 'pointer', textAlign: 'left',
                transition: 'all 150ms cubic-bezier(0.4,0,0.2,1)',
            }}
        >
            <Icon size={15} />
            <span style={{ flex: 1 }}>{label}</span>
            {active && <ChevronRight size={12} />}
        </button>
    )
}

export default function AppShell({ user, currentPage, onNavigate, onLogout, children }) {
    const [sessionTime, setSessionTime] = useState(30 * 60)
    const idleStartRef = useRef(Date.now())
    const lastInteractionRef = useRef(Date.now())

    useEffect(() => {
        // Only track meaningful interactions (not passive mousemove)
        const onActivity = () => {
            const now = Date.now()
            // Only reset if there was genuine inactivity (> 2s gap)
            if (now - lastInteractionRef.current > 2000) {
                idleStartRef.current = now
            }
            lastInteractionRef.current = now
        }
        const events = ['keydown', 'click', 'scroll', 'mousedown']
        events.forEach(e => window.addEventListener(e, onActivity))

        const interval = setInterval(() => {
            const idleSeconds = Math.floor((Date.now() - lastInteractionRef.current) / 1000)
            if (idleSeconds >= 30 * 60) {
                logAudit(user, 'SESSION_TIMEOUT', null, 'Auto-logout due to inactivity')
                onLogout()
                return
            }
            setSessionTime(Math.max(0, 30 * 60 - idleSeconds))
        }, 1000)

        return () => { events.forEach(e => window.removeEventListener(e, onActivity)); clearInterval(interval) }
    }, [user, onLogout])

    const timerColor = sessionTime < 300 ? '#C0392B' : sessionTime < 600 ? '#E8A020' : '#8A8F9E'
    const timerAnim = sessionTime < 300 ? 'warningGlow 1s ease infinite' : 'none'
    const navItems = user.role === 'senior' ? SENIOR_NAV : OFFICER_NAV

    const breadcrumb = navItems.find(n => n.id === currentPage)?.label || 'DASHBOARD'

    return (
        <div style={{ display: 'flex', height: '100vh', background: '#0A0C0F', overflow: 'hidden' }}>

            {/* ── SIDEBAR ── */}
            <aside className="no-print" style={{
                width: '210px', minHeight: '100vh',
                background: '#111318', borderRight: '1px solid #2A2D35',
                display: 'flex', flexDirection: 'column',
                position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100,
            }}>
                {/* Logo */}
                <div style={{ padding: '18px 14px', borderBottom: '1px solid #2A2D35' }}>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '20px', color: '#E8A020', letterSpacing: '3px' }}>⚖ CRIMTRACK</div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '9px', color: '#555A6A', letterSpacing: '2px' }}>v2.4.1 SECURE</div>
                </div>

                {/* Nav */}
                <nav style={{ flex: 1, padding: '6px 0', overflowY: 'auto' }}>
                    {navItems.map(item => (
                        <SidebarItem key={item.id} {...item} active={currentPage === item.id} onClick={onNavigate} />
                    ))}
                </nav>

                {/* User info */}
                <div style={{ padding: '14px', borderTop: '1px solid #2A2D35' }}>
                    <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#E8EAF0', marginBottom: '2px' }}>{user.name}</div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020' }}>{user.badge}</div>
                </div>
            </aside>

            {/* ── MAIN ── */}
            <div style={{ marginLeft: '210px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>

                {/* Header */}
                <header className="no-print" style={{
                    height: '52px',
                    background: '#111318', borderBottom: '1px solid #2A2D35',
                    display: 'flex', alignItems: 'center', padding: '0 20px', gap: '14px',
                    position: 'sticky', top: 0, zIndex: 99, flexShrink: 0,
                }}>
                    <div style={{ flex: 1, fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A', letterSpacing: '1px' }}>
                        CRIMTRACK / {breadcrumb}
                    </div>

                    <div style={{
                        fontFamily: 'IBM Plex Mono', fontSize: '12px', color: timerColor,
                        animation: timerAnim, padding: '3px 10px',
                        border: `1px solid ${timerColor}50`, borderRadius: '4px',
                    }}>
                        SESSION: {formatTime(sessionTime)}
                    </div>

                    <div style={{
                        fontFamily: 'Bebas Neue, cursive', fontSize: '11px', letterSpacing: '1px',
                        padding: '3px 10px', border: '1px solid #E8A020', color: '#E8A020',
                        borderRadius: '4px', background: 'rgba(232,160,32,0.1)',
                    }}>
                        {user.role === 'senior' ? '⭐ SR. OFFICER' : '🔍 INV. OFFICER'}
                    </div>

                    <button onClick={() => { logAudit(user, 'LOGOUT', null, 'Manual logout'); onLogout() }} style={{
                        padding: '5px 12px', background: 'transparent',
                        border: '1px solid #2A2D35', borderRadius: '4px',
                        color: '#8A8F9E', fontFamily: 'Inter Tight', fontSize: '12px',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                        transition: 'all 150ms',
                    }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#C0392B'; e.currentTarget.style.color = '#C0392B' }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#2A2D35'; e.currentTarget.style.color = '#8A8F9E' }}
                    >
                        <LogOut size={13} /> Logout
                    </button>
                </header>

                {/* Page content */}
                <main style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
                    {children}
                </main>
            </div>
        </div>
    )
}

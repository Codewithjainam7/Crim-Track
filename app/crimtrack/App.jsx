'use client'
import { useState, useEffect, useCallback, useMemo } from 'react'
import { GLOBAL_STYLES, LS_KEYS } from './constants'
import { getLS, setLS, logAudit, updateCaseInLS } from './utils'
import LoginScreen from './auth/LoginScreen'
import AppShell from './shell/AppShell'
import OfficerDashboard from './dashboard/OfficerDashboard'
import CommandDashboard from './dashboard/CommandDashboard'
import CaseList from './cases/CaseList'
import NewCaseForm from './cases/NewCaseForm'
import CaseDetail from './cases/CaseDetail'
import CorkBoard from './board/CorkBoard'
import HeatmapView from './heatmap/HeatmapView'
import ReportModule from './reports/ReportModule'
import AuditLog from './audit/AuditLog'
import CorrelationGraph from './correlation/CorrelationGraph'

export default function App() {
    const [user, setUser] = useState(null)
    const [page, setPage] = useState('dashboard')
    const [cases, setCases] = useState([])
    const [selectedCase, setSelectedCase] = useState(null)
    const [boardCase, setBoardCase] = useState(null)
    const [stylesInjected, setInjected] = useState(false)

    // Inject global styles once
    useEffect(() => {
        if (stylesInjected) return
        const style = document.createElement('style')
        style.textContent = GLOBAL_STYLES
        document.head.appendChild(style)
        setInjected(true)
    }, [stylesInjected])

    // Load cases from localStorage
    const loadCases = useCallback(() => {
        setCases(getLS(LS_KEYS.CASES))
    }, [])

    useEffect(() => {
        if (user) loadCases()
    }, [user, loadCases])

    // ── Auth handlers ──
    const handleLogin = useCallback((userData) => {
        setUser(userData)
        setPage(userData.role === 'senior' ? 'command' : 'dashboard')
    }, [])

    const handleLogout = useCallback(() => {
        setUser(null)
        setPage('dashboard')
        setSelectedCase(null)
        setBoardCase(null)
    }, [])

    // ── Navigation ──
    const handleNavigate = useCallback((pageId, caseId) => {
        setPage(pageId)
        setSelectedCase(null)
        setBoardCase(null)
        if (caseId) {
            setCases(prev => {
                const c = prev.find(x => x.id === caseId)
                if (c) setSelectedCase(c)
                return prev
            })
        }
    }, [])

    // ── Case mutations ──
    const handleUpdateCase = useCallback((updatedCase) => {
        const updated = { ...updatedCase, updatedAt: new Date().toISOString() }
        updateCaseInLS(updated)
        setCases(prev => prev.map(c => c.id === updated.id ? updated : c))
        setSelectedCase(prev => prev?.id === updated.id ? updated : prev)
        setBoardCase(prev => prev?.id === updated.id ? updated : prev)
    }, [])

    const handleCreateCase = useCallback((newCase) => {
        const caseWithTimestamps = {
            ...newCase,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        }
        const allCases = getLS(LS_KEYS.CASES)
        allCases.unshift(caseWithTimestamps)
        setLS(LS_KEYS.CASES, allCases)
        setCases(allCases)
        setSelectedCase(caseWithTimestamps)
        setPage('cases')
    }, [])

    // ── Board for specific case ──
    const openBoard = useCallback((caseId) => {
        setCases(prev => {
            const c = prev.find(x => x.id === caseId)
            if (c) { setBoardCase(c); setPage('board') }
            return prev
        })
    }, [])

    const openReport = useCallback((caseId) => {
        setPage('reports')
        // selectedCase handled by report module
    }, [])

    const openCaseFromCorrelation = useCallback((caseId) => {
        setCases(prev => {
            const c = prev.find(x => x.id === caseId)
            if (c) { setSelectedCase(c); setPage('cases') }
            return prev
        })
    }, [])

    // ── Not logged in ──
    if (!user) return <LoginScreen onLogin={handleLogin} />

    // ── Determine what's on screen ──
    const renderPage = () => {
        // If viewing a specific case
        if (selectedCase && (page === 'cases' || page === 'all-cases')) {
            return (
                <CaseDetail
                    caseData={selectedCase}
                    user={user}
                    apiKey={user.apiKey}
                    onBack={() => setSelectedCase(null)}
                    onUpdate={handleUpdateCase}
                    allCases={cases}
                />
            )
        }

        switch (page) {
            case 'dashboard':
                return <OfficerDashboard cases={cases} user={user} onNavigate={handleNavigate} />

            case 'command':
                return <CommandDashboard cases={cases} user={user} onNavigate={handleNavigate} />

            case 'cases':
            case 'all-cases':
                return (
                    <CaseList
                        cases={cases}
                        user={user}
                        onViewCase={(id) => {
                            const c = cases.find(x => x.id === id)
                            if (c) setSelectedCase(c)
                        }}
                        onNewCase={() => setPage('new-case')}
                        onBoard={openBoard}
                        onReport={openReport}
                    />
                )

            case 'new-case':
                return (
                    <NewCaseForm
                        onSave={handleCreateCase}
                        onCancel={() => setPage('cases')}
                        user={user}
                        existingCases={cases}
                    />
                )

            case 'board': {
                const bc = boardCase || (cases.length > 0 ? cases[0] : null)
                if (!bc) return <div style={{ textAlign: 'center', padding: '60px', color: '#555A6A', fontFamily: 'Inter Tight' }}>No cases available for the investigation board. Create a case first.</div>
                return (
                    <div>
                        {/* Case selector for board */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '26px', letterSpacing: '3px', color: '#E8EAF0' }}>INVESTIGATION BOARD</div>
                            <select
                                value={bc.id}
                                onChange={(e) => {
                                    const c = cases.find(x => x.id === e.target.value)
                                    if (c) setBoardCase(c)
                                }}
                                style={{
                                    background: '#0A0C0F', border: '1px solid #2A2D35', borderRadius: '4px',
                                    color: '#E8A020', fontFamily: 'IBM Plex Mono', fontSize: '12px',
                                    padding: '6px 12px', outline: 'none',
                                }}
                            >
                                {cases.map(c => <option key={c.id} value={c.id}>{c.id} — {c.title}</option>)}
                            </select>
                        </div>
                        <CorkBoard
                            caseData={bc}
                            onUpdate={handleUpdateCase}
                            user={user}
                            apiKey={user.apiKey}
                            isReadOnly={bc.locked && user.role !== 'senior'}
                        />
                    </div>
                )
            }

            case 'heatmap':
                return <HeatmapView cases={cases} />

            case 'reports':
                return (
                    <ReportModule
                        cases={cases}
                        user={user}
                        apiKey={user.apiKey}
                        onUpdateCase={handleUpdateCase}
                    />
                )

            case 'audit':
                return <AuditLog user={user} />

            case 'correlation':
                return (
                    <CorrelationGraph
                        cases={cases}
                        user={user}
                        apiKey={user.apiKey}
                        onViewCase={openCaseFromCorrelation}
                    />
                )

            case 'flagged':
                return (
                    <CaseList
                        cases={cases.filter(c => c.priority)}
                        user={{ ...user, role: 'senior' }}
                        onViewCase={(id) => {
                            const c = cases.find(x => x.id === id)
                            if (c) { setSelectedCase(c); setPage('all-cases') }
                        }}
                        onNewCase={() => setPage('new-case')}
                        onBoard={openBoard}
                        onReport={openReport}
                    />
                )

            default:
                return <OfficerDashboard cases={cases} user={user} onNavigate={handleNavigate} />
        }
    }

    return (
        <AppShell
            user={user}
            currentPage={page}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
        >
            {renderPage()}
        </AppShell>
    )
}

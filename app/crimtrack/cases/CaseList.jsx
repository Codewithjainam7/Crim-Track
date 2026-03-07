'use client'
import { useState, useMemo, useCallback } from 'react'
import { Search, Grid, List, Filter, Plus, FileText, Edit, Printer, Star } from 'lucide-react'
import { computeHealthScore, formatDate, logAudit } from '../utils'
import { StatusPill, PriorityBadge, Btn, inputStyle } from '../components/ui'
import { STATUSES, CRIME_TYPES, getScoreLabel } from '../constants'

const CaseCard = ({ c, onClick, onBoard, onReport }) => {
    const health = computeHealthScore(c)
    const [hov, setHov] = useState(false)
    const healthColor = health > 60 ? '#27AE60' : health > 30 ? '#E8A020' : '#C0392B'
    return (
        <div
            onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            style={{
                background: '#1A1D24', border: `1px solid ${hov ? '#E8A020' : '#2A2D35'}`,
                borderRadius: '4px', padding: '18px',
                cursor: 'pointer', transition: 'border-color 150ms, box-shadow 150ms',
                boxShadow: hov ? '0 0 20px rgba(232,160,32,0.1)' : '0 2px 8px rgba(0,0,0,0.3)',
                display: 'flex', flexDirection: 'column', gap: '10px',
                animation: 'slideUp 0.2s ease',
            }}
            onClick={() => onClick(c.id)}
        >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020' }}>{c.id}</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <StatusPill status={c.status} />
                    <PriorityBadge high={c.priority} />
                </div>
            </div>

            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '18px', letterSpacing: '1.5px', color: '#E8EAF0', lineHeight: 1.2 }}>{c.title}</div>

            <div style={{ display: 'flex', gap: '12px' }}>
                <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', background: '#0A0C0F', padding: '2px 8px', borderRadius: '3px', border: '1px solid #2A2D35' }}>{c.type}</span>
                <span style={{ fontFamily: 'Inter Tight', fontSize: '11px', color: '#555A6A' }}>{c.location}</span>
            </div>

            <div style={{ fontSize: '12px', color: '#8A8F9E', fontFamily: 'Inter Tight', lineHeight: '1.5', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                {c.description}
            </div>

            {/* Health score */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A' }}>CASE HEALTH</span>
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: healthColor }}>{health}%</span>
                </div>
                <div style={{ height: '4px', background: '#2A2D35', borderRadius: '2px' }}>
                    <div style={{ height: '100%', width: `${health}%`, background: healthColor, borderRadius: '2px', transition: 'width 0.8s ease' }} />
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '4px', borderTop: '1px solid #2A2D35' }}>
                <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A' }}>{c.suspects.length} suspects · {c.evidence.length} evidence</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={e => { e.stopPropagation(); onBoard(c.id) }} style={{ background: 'none', border: '1px solid #2A2D35', borderRadius: '3px', padding: '3px 8px', color: '#8A8F9E', cursor: 'pointer', fontFamily: 'IBM Plex Mono', fontSize: '10px' }}>BOARD</button>
                    <button onClick={e => { e.stopPropagation(); onReport(c.id) }} style={{ background: 'none', border: '1px solid #2A2D35', borderRadius: '3px', padding: '3px 8px', color: '#8A8F9E', cursor: 'pointer', fontFamily: 'IBM Plex Mono', fontSize: '10px' }}>REPORT</button>
                </div>
            </div>
        </div>
    )
}

const TableRow = ({ c, onClick }) => {
    const health = computeHealthScore(c)
    const [hov, setHov] = useState(false)
    return (
        <tr
            onClick={() => onClick(c.id)}
            onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            style={{ background: hov ? 'rgba(232,160,32,0.04)' : 'transparent', cursor: 'pointer', transition: 'background 150ms' }}
        >
            <td style={{ padding: '10px 12px', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020', whiteSpace: 'nowrap' }}>{c.id}</td>
            <td style={{ padding: '10px 12px', fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0' }}>{c.title}</td>
            <td style={{ padding: '10px 12px' }}><StatusPill status={c.status} /></td>
            <td style={{ padding: '10px 12px', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E' }}>{c.type}</td>
            <td style={{ padding: '10px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1, height: '4px', background: '#2A2D35', borderRadius: '2px', minWidth: '60px' }}>
                        <div style={{ height: '100%', width: `${health}%`, background: health > 60 ? '#27AE60' : health > 30 ? '#E8A020' : '#C0392B', borderRadius: '2px' }} />
                    </div>
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', width: '28px' }}>{health}</span>
                </div>
            </td>
            <td style={{ padding: '10px 12px', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A' }}>{formatDate(c.dateFiled)}</td>
            <td style={{ padding: '10px 12px', fontFamily: 'Inter Tight', fontSize: '11px', color: '#8A8F9E' }}>{c.officer}</td>
        </tr>
    )
}

export default function CaseList({ cases, user, onViewCase, onNewCase, onBoard, onReport }) {
    const [viewMode, setViewMode] = useState('grid')
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState([])
    const [typeFilter, setTypeFilter] = useState('')
    const [priFilter, setPriFilter] = useState(false)
    const [showFilters, setShowFilters] = useState(false)
    const [sortBy, setSortBy] = useState('updated')

    const visibleCases = useMemo(() => {
        let list = user.role === 'officer' ? cases.filter(c => c.officerBadge === user.badge) : cases
        if (search) list = list.filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase()))
        if (statusFilter.length) list = list.filter(c => statusFilter.includes(c.status))
        if (typeFilter) list = list.filter(c => c.type === typeFilter)
        if (priFilter) list = list.filter(c => c.priority)
        const ord = { updated: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt), filed: (a, b) => new Date(b.dateFiled) - new Date(a.dateFiled), health: (a, b) => computeHealthScore(b) - computeHealthScore(a) }
        return [...list].sort(ord[sortBy] || ord.updated)
    }, [cases, user, search, statusFilter, typeFilter, priFilter, sortBy])

    const toggleStatus = (s) => setStatusFilter(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '26px', letterSpacing: '3px', color: '#E8EAF0' }}>CASES</div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A' }}>{visibleCases.length} results</div>
                </div>
                <Btn onClick={onNewCase} variant="primary" size="md" style={{ gap: '8px' }}><Plus size={15} /> NEW CASE</Btn>
            </div>

            {/* Search + controls */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                    <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#555A6A' }} />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search cases…"
                        style={{ ...inputStyle, paddingLeft: '36px' }}
                        onFocus={e => e.target.style.borderColor = '#E8A020'}
                        onBlur={e => e.target.style.borderColor = '#2A2D35'}
                    />
                </div>

                <Btn onClick={() => setShowFilters(!showFilters)} variant="secondary" size="md">
                    <Filter size={14} /> FILTERS {statusFilter.length + (typeFilter ? 1 : 0) + (priFilter ? 1 : 0) > 0 ? `(${statusFilter.length + (typeFilter ? 1 : 0) + (priFilter ? 1 : 0)})` : ''}
                </Btn>

                <div style={{ display: 'flex', border: '1px solid #2A2D35', borderRadius: '4px', overflow: 'hidden' }}>
                    {[['grid', Grid], ['list', List]].map(([m, Icon]) => (
                        <button key={m} onClick={() => setViewMode(m)} style={{
                            padding: '6px 12px', background: viewMode === m ? '#E8A020' : 'transparent',
                            border: 'none', cursor: 'pointer', color: viewMode === m ? '#000' : '#8A8F9E',
                            display: 'flex', alignItems: 'center', transition: 'all 150ms',
                        }}><Icon size={14} /></button>
                    ))}
                </div>

                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ ...inputStyle, width: 'auto', padding: '8px 12px' }}>
                    <option value="updated">Sort: Last Updated</option>
                    <option value="filed">Sort: Date Filed</option>
                    <option value="health">Sort: Health Score</option>
                </select>
            </div>

            {/* Filters panel */}
            {showFilters && (
                <div style={{ background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', padding: '16px', marginBottom: '16px', display: 'flex', gap: '24px', flexWrap: 'wrap', animation: 'slideUp 0.2s ease' }}>
                    <div>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '8px', letterSpacing: '1px' }}>STATUS</div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            {STATUSES.map(s => (
                                <button key={s} onClick={() => toggleStatus(s)} style={{
                                    fontFamily: 'Bebas Neue, cursive', fontSize: '11px', letterSpacing: '1px',
                                    padding: '3px 10px', borderRadius: '3px', cursor: 'pointer',
                                    background: statusFilter.includes(s) ? '#E8A020' : 'transparent',
                                    border: `1px solid ${statusFilter.includes(s) ? '#E8A020' : '#2A2D35'}`,
                                    color: statusFilter.includes(s) ? '#000' : '#8A8F9E',
                                    transition: 'all 150ms',
                                }}>{s}</button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '8px', letterSpacing: '1px' }}>TYPE</div>
                        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ ...inputStyle, width: 'auto', padding: '6px 10px', fontSize: '12px' }}>
                            <option value="">All Types</option>
                            {CRIME_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E' }}>
                            <input type="checkbox" checked={priFilter} onChange={e => setPriFilter(e.target.checked)} />
                            High Priority Only
                        </label>
                    </div>
                    <button onClick={() => { setStatusFilter([]); setTypeFilter(''); setPriFilter(false) }} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#C0392B', fontFamily: 'IBM Plex Mono', fontSize: '11px', cursor: 'pointer', alignSelf: 'flex-end' }}>
                        CLEAR FILTERS
                    </button>
                </div>
            )}

            {/* Empty state */}
            {visibleCases.length === 0 && (
                <div style={{ textAlign: 'center', padding: '60px', color: '#555A6A', fontFamily: 'Inter Tight' }}>
                    <FileText size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                    <div style={{ fontSize: '16px', marginBottom: '8px' }}>No cases found</div>
                    <div style={{ fontSize: '13px' }}>Try adjusting filters or create a new case</div>
                </div>
            )}

            {/* Grid view */}
            {viewMode === 'grid' && visibleCases.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                    {visibleCases.map(c => <CaseCard key={c.id} c={c} onClick={onViewCase} onBoard={onBoard} onReport={onReport} />)}
                </div>
            )}

            {/* Table view */}
            {viewMode === 'list' && visibleCases.length > 0 && (
                <div style={{ background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#0A0C0F' }}>
                                {['CASE ID', 'TITLE', 'STATUS', 'TYPE', 'HEALTH', 'DATE FILED', 'OFFICER'].map(h => (
                                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', letterSpacing: '1px', borderBottom: '1px solid #2A2D35', whiteSpace: 'nowrap' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {visibleCases.map(c => <TableRow key={c.id} c={c} onClick={onViewCase} />)}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

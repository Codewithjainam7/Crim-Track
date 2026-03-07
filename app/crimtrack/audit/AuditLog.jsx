'use client'
import { useState, useMemo } from 'react'
import { Database, Search } from 'lucide-react'
import { getLS } from '../utils'
import { LS_KEYS } from '../constants'
import { inputStyle } from '../components/ui'
import { formatDateTime } from '../utils'

const ACTION_COLORS = {
    LOGIN_SUCCESS: '#27AE60', LOGIN_FAILED: '#C0392B', LOGOUT: '#555A6A', SESSION_TIMEOUT: '#555A6A',
    CASE_CREATED: '#E8A020', CASE_UPDATED: '#E8A020', CASE_SEALED: '#C0392B',
    EVIDENCE_ADDED: '#27AE60', EVIDENCE_DELETED: '#C0392B',
    WITNESS_ADDED: '#2980B9', WITNESS_DELETED: '#C0392B',
    SUSPECT_ADDED: '#E87820', SUSPECT_DELETED: '#C0392B', SUSPECT_STAGE_CHANGED: '#E8A020',
    AI_ANALYSIS_RUN: '#8B5CF6',
    REPORT_GENERATED: '#2980B9', REPORT_APPROVED: '#27AE60', REPORT_REJECTED: '#C0392B', REPORT_PRINTED: '#8A8F9E',
}

const ACTION_CATEGORIES = ['All', 'LOGIN', 'CASE', 'EVIDENCE', 'WITNESS', 'SUSPECT', 'AI', 'REPORT']

export default function AuditLog({ user }) {
    const [search, setSearch] = useState('')
    const [category, setCat] = useState('All')
    const [dateFrom, setFrom] = useState('')
    const [dateTo, setTo] = useState('')

    const allEntries = useMemo(() => getLS(LS_KEYS.AUDIT), [])

    const entries = useMemo(() => {
        let list = allEntries
        if (search) list = list.filter(e => e.action?.includes(search.toUpperCase()) || e.details?.toLowerCase().includes(search.toLowerCase()) || e.user?.toLowerCase().includes(search.toLowerCase()) || e.caseId?.includes(search))
        if (category !== 'All') list = list.filter(e => e.action?.startsWith(category))
        if (dateFrom) list = list.filter(e => e.timestamp >= dateFrom)
        if (dateTo) list = list.filter(e => e.timestamp <= dateTo + 'T23:59:59Z')
        return list
    }, [allEntries, search, category, dateFrom, dateTo])

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '26px', letterSpacing: '3px', color: '#E8EAF0' }}>AUDIT LOG</div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A' }}>{entries.length} entries · non-editable</div>
                </div>
                <div style={{ padding: '6px 12px', background: 'rgba(39,174,96,0.1)', border: '1px solid rgba(39,174,96,0.3)', borderRadius: '4px', fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#27AE60' }}>
                    🔒 IMMUTABLE RECORD
                </div>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                    <Search size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#555A6A' }} />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search log…" style={{ ...inputStyle, paddingLeft: '34px' }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {ACTION_CATEGORIES.map(cat => (
                        <button key={cat} onClick={() => setCat(cat)} style={{
                            fontFamily: 'IBM Plex Mono', fontSize: '10px', letterSpacing: '1px',
                            padding: '4px 10px', borderRadius: '3px', cursor: 'pointer',
                            background: category === cat ? '#E8A020' : 'transparent',
                            border: `1px solid ${category === cat ? '#E8A020' : '#2A2D35'}`,
                            color: category === cat ? '#000' : '#8A8F9E',
                            transition: 'all 150ms',
                        }}>{cat}</button>
                    ))}
                </div>
                <input type="date" value={dateFrom} onChange={e => setFrom(e.target.value)} style={{ ...inputStyle, width: '140px', padding: '6px 10px' }} title="From date" />
                <input type="date" value={dateTo} onChange={e => setTo(e.target.value)} style={{ ...inputStyle, width: '140px', padding: '6px 10px' }} title="To date" />
            </div>

            {entries.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#555A6A', fontFamily: 'Inter Tight' }}>
                    <Database size={36} style={{ marginBottom: '10px', opacity: 0.3 }} />
                    <div>No audit entries match.</div>
                </div>
            )}

            <div style={{ background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#0A0C0F' }}>
                            {['TIMESTAMP', 'USER', 'BADGE', 'ACTION', 'CASE ID', 'DETAILS'].map(h => (
                                <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', letterSpacing: '1px', borderBottom: '1px solid #2A2D35', whiteSpace: 'nowrap' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map((e, i) => {
                            const ac = ACTION_COLORS[e.action] || '#8A8F9E'
                            return (
                                <tr key={e.id || i} style={{ borderBottom: '1px solid #111318', transition: 'background 150ms' }}
                                    onMouseEnter={x => x.currentTarget.style.background = 'rgba(232,160,32,0.03)'}
                                    onMouseLeave={x => x.currentTarget.style.background = 'transparent'}
                                >
                                    <td style={{ padding: '8px 12px', fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', whiteSpace: 'nowrap' }}>{formatDateTime(e.timestamp)}</td>
                                    <td style={{ padding: '8px 12px', fontFamily: 'Inter Tight', fontSize: '12px', color: '#E8EAF0', whiteSpace: 'nowrap' }}>{e.user}</td>
                                    <td style={{ padding: '8px 12px', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020' }}>{e.badge}</td>
                                    <td style={{ padding: '8px 12px' }}>
                                        <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: ac, background: `${ac}18`, border: `1px solid ${ac}40`, padding: '2px 8px', borderRadius: '3px', whiteSpace: 'nowrap' }}>{e.action}</span>
                                    </td>
                                    <td style={{ padding: '8px 12px', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020', whiteSpace: 'nowrap' }}>{e.caseId || '—'}</td>
                                    <td style={{ padding: '8px 12px', fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E' }}>{e.details}</td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

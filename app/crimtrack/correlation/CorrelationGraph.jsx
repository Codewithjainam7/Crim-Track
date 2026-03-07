'use client'
import { useState, useCallback, useEffect } from 'react'
import { Zap, Link } from 'lucide-react'
import { Btn, AILoadingState, ErrorBanner, Card } from '../components/ui'
import { runCaseCorrelation, logAudit } from '../apiClient'
import { logAudit as auditLog } from '../utils'
import { STATUS_COLORS } from '../constants'

export default function CorrelationGraph({ cases, user, apiKey, onViewCase }) {
    const [correlations, setCorrs] = useState([])
    const [positions, setPositions] = useState({})
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        const radius = 220, cx = 420, cy = 260
        const pos = {}
        cases.forEach((c, i) => {
            const angle = (i / cases.length) * 2 * Math.PI - Math.PI / 2
            pos[c.id] = { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) }
        })
        setPositions(pos)
    }, [cases])

    const runAnalysis = useCallback(async () => {
        if (!apiKey) { setError('API key required.'); return }
        if (cases.length < 2) { setError('Need at least 2 cases for correlation.'); return }
        setLoading(true)
        try {
            const result = await runCaseCorrelation(apiKey, cases)
            setCorrs(result)
            auditLog(user, 'AI_ANALYSIS_RUN', null, 'Case Correlation Analysis')
        } catch (e) { setError(`AI Error: ${e.message}`) }
        setLoading(false)
    }, [apiKey, cases, user])

    const strengthOpacity = { strong: 0.9, medium: 0.6, weak: 0.3 }
    const strengthWidth = { strong: 3, medium: 2, weak: 1 }

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '26px', letterSpacing: '3px', color: '#E8EAF0' }}>CASE CORRELATION</div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A' }}>AI-powered pattern and link detection across all cases</div>
                </div>
                <Btn onClick={runAnalysis} variant="primary" disabled={loading}><Zap size={14} /> RUN CORRELATION ANALYSIS</Btn>
            </div>

            {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

            <div style={{ position: 'relative', background: '#111318', border: '1px solid #2A2D35', borderRadius: '4px', overflow: 'hidden' }}>
                {loading && (
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,12,15,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5 }}>
                        <AILoadingState message="ARIA analyzing case correlations…" />
                    </div>
                )}

                <svg width="100%" height="540" viewBox="0 0 840 520" style={{ display: 'block' }}>
                    {/* Background grid */}
                    <defs>
                        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(42,45,53,0.5)" strokeWidth="0.5" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />

                    {/* Correlation edges */}
                    {correlations.map((corr, i) => {
                        const from = positions[corr.case1]
                        const to = positions[corr.case2]
                        if (!from || !to) return null
                        const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2
                        const col = corr.strength === 'strong' ? '#C0392B' : '#E8A020'
                        return (
                            <g key={i}>
                                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                                    stroke={col} strokeWidth={strengthWidth[corr.strength] || 1}
                                    opacity={strengthOpacity[corr.strength] || 0.5}
                                    style={{ filter: `drop-shadow(0 0 4px ${col}50)` }}
                                />
                                <rect x={mx - 50} y={my - 10} width={100} height={17} rx={3} fill="rgba(10,12,15,0.8)" />
                                <text x={mx} y={my + 3} textAnchor="middle" fill="#E8A020" fontSize={9} fontFamily="IBM Plex Mono">{corr.reason?.slice(0, 18)}</text>
                            </g>
                        )
                    })}

                    {/* Case nodes */}
                    {cases.map(c => {
                        const pos = positions[c.id]
                        if (!pos) return null
                        const sc = STATUS_COLORS[c.status]
                        const r = c.priority ? 32 : 26
                        return (
                            <g key={c.id} onClick={() => onViewCase(c.id)} style={{ cursor: 'pointer' }}>
                                <circle cx={pos.x} cy={pos.y} r={r} fill={`${sc?.border || '#E8A020'}25`} stroke={sc?.border || '#E8A020'} strokeWidth={2} style={{ transition: 'all 200ms', filter: 'drop-shadow(0 0 6px rgba(232,160,32,0.2))' }} />
                                <text x={pos.x} y={pos.y - 6} textAnchor="middle" fill="#E8EAF0" fontSize={9} fontFamily="IBM Plex Mono">{c.id.slice(-8)}</text>
                                <text x={pos.x} y={pos.y + 6} textAnchor="middle" fill={sc?.text || '#E8A020'} fontSize={8} fontFamily="Bebas Neue, cursive" letterSpacing="0.5">{c.type}</text>
                                <text x={pos.x} y={pos.y + r + 14} textAnchor="middle" fill="#8A8F9E" fontSize={9} fontFamily="Inter Tight, sans-serif">{c.title?.slice(0, 16)}</text>
                            </g>
                        )
                    })}
                </svg>
            </div>

            {/* Correlation list */}
            {correlations.length > 0 && (
                <div style={{ marginTop: '20px' }}>
                    <Card>
                        <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '16px', letterSpacing: '2px', color: '#E8A020', marginBottom: '12px' }}>DETECTED CORRELATIONS</div>
                        {correlations.map((c, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '10px 0', borderBottom: '1px solid #2A2D35' }}>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '12px', color: '#E8A020', width: '120px', flexShrink: 0 }}>{c.case1}</div>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A' }}>←→</div>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '12px', color: '#E8A020', width: '120px', flexShrink: 0 }}>{c.case2}</div>
                                <div style={{ flex: 1, fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E' }}>{c.reason}</div>
                                <span style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '11px', letterSpacing: '1px', color: c.strength === 'strong' ? '#C0392B' : c.strength === 'medium' ? '#E8A020' : '#555A6A' }}>{c.strength?.toUpperCase()}</span>
                            </div>
                        ))}
                    </Card>
                </div>
            )}

            {correlations.length === 0 && !loading && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#555A6A', fontFamily: 'Inter Tight', marginTop: '20px' }}>
                    <Link size={36} style={{ marginBottom: '10px', opacity: 0.3 }} />
                    <div>Run analysis to detect patterns and connections between cases.</div>
                </div>
            )}
        </div>
    )
}

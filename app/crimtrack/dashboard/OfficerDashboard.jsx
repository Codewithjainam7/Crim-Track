'use client'
import { useMemo } from 'react'
import { FileText, AlertTriangle, CheckCircle, Eye, Activity, Clock, Star } from 'lucide-react'
import { computeHealthScore, computeSufficiencyIndex, formatDate } from '../utils'
import { StatusPill, ScoreBar, Card } from '../components/ui'
import { getScoreLabel, STATUS_COLORS } from '../constants'

const KpiCard = ({ label, value, icon: Icon, color, sub }) => (
    <div style={{
        background: '#1A1D24', border: '1px solid #2A2D35', borderLeft: `3px solid ${color}`,
        borderRadius: '4px', padding: '18px 20px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
    }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '12px', letterSpacing: '2px', color: '#8A8F9E', marginBottom: '8px' }}>{label}</div>
                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '36px', color: '#E8EAF0', lineHeight: 1 }}>{value}</div>
                {sub && <div style={{ fontFamily: 'Inter Tight', fontSize: '11px', color: '#555A6A', marginTop: '6px' }}>{sub}</div>}
            </div>
            <div style={{ background: `${color}20`, borderRadius: '8px', padding: '10px' }}>
                <Icon size={22} color={color} />
            </div>
        </div>
    </div>
)

export default function OfficerDashboard({ cases, user, onNavigate }) {
    const myCases = useMemo(() => cases.filter(c => c.officerBadge === user.badge), [cases, user.badge])

    const open = myCases.filter(c => c.status === 'Open').length
    const review = myCases.filter(c => c.status === 'Under Review').length
    const closed = myCases.filter(c => c.status === 'Closed').length
    const highPri = myCases.filter(c => c.priority).length
    const avgHealth = myCases.length ? Math.round(myCases.reduce((s, c) => s + computeHealthScore(c), 0) / myCases.length) : 0
    const pendRpts = myCases.filter(c => (c.reports?.length || 0) > 0 && c.seniorReview?.status !== 'approved').length

    const recentCases = useMemo(() => [...myCases].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5), [myCases])

    return (
        <div style={{ animation: 'slideUp 0.3s ease' }}>
            <div style={{ marginBottom: '24px' }}>
                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '28px', letterSpacing: '3px', color: '#E8EAF0' }}>
                    OFFICER DASHBOARD
                </div>
                <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#555A6A' }}>
                    Welcome back, {user.name} · Badge: <span style={{ fontFamily: 'IBM Plex Mono', color: '#E8A020' }}>{user.badge}</span>
                </div>
            </div>

            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '28px' }}>
                <KpiCard label="OPEN CASES" value={open} icon={FileText} color="#2980B9" />
                <KpiCard label="UNDER REVIEW" value={review} icon={Eye} color="#E8A020" />
                <KpiCard label="CLOSED" value={closed} icon={CheckCircle} color="#27AE60" />
                <KpiCard label="HIGH PRIORITY" value={highPri} icon={AlertTriangle} color="#C0392B" />
                <KpiCard label="AVG HEALTH" value={`${avgHealth}%`} icon={Activity} color="#E8A020" sub="Across your cases" />
                <KpiCard label="REPORTS PENDING" value={pendRpts} icon={Clock} color="#2980B9" />
            </div>

            {/* Recent Cases */}
            <Card>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '16px', letterSpacing: '2px', color: '#E8A020' }}>RECENT CASES</div>
                    <button onClick={() => onNavigate('cases')} style={{
                        fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020',
                        background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline',
                    }}>VIEW ALL →</button>
                </div>

                {recentCases.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '32px', color: '#555A6A', fontFamily: 'Inter Tight' }}>No cases assigned yet.</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {recentCases.map(c => {
                            const health = computeHealthScore(c)
                            return (
                                <div key={c.id} onClick={() => onNavigate('cases', c.id)} style={{
                                    display: 'grid', gridTemplateColumns: '130px 1fr 100px 80px 80px',
                                    alignItems: 'center', gap: '16px',
                                    padding: '12px 14px', background: '#0A0C0F',
                                    borderRadius: '4px', border: '1px solid #2A2D35',
                                    cursor: 'pointer', transition: 'border-color 150ms',
                                }}
                                    onMouseEnter={e => e.currentTarget.style.borderColor = '#E8A020'}
                                    onMouseLeave={e => e.currentTarget.style.borderColor = '#2A2D35'}
                                >
                                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020' }}>{c.id}</span>
                                    <span style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</span>
                                    <StatusPill status={c.status} />
                                    <div style={{ width: '80px' }}>
                                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '3px' }}>HEALTH</div>
                                        <div style={{ height: '4px', background: '#2A2D35', borderRadius: '2px' }}>
                                            <div style={{ height: '100%', width: `${health}%`, background: health > 60 ? '#27AE60' : health > 30 ? '#E8A020' : '#C0392B', borderRadius: '2px' }} />
                                        </div>
                                    </div>
                                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', textAlign: 'right' }}>{formatDate(c.updatedAt)}</span>
                                </div>
                            )
                        })}
                    </div>
                )}
            </Card>

            {/* Priority alert */}
            {highPri > 0 && (
                <div style={{
                    marginTop: '16px', padding: '14px 18px',
                    background: 'rgba(192,57,43,0.1)', border: '1px solid rgba(192,57,43,0.4)',
                    borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '12px',
                    animation: 'fadeIn 0.5s ease',
                }}>
                    <AlertTriangle size={18} color="#C0392B" />
                    <span style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E87070' }}>
                        You have <strong>{highPri}</strong> high-priority case{highPri > 1 ? 's' : ''} requiring attention.
                    </span>
                    <button onClick={() => onNavigate('cases')} style={{
                        marginLeft: 'auto', fontFamily: 'Bebas Neue, cursive', fontSize: '12px', letterSpacing: '1px',
                        color: '#C0392B', background: 'none', border: '1px solid rgba(192,57,43,0.4)', borderRadius: '4px',
                        padding: '4px 12px', cursor: 'pointer',
                    }}>VIEW →</button>
                </div>
            )}
        </div>
    )
}

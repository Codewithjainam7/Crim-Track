'use client'
import { useState, useEffect, useRef, useMemo } from 'react'
import { FileText, AlertTriangle, CheckCircle, Eye, Activity, Clock, TrendingUp } from 'lucide-react'
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { computeHealthScore, formatDate } from '../utils'
import { StatusPill, Card } from '../components/ui'
import { CRIME_TYPES } from '../constants'

const CHART_COLORS = ['#E8A020', '#2980B9', '#27AE60', '#C0392B', '#8B5CF6', '#EC4899', '#14B8A6']

const KpiCard = ({ label, value, icon: Icon, color, sub }) => (
    <div style={{
        background: '#1A1D24', border: '1px solid #2A2D35', borderLeft: `3px solid ${color}`,
        borderRadius: '4px', padding: '16px 18px',
    }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '11px', letterSpacing: '2px', color: '#8A8F9E', marginBottom: '6px' }}>{label}</div>
                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '32px', color: '#E8EAF0', lineHeight: 1 }}>{value}</div>
                {sub && <div style={{ fontFamily: 'Inter Tight', fontSize: '11px', color: '#555A6A', marginTop: '4px' }}>{sub}</div>}
            </div>
            <div style={{ background: `${color}20`, borderRadius: '6px', padding: '8px' }}>
                <Icon size={20} color={color} />
            </div>
        </div>
    </div>
)

const tooltipStyle = {
    contentStyle: { background: '#1A1D24', border: '1px solid #2A2D35', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8EAF0' },
    labelStyle: { color: '#E8A020' },
}

export default function CommandDashboard({ cases, user, onNavigate }) {
    const globeRef = useRef(null)

    const active = cases.filter(c => c.status === 'Open').length
    const review = cases.filter(c => c.status === 'Under Review').length
    const closed = cases.filter(c => c.status === 'Closed').length
    const highPri = cases.filter(c => c.priority).length
    const avgHealth = cases.length ? Math.round(cases.reduce((s, c) => s + computeHealthScore(c), 0) / cases.length) : 0
    const pendRpts = cases.filter(c => (c.reports?.length || 0) > 0 && c.seniorReview?.status !== 'approved').length

    // Crime type donut data
    const crimeData = useMemo(() => {
        const tally = {}
        cases.forEach(c => { tally[c.type] = (tally[c.type] || 0) + 1 })
        return Object.entries(tally).map(([name, value]) => ({ name, value }))
    }, [cases])

    // Cases by month bar data
    const monthData = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        const tally = Array(12).fill(0)
        const year = new Date().getFullYear()
        cases.forEach(c => {
            const d = new Date(c.dateFiled)
            if (d.getFullYear() === year) tally[d.getMonth()]++
        })
        return months.map((m, i) => ({ month: m, cases: tally[i] }))
    }, [cases])

    // Avg suspect score trend (simple — by case open date)
    const suspectScoreTrend = useMemo(() => {
        return [...cases]
            .sort((a, b) => new Date(a.dateFiled) - new Date(b.dateFiled))
            .slice(0, 8)
            .map(c => ({
                id: c.id.slice(-6),
                avg: c.suspects.length ? Math.round(c.suspects.reduce((s, x) => s + (x.finalScore || 0), 0) / c.suspects.length) : 0,
            }))
    }, [cases])

    // Workload
    const officerLoad = useMemo(() => {
        const load = {}
        cases.forEach(c => {
            const name = c.officer || 'Unassigned'
            if (!load[name]) load[name] = { officer: name, badge: c.officerBadge, open: 0, review: 0, closed: 0 }
            if (c.status === 'Open') load[name].open++
            else if (c.status === 'Under Review') load[name].review++
            else if (c.status === 'Closed') load[name].closed++
        })
        return Object.values(load)
    }, [cases])

    // Three.js globe
    useEffect(() => {
        if (!globeRef.current) return
        let animId, renderer
        const init = () => {
            const THREE = window.THREE
            if (!THREE) return
            const w = 160, h = 160
            const scene = new THREE.Scene()
            const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100)
            renderer = new THREE.WebGLRenderer({ canvas: globeRef.current, alpha: true, antialias: true })
            renderer.setSize(w, h)
            renderer.setClearColor(0x000000, 0)

            const geo = new THREE.SphereGeometry(1, 18, 14)
            const mat = new THREE.MeshBasicMaterial({ color: 0xE8A020, wireframe: true, opacity: 0.35, transparent: true })
            const globe = new THREE.Mesh(geo, mat)
            scene.add(globe)

            // Inner glow sphere
            const innerGeo = new THREE.SphereGeometry(0.92, 12, 10)
            const innerMat = new THREE.MeshBasicMaterial({ color: 0xE8A020, opacity: 0.05, transparent: true })
            scene.add(new THREE.Mesh(innerGeo, innerMat))

            camera.position.z = 2.2
            const animate = () => {
                animId = requestAnimationFrame(animate)
                globe.rotation.y += 0.004
                globe.rotation.x = 0.2
                renderer.render(scene, camera)
            }
            animate()
        }
        if (window.THREE) init()
        else {
            const s = document.createElement('script')
            s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
            s.onload = init
            document.head.appendChild(s)
        }
        return () => { cancelAnimationFrame(animId); if (renderer) renderer.dispose() }
    }, [])

    return (
        <div style={{ animation: 'slideUp 0.3s ease' }}>

            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '28px', letterSpacing: '3px', color: '#E8EAF0' }}>COMMAND DASHBOARD</div>
                    <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#555A6A' }}>
                        {user.name} · <span style={{ fontFamily: 'IBM Plex Mono', color: '#E8A020' }}>{user.badge}</span>
                    </div>
                </div>
                <canvas ref={globeRef} width={160} height={160} style={{ opacity: 0.9, flexShrink: 0 }} />
            </div>

            {/* KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '24px' }}>
                <KpiCard label="ACTIVE CASES" value={active} icon={FileText} color="#2980B9" />
                <KpiCard label="UNDER REVIEW" value={review} icon={Eye} color="#E8A020" />
                <KpiCard label="CLOSED" value={closed} icon={CheckCircle} color="#27AE60" />
                <KpiCard label="HIGH PRIORITY" value={highPri} icon={AlertTriangle} color="#C0392B" />
                <KpiCard label="AVG HEALTH SCORE" value={`${avgHealth}%`} icon={Activity} color="#E8A020" />
                <KpiCard label="REPORTS PENDING" value={pendRpts} icon={Clock} color="#2980B9" />
            </div>

            {/* Charts row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <Card>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '2px', color: '#E8A020', marginBottom: '12px' }}>CRIME TYPE DISTRIBUTION</div>
                    {crimeData.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#555A6A', fontFamily: 'Inter Tight', padding: '40px 0' }}>No data</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie data={crimeData} innerRadius={55} outerRadius={90} dataKey="value" nameKey="name" paddingAngle={2}>
                                    {crimeData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                </Pie>
                                <Tooltip {...tooltipStyle} />
                                <Legend wrapperStyle={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#8A8F9E' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </Card>

                <Card>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '2px', color: '#E8A020', marginBottom: '12px' }}>CASES FILED BY MONTH</div>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={monthData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <XAxis dataKey="month" tick={{ fontFamily: 'IBM Plex Mono', fontSize: 10, fill: '#8A8F9E' }} />
                            <YAxis tick={{ fontFamily: 'IBM Plex Mono', fontSize: 10, fill: '#8A8F9E' }} />
                            <Tooltip {...tooltipStyle} />
                            <Bar dataKey="cases" fill="#E8A020" radius={[3, 3, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            {/* Workload + Trend */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <Card>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '2px', color: '#E8A020', marginBottom: '12px' }}>OFFICER WORKLOAD</div>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {['OFFICER', 'BADGE', 'OPEN', 'REVIEW', 'CLOSED'].map(h => (
                                    <th key={h} style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', padding: '6px 8px', textAlign: 'left', borderBottom: '1px solid #2A2D35' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {officerLoad.map((row, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid #1A1D24' }}>
                                    <td style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#E8EAF0', padding: '8px' }}>{row.officer}</td>
                                    <td style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020', padding: '8px' }}>{row.badge}</td>
                                    <td style={{ fontFamily: 'IBM Plex Mono', fontSize: '12px', color: '#2980B9', padding: '8px' }}>{row.open}</td>
                                    <td style={{ fontFamily: 'IBM Plex Mono', fontSize: '12px', color: '#E8A020', padding: '8px' }}>{row.review}</td>
                                    <td style={{ fontFamily: 'IBM Plex Mono', fontSize: '12px', color: '#27AE60', padding: '8px' }}>{row.closed}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>

                <Card>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '2px', color: '#E8A020', marginBottom: '12px' }}>AVG SUSPECT SCORE BY CASE</div>
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={suspectScoreTrend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <XAxis dataKey="id" tick={{ fontFamily: 'IBM Plex Mono', fontSize: 9, fill: '#8A8F9E' }} />
                            <YAxis domain={[0, 100]} tick={{ fontFamily: 'IBM Plex Mono', fontSize: 9, fill: '#8A8F9E' }} />
                            <Tooltip {...tooltipStyle} />
                            <Line type="monotone" dataKey="avg" stroke="#E8A020" strokeWidth={2} dot={{ fill: '#E8A020', r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </Card>
            </div>
        </div>
    )
}

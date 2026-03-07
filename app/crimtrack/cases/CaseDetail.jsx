'use client'
import { useState, useCallback } from 'react'
import { ArrowLeft, Lock } from 'lucide-react'
import { StatusPill, PriorityBadge, ScoreBar, Btn } from '../components/ui'
import { computeHealthScore, computeSufficiencyIndex, formatDate, logAudit } from '../utils'
import EvidenceTab from '../evidence/EvidenceTab'
import WitnessTab from '../witnesses/WitnessTab'
import SuspectTab from '../suspects/SuspectTab'
import AIAnalysisTab from './AIAnalysisTab'
import CorkBoard from '../board/CorkBoard'
import ReportModule from '../reports/ReportModule'

const TABS = ['OVERVIEW', 'EVIDENCE', 'WITNESSES', 'SUSPECTS', 'AI ANALYSIS', 'BOARD', 'REPORT']

export default function CaseDetail({ caseData: initialCase, user, apiKey, onBack, onUpdate, allCases }) {
    const [caseData, setCaseData] = useState(initialCase)
    const [activeTab, setTab] = useState('OVERVIEW')

    const handleUpdate = useCallback((updated) => {
        setCaseData(updated)
        onUpdate(updated)
    }, [onUpdate])

    const isReadOnly = caseData.locked && user.role !== 'senior'
    const health = computeHealthScore(caseData)
    const suff = computeSufficiencyIndex(caseData)

    return (
        <div>
            {/* Case header */}
            <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                    <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#8A8F9E', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'IBM Plex Mono', fontSize: '11px', padding: '4px 8px', borderRadius: '3px', transition: 'color 150ms' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#E8EAF0'} onMouseLeave={e => e.currentTarget.style.color = '#8A8F9E'}>
                        <ArrowLeft size={13} /> BACK
                    </button>
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A' }}>CASES /</span>
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020' }}>{caseData.id}</span>
                </div>

                <div style={{ background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                                <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '12px', color: '#E8A020' }}>{caseData.id}</span>
                                <StatusPill status={caseData.status} />
                                <PriorityBadge high={caseData.priority} />
                                {caseData.locked && <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', border: '1px solid #2A2D35', padding: '2px 8px', borderRadius: '3px' }}><Lock size={10} />SEALED</span>}
                            </div>
                            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '24px', letterSpacing: '2px', color: '#E8EAF0', marginBottom: '4px' }}>{caseData.title}</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#555A6A' }}>
                                {caseData.type} · {caseData.location} · Filed {formatDate(caseData.dateFiled)} · {caseData.officer}
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '20px', flexShrink: 0 }}>
                            <div style={{ width: '120px' }}><ScoreBar score={health} label="Health" /></div>
                            <div style={{ width: '120px' }}><ScoreBar score={suff} label="Sufficiency" /></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '2px', marginBottom: '20px', background: '#111318', padding: '4px', borderRadius: '4px', border: '1px solid #2A2D35', overflowX: 'auto' }}>
                {TABS.map(tab => (
                    <button key={tab} onClick={() => setTab(tab)} style={{
                        flex: '0 0 auto', padding: '7px 14px',
                        background: activeTab === tab ? '#E8A020' : 'transparent',
                        border: 'none', borderRadius: '3px',
                        fontFamily: 'Bebas Neue, cursive', fontSize: '12px', letterSpacing: '1.5px',
                        color: activeTab === tab ? '#000' : '#8A8F9E',
                        cursor: 'pointer', transition: 'all 150ms', whiteSpace: 'nowrap',
                    }}
                        onMouseEnter={e => { if (activeTab !== tab) e.currentTarget.style.color = '#E8EAF0' }}
                        onMouseLeave={e => { if (activeTab !== tab) e.currentTarget.style.color = '#8A8F9E' }}
                    >{tab}</button>
                ))}
            </div>

            {/* Tab content */}
            <div style={{ animation: 'fadeIn 0.2s ease' }}>
                {activeTab === 'OVERVIEW' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', padding: '16px' }}>
                            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '2px', color: '#E8A020', marginBottom: '12px' }}>CASE DETAILS</div>
                            {[['Description', caseData.description], ['Incident Date', formatDate(caseData.incidentDate)], ['Location', caseData.location], ['Officer', caseData.officer], ['Badge', caseData.officerBadge]].map(([k, v]) => (
                                <div key={k} style={{ marginBottom: '12px' }}>
                                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '3px', letterSpacing: '1px' }}>{k.toUpperCase()}</div>
                                    <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0', lineHeight: '1.5' }}>{v}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', padding: '16px' }}>
                            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '2px', color: '#E8A020', marginBottom: '12px' }}>SUMMARY</div>
                            {[['Evidence Items', caseData.evidence.length], ['Witnesses', caseData.witnesses.length], ['Suspects', caseData.suspects.length], ['Reports', caseData.reports?.length || 0]].map(([k, v]) => (
                                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #2A2D35' }}>
                                    <span style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E' }}>{k}</span>
                                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '14px', color: '#E8A020' }}>{v}</span>
                                </div>
                            ))}
                            {caseData.notes && (
                                <div style={{ marginTop: '14px' }}>
                                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '6px', letterSpacing: '1px' }}>OFFICER NOTES</div>
                                    <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E', lineHeight: '1.6', background: '#0A0C0F', padding: '10px 12px', borderRadius: '4px', border: '1px solid #2A2D35' }}>{caseData.notes}</div>
                                </div>
                            )}
                            {caseData.seniorReview && (
                                <div style={{ marginTop: '14px', padding: '10px 12px', background: caseData.seniorReview.status === 'approved' ? 'rgba(39,174,96,0.1)' : 'rgba(192,57,43,0.1)', border: `1px solid ${caseData.seniorReview.status === 'approved' ? '#27AE60' : '#C0392B'}40`, borderRadius: '4px' }}>
                                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: caseData.seniorReview.status === 'approved' ? '#27AE60' : '#C0392B', marginBottom: '4px' }}>{caseData.seniorReview.status === 'approved' ? '✓ APPROVED' : '✗ REJECTED'}</div>
                                    <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E' }}>{caseData.seniorReview.officer} · {caseData.seniorReview.comment}</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                {activeTab === 'EVIDENCE' && <EvidenceTab caseData={caseData} onUpdate={handleUpdate} user={user} apiKey={apiKey} isReadOnly={isReadOnly} />}
                {activeTab === 'WITNESSES' && <WitnessTab caseData={caseData} onUpdate={handleUpdate} user={user} apiKey={apiKey} isReadOnly={isReadOnly} />}
                {activeTab === 'SUSPECTS' && <SuspectTab caseData={caseData} onUpdate={handleUpdate} user={user} apiKey={apiKey} isReadOnly={isReadOnly} />}
                {activeTab === 'AI ANALYSIS' && <AIAnalysisTab caseData={caseData} onUpdate={handleUpdate} user={user} apiKey={apiKey} isReadOnly={isReadOnly} />}
                {activeTab === 'BOARD' && <CorkBoard caseData={caseData} onUpdate={handleUpdate} user={user} apiKey={apiKey} isReadOnly={isReadOnly} />}
                {activeTab === 'REPORT' && <ReportModule cases={[caseData]} user={user} apiKey={apiKey} onUpdateCase={handleUpdate} selectedCaseId={caseData.id} />}
            </div>
        </div>
    )
}

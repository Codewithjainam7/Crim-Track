'use client'
import { useState, useCallback } from 'react'
import { Zap, FileText, Activity, CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react'
import { Btn, AILoadingState, ErrorBanner, ScoreBar, SectionTitle, Card } from '../components/ui'
import { runFullCaseAnalysis } from '../apiClient'
import { logAudit, computeHealthScore, computeSufficiencyIndex } from '../utils'
import { STAGE_COLORS, getScoreLabel } from '../constants'

export default function AIAnalysisTab({ caseData, onUpdate, user, apiKey, isReadOnly }) {
    const [running, setRunning] = useState(false)
    const [error, setError] = useState('')

    const handleRun = useCallback(async () => {
        if (!apiKey) { setError('API key required for AI analysis.'); return }
        setRunning(true)
        try {
            const result = await runFullCaseAnalysis(apiKey, caseData)
            logAudit(user, 'AI_ANALYSIS_RUN', caseData.id, 'Full Case Analysis')
            onUpdate({ ...caseData, aiAnalysis: result })
        } catch (e) { setError(`AI Error: ${e.message}`) }
        setRunning(false)
    }, [apiKey, caseData, user, onUpdate])

    const ai = caseData.aiAnalysis

    return (
        <div>
            {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <SectionTitle>AI FORENSIC ANALYSIS</SectionTitle>
                {!isReadOnly && (
                    <Btn onClick={handleRun} variant="primary" size="md" disabled={running}>
                        <Zap size={14} /> RUN FULL ANALYSIS
                    </Btn>
                )}
            </div>

            {/* Quick stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '24px' }}>
                {[
                    { label: 'HEALTH SCORE', value: `${computeHealthScore(caseData)}%`, icon: Activity, color: '#E8A020' },
                    { label: 'SUFFICIENCY INDEX', value: `${computeSufficiencyIndex(caseData)}%`, icon: TrendingUp, color: '#2980B9' },
                    { label: 'SUSPECTS', value: caseData.suspects.length, icon: FileText, color: '#E87820' },
                    { label: 'EVIDENCE ITEMS', value: caseData.evidence.length, icon: CheckCircle, color: '#27AE60' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <Card key={label} style={{ borderLeft: `3px solid ${color}`, padding: '14px' }}>
                        <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '11px', letterSpacing: '2px', color: '#555A6A', marginBottom: '6px' }}>{label}</div>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '28px', color }}>{value}</div>
                    </Card>
                ))}
            </div>

            {running && <AILoadingState message="ARIA conducting full case analysis…" />}

            {!ai && !running && (
                <div style={{ textAlign: 'center', padding: '60px', color: '#555A6A', fontFamily: 'Inter Tight', background: '#1A1D24', borderRadius: '4px', border: '1px solid #2A2D35' }}>
                    <Zap size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                    <div style={{ fontSize: '16px', marginBottom: '8px' }}>No AI analysis yet</div>
                    <div style={{ fontSize: '13px' }}>Run Full Analysis to get ARIA's forensic assessment</div>
                </div>
            )}

            {ai && !running && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease' }}>

                    {/* Case summary narrative */}
                    <Card>
                        <SectionTitle>EXECUTIVE SUMMARY</SectionTitle>
                        <div style={{ fontFamily: 'Inter Tight', fontSize: '14px', color: '#E8EAF0', lineHeight: '1.7', borderLeft: '3px solid #E8A020', paddingLeft: '16px' }}>
                            {ai.caseSummaryNarrative}
                        </div>
                    </Card>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        {/* Suspect ranking */}
                        <Card>
                            <SectionTitle>SUSPECT RANKING</SectionTitle>
                            {(ai.suspectRanking || []).map((r, i) => {
                                const s = caseData.suspects.find(x => x.id === r.id)
                                if (!s) return null
                                return (
                                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid #2A2D35' }}>
                                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '20px', color: '#E8A020', width: '28px', flexShrink: 0 }}>#{r.rank}</div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '1px', color: '#E8EAF0' }}>{s.name}</div>
                                            <div style={{ fontFamily: 'Inter Tight', fontSize: '11px', color: '#555A6A' }}>{r.rationale}</div>
                                        </div>
                                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '16px', color: getScoreLabel(s.finalScore || 0).color }}>{Math.round(s.finalScore || 0)}</div>
                                    </div>
                                )
                            })}
                        </Card>

                        {/* Evidence sufficiency */}
                        <Card>
                            <SectionTitle>EVIDENCE SUFFICIENCY</SectionTitle>
                            <div style={{ marginBottom: '16px' }}>
                                <ScoreBar score={ai.evidenceSufficiencyIndex || 0} label="Sufficiency Index" />
                            </div>

                            {(ai.evidenceConflicts || []).length > 0 && (
                                <div style={{ marginBottom: '12px' }}>
                                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#C0392B', marginBottom: '6px' }}>⚠ EVIDENCE CONFLICTS</div>
                                    {ai.evidenceConflicts.map((c, i) => (
                                        <div key={i} style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#E87070', padding: '4px 0', borderBottom: '1px solid #2A2D3540' }}>• {c}</div>
                                    ))}
                                </div>
                            )}

                            {(ai.missingEvidenceGaps || []).length > 0 && (
                                <div>
                                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#E8A020', marginBottom: '6px' }}>EVIDENCE GAPS</div>
                                    {ai.missingEvidenceGaps.map((g, i) => (
                                        <div key={i} style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E', padding: '4px 0', borderBottom: '1px solid #2A2D3540' }}>• {g}</div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* Next steps */}
                    {(ai.recommendedNextSteps || []).length > 0 && (
                        <Card>
                            <SectionTitle>RECOMMENDED NEXT STEPS</SectionTitle>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {ai.recommendedNextSteps.map((step, i) => (
                                    <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '8px 12px', background: 'rgba(232,160,32,0.06)', borderRadius: '4px', border: '1px solid rgba(232,160,32,0.15)' }}>
                                        <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '12px', color: '#E8A020', flexShrink: 0 }}>{String(i + 1).padStart(2, '0')}</span>
                                        <span style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0' }}>{step}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            )}
        </div>
    )
}

'use client'
import { useState, useCallback, useMemo, useEffect } from 'react'
import { Plus, Trash2, Zap, ChevronLeft, ChevronRight, GitCompare } from 'lucide-react'
import { logAudit, uid, computeFinalScore, saveFileToIDB, getFileFromIDB, computeChecksum } from '../utils'
import { Btn, Modal, inputStyle, AILoadingState, ErrorBanner, SectionTitle, ScoreBar } from '../components/ui'
import { SUSPECT_STAGES, STAGE_COLORS, getScoreLabel } from '../constants'
import { analyzeSuspect } from '../apiClient'

const IDBImagePreview = ({ id, style, alt }) => {
    const [url, setUrl] = useState(null)
    useEffect(() => {
        let active = true
        getFileFromIDB(id).then(file => {
            if (active && file && file.type.startsWith('image/')) setUrl(URL.createObjectURL(file))
        })
        return () => { active = false; if (url) URL.revokeObjectURL(url) }
    }, [id])
    if (!url) return <div style={{ ...style, background: 'rgba(232,160,32,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8A8F9E', fontSize: '10px' }}>No Image</div>
    return <img src={url} alt={alt || "Suspect Preview"} style={{ objectFit: 'cover', ...style }} />
}

const KanbanCard = ({ s, onClick, onMove, stages, isReadOnly }) => {
    const { label, color } = getScoreLabel(s.finalScore || 0)
    return (
        <div onClick={() => onClick(s)} style={{
            background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', padding: '10px', marginBottom: '8px',
            cursor: 'pointer', transition: 'border-color 150ms',
        }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#3A3F4E'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#2A2D35'}
        >
            <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                {s.hasImage && (
                    <div style={{ width: '40px', height: '40px', borderRadius: '4px', overflow: 'hidden', flexShrink: 0, border: '1px solid #2A2D35' }}>
                        <IDBImagePreview id={s.id} style={{ width: '100%', height: '100%' }} />
                    </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '13px', letterSpacing: '1px', color: '#E8EAF0' }}>{s.name}</div>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color, fontWeight: 'bold' }}>{Math.round(s.finalScore || 0)}</div>
                    </div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '9px', color, padding: '2px 6px', background: `${color}20`, border: `1px solid ${color}40`, borderRadius: '3px', width: 'fit-content' }}>{label}</div>
                </div>
            </div>
            {!isReadOnly && (
                <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }} onClick={e => e.stopPropagation()}>
                    <button onClick={() => { const idx = stages.indexOf(s.stage); if (idx > 0) onMove(s.id, stages[idx - 1]) }} disabled={stages.indexOf(s.stage) === 0}
                        style={{ background: 'none', border: '1px solid #2A2D35', borderRadius: '3px', color: '#8A8F9E', cursor: 'pointer', padding: '2px 5px', fontSize: '10px', transition: 'all 150ms' }}>◀</button>
                    <button onClick={() => { const idx = stages.indexOf(s.stage); if (idx < stages.length - 1) onMove(s.id, stages[idx + 1]) }} disabled={stages.indexOf(s.stage) === stages.length - 1}
                        style={{ background: 'none', border: '1px solid #2A2D35', borderRadius: '3px', color: '#8A8F9E', cursor: 'pointer', padding: '2px 5px', fontSize: '10px', transition: 'all 150ms' }}>▶</button>
                </div>
            )}
        </div>
    )
}

export default function SuspectTab({ caseData, onUpdate, user, apiKey, isReadOnly }) {
    const [showAdd, setShowAdd] = useState(false)
    const [selected, setSelected] = useState(null)
    const [comparing, setComparing] = useState(null)
    const [aiLoading, setAiLoading] = useState(null)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [file, setFile] = useState(null)
    const [form, setForm] = useState({
        name: '', age: '', gender: 'Male', priorRecord: false, priorOffenses: '',
        physicalDescription: '', alibi: '', notes: '', knownAssociates: '',
        physicalScore: 50, logicalScore: 50, stage: 'Person of Interest',
    })

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const handleAdd = useCallback(async () => {
        if (!form.name.trim()) { setError('Suspect name required.'); return }
        setSaving(true)
        try {
            const id = uid('S')
            if (file) {
                await saveFileToIDB(id, file)
            }
            const final = computeFinalScore(form.physicalScore, form.logicalScore)
            const entry = { ...form, id, age: form.age ? +form.age : null, finalScore: final, alibiVerificationScore: 50, behavioralProfile: '', reoffenseRisk: 'Unknown', hasImage: !!file }
            logAudit(user, 'SUSPECT_ADDED', caseData.id, `Suspect: ${form.name}`)
            onUpdate({ ...caseData, suspects: [...caseData.suspects, entry] })
            setShowAdd(false); setForm({ name: '', age: '', gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '', alibi: '', notes: '', knownAssociates: '', physicalScore: 50, logicalScore: 50, stage: 'Person of Interest' }); setFile(null)
        } finally { setSaving(false) }
    }, [form, file, caseData, user, onUpdate])

    const handleDelete = (id) => {
        if (!confirm('Remove suspect?')) return
        logAudit(user, 'SUSPECT_DELETED', caseData.id, `Deleted suspect ${id}`)
        onUpdate({ ...caseData, suspects: caseData.suspects.filter(s => s.id !== id) })
        setSelected(null)
    }

    const handleStageMove = (id, newStage) => {
        const suspect = caseData.suspects.find(s => s.id === id)
        if (!suspect) return
        logAudit(user, 'SUSPECT_STAGE_CHANGED', caseData.id, `${suspect.name}: ${suspect.stage} → ${newStage}`)
        onUpdate({ ...caseData, suspects: caseData.suspects.map(s => s.id === id ? { ...s, stage: newStage } : s) })
    }

    const handleAI = async (suspect) => {
        if (!apiKey) { setError('API key required.'); return }
        setAiLoading(suspect.id)
        try {
            const result = await analyzeSuspect(apiKey, suspect, caseData)
            const final = computeFinalScore(result.physicalScore, result.logicalScore)
            const updated = { ...caseData, suspects: caseData.suspects.map(s => s.id === suspect.id ? { ...s, ...result, finalScore: final, aiAnalyzed: true } : s) }
            logAudit(user, 'AI_ANALYSIS_RUN', caseData.id, `Suspect AI: ${suspect.name}`)
            onUpdate(updated)
            if (selected?.id === suspect.id) setSelected(prev => ({ ...prev, ...result, finalScore: final }))
        } catch (e) { setError(`AI Error: ${e.message}`) }
        setAiLoading(null)
    }

    const scoreColor = (s) => getScoreLabel(s).color

    return (
        <div>
            {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <SectionTitle>SUSPECTS ({caseData.suspects.length})</SectionTitle>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {caseData.suspects.length >= 2 && (
                        <Btn onClick={() => setComparing(caseData.suspects.slice(0, 2))} variant="secondary" size="sm"><GitCompare size={13} /> COMPARE</Btn>
                    )}
                    {!isReadOnly && <Btn onClick={() => setShowAdd(true)} variant="primary" size="sm"><Plus size={13} /> ADD SUSPECT</Btn>}
                </div>
            </div>

            {/* Kanban */}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${SUSPECT_STAGES.length},1fr)`, gap: '10px', overflowX: 'auto', minWidth: '800px' }}>
                {SUSPECT_STAGES.map(stage => {
                    const stageSuspects = caseData.suspects.filter(s => s.stage === stage)
                    const color = STAGE_COLORS[stage]
                    return (
                        <div key={stage} style={{ background: '#0A0C0F', borderRadius: '4px', border: `1px solid ${color}30`, padding: '10px', minHeight: '200px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', paddingBottom: '8px', borderBottom: `1px solid ${color}30` }}>
                                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '11px', letterSpacing: '1.5px', color }}>{stage}</div>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A', background: '#1A1D24', borderRadius: '10px', padding: '1px 8px', border: `1px solid ${color}30` }}>{stageSuspects.length}</div>
                            </div>
                            {stageSuspects.map(s => (
                                <KanbanCard key={s.id} s={s} onClick={setSelected} onMove={handleStageMove} stages={SUSPECT_STAGES} isReadOnly={isReadOnly} />
                            ))}
                        </div>
                    )
                })}
            </div>

            {/* Detail Modal */}
            {selected && (
                <Modal title={`SUSPECT — ${selected.name}`} onClose={() => setSelected(null)} width="700px">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        {selected.hasImage && (
                            <div style={{ gridColumn: '1/-1', height: '240px', background: '#0A0C0F', borderRadius: '4px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #2A2D35', marginBottom: '8px' }}>
                                <IDBImagePreview id={selected.id} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            </div>
                        )}
                        <div><div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>AGE / GENDER</div><div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0' }}>{selected.age || '?'} / {selected.gender}</div></div>
                        <div><div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>STAGE</div><div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', color: STAGE_COLORS[selected.stage] }}>{selected.stage}</div></div>
                        {selected.physicalDescription && (
                            <div style={{ gridColumn: '1/-1' }}><div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>PHYSICAL DESCRIPTION</div><div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0' }}>{selected.physicalDescription}</div></div>
                        )}
                        <div style={{ gridColumn: '1/-1' }}>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '8px' }}>PRIOR RECORD</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: selected.priorRecord ? '#C0392B' : '#27AE60' }}>{selected.priorRecord ? `⚠ ${selected.priorOffenses}` : '✓ No prior record'}</div>
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>ALIBI</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0' }}>{selected.alibi || 'None provided'}</div>
                        </div>

                        {/* Score bars */}
                        <div><ScoreBar score={Math.round(selected.physicalScore || 0)} label="Physical Score" /></div>
                        <div><ScoreBar score={Math.round(selected.logicalScore || 0)} label="Logical Score" /></div>
                        <div><ScoreBar score={Math.round(selected.alibiVerificationScore || 0)} label="Alibi Verification" /></div>
                        <div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E', marginBottom: '4px' }}>FINAL SCORE</div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '28px', color: scoreColor(selected.finalScore || 0) }}>{Math.round(selected.finalScore || 0)}</div>
                            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '11px', letterSpacing: '1px', color: scoreColor(selected.finalScore || 0) }}>{getScoreLabel(selected.finalScore || 0).label}</div>
                        </div>

                        {selected.behavioralProfile && (
                            <div style={{ gridColumn: '1/-1' }}>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#E8A020', marginBottom: '6px' }}>ARIA BEHAVIORAL PROFILE</div>
                                <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E', background: 'rgba(232,160,32,0.06)', padding: '10px 12px', borderLeft: '2px solid #E8A020', borderRadius: '2px' }}>{selected.behavioralProfile}</div>
                            </div>
                        )}
                        {selected.reoffenseRisk && selected.reoffenseRisk !== 'Unknown' && (
                            <div>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>REOFFENSE RISK</div>
                                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '1px', color: { High: '#C0392B', Medium: '#E8A020', Low: '#27AE60' }[selected.reoffenseRisk] || '#8A8F9E' }}>{selected.reoffenseRisk}</div>
                            </div>
                        )}
                        {(selected.interviewQuestions || []).length > 0 && (
                            <div style={{ gridColumn: '1/-1' }}>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#E8A020', marginBottom: '8px' }}>SUGGESTED INTERVIEW QUESTIONS</div>
                                {selected.interviewQuestions.map((q, i) => (
                                    <div key={i} style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E', padding: '4px 0', borderBottom: '1px solid #1A1D24' }}>
                                        {i + 1}. {q}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #2A2D35' }}>
                        {apiKey && !isReadOnly && (
                            <Btn onClick={() => handleAI(selected)} variant="ghost" size="sm" loading={aiLoading === selected.id}><Zap size={13} /> AI PROFILE</Btn>
                        )}
                        {!isReadOnly && (
                            <Btn onClick={() => handleDelete(selected.id)} variant="danger" size="sm" style={{ marginLeft: 'auto' }}><Trash2 size={13} /> DELETE</Btn>
                        )}
                    </div>
                    {aiLoading === selected.id && <AILoadingState message="ARIA profiling suspect…" />}
                </Modal>
            )}

            {/* Compare Modal */}
            {comparing && (
                <Modal title="SUSPECT COMPARISON" onClose={() => setComparing(null)} width="760px">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        {comparing.slice(0, 2).map(s => (
                            <div key={s.id}>
                                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '18px', letterSpacing: '1.5px', color: '#E8EAF0', marginBottom: '12px', textAlign: 'center' }}>{s.name}</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <ScoreBar score={Math.round(s.physicalScore || 0)} label="Physical Score" />
                                    <ScoreBar score={Math.round(s.logicalScore || 0)} label="Logical Score" />
                                    <ScoreBar score={Math.round(s.alibiVerificationScore || 0)} label="Alibi Verification" />
                                    <div style={{ marginTop: '4px', textAlign: 'center' }}>
                                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '36px', color: getScoreLabel(s.finalScore || 0).color }}>{Math.round(s.finalScore || 0)}</div>
                                        <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '12px', letterSpacing: '1px', color: getScoreLabel(s.finalScore || 0).color }}>{getScoreLabel(s.finalScore || 0).label}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Modal>
            )}

            {/* Add Modal */}
            {showAdd && !isReadOnly && (
                <Modal title="ADD SUSPECT" onClose={() => setShowAdd(false)} width="640px">
                    {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        {[['Name *', 'name', ''], ['Age', 'age', 'number'], ['Aliases / Associates', 'knownAssociates', '']].map(([lbl, k, type]) => (
                            <div key={k} style={{ gridColumn: k === 'name' || k === 'knownAssociates' ? '1/-1' : 'auto' }}>
                                <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>{lbl}</label>
                                <input type={type || 'text'} value={form[k]} onChange={e => set(k, e.target.value)} style={{ ...inputStyle }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                            </div>
                        ))}
                        <div>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>GENDER</label>
                            <select value={form.gender} onChange={e => set('gender', e.target.value)} style={{ ...inputStyle }}>
                                {['Male', 'Female', 'Non-binary', 'Unknown'].map(g => <option key={g}>{g}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>STAGE</label>
                            <select value={form.stage} onChange={e => set('stage', e.target.value)} style={{ ...inputStyle }}>
                                {SUSPECT_STAGES.map(s => <option key={s}>{s}</option>)}
                            </select>
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>PHYSICAL DESCRIPTION</label>
                            <textarea value={form.physicalDescription} onChange={e => set('physicalDescription', e.target.value)} rows={2} style={{ ...inputStyle, resize: 'vertical' }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>ALIBI</label>
                            <textarea value={form.alibi} onChange={e => set('alibi', e.target.value)} rows={2} style={{ ...inputStyle, resize: 'vertical' }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>PHYSICAL SCORE (0-100)</label>
                            <input type="number" min={0} max={100} value={form.physicalScore} onChange={e => set('physicalScore', +e.target.value)} style={{ ...inputStyle }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>LOGICAL SCORE (0-100)</label>
                            <input type="number" min={0} max={100} value={form.logicalScore} onChange={e => set('logicalScore', +e.target.value)} style={{ ...inputStyle }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', gridColumn: '1/-1' }}>
                            <input type="checkbox" checked={form.priorRecord} onChange={e => set('priorRecord', e.target.checked)} id="priorRec" />
                            <label htmlFor="priorRec" style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E', cursor: 'pointer' }}>Has prior record</label>
                        </div>
                        {form.priorRecord && (
                            <div style={{ gridColumn: '1/-1' }}>
                                <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>PRIOR OFFENSES</label>
                                <input value={form.priorOffenses} onChange={e => set('priorOffenses', e.target.value)} style={{ ...inputStyle }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                            </div>
                        )}
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>OFFICER NOTES</label>
                            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} style={{ ...inputStyle, resize: 'vertical' }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>SUSPECT PHOTO (optional)</label>
                            <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} style={{ color: '#E8EAF0', fontFamily: 'Inter Tight', fontSize: '13px' }} />
                            {file && <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#27AE60', marginTop: '4px' }}>✓ {file.name} ({(file.size / 1024).toFixed(1)} KB)</div>}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #2A2D35' }}>
                        <Btn onClick={() => setShowAdd(false)} variant="secondary">CANCEL</Btn>
                        <Btn onClick={handleAdd} variant="primary" loading={saving}><Plus size={13} /> ADD SUSPECT</Btn>
                    </div>
                </Modal>
            )}
        </div>
    )
}

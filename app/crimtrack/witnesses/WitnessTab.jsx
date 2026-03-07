'use client'
import { useState, useCallback, useEffect } from 'react'
import { Plus, Trash2, Zap, User } from 'lucide-react'
import { logAudit, uid, formatDate, saveFileToIDB, getFileFromIDB } from '../utils'
import { Btn, Modal, inputStyle, AILoadingState, ErrorBanner, SectionTitle, ScoreBar } from '../components/ui'
import { analyzeWitnessConsistency } from '../apiClient'

const IDBImagePreview = ({ id, style, alt }) => {
    const [url, setUrl] = useState(null)
    useEffect(() => {
        let active = true
        getFileFromIDB(id).then(file => {
            if (active && file && file.type.startsWith('image/')) setUrl(URL.createObjectURL(file))
        })
        return () => { active = false; if (url) URL.revokeObjectURL(url) }
    }, [id])
    if (!url) return <div style={{ ...style, background: 'rgba(41,128,185,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8A8F9E', fontSize: '10px' }}>No Image</div>
    return <img src={url} alt={alt || "Witness Preview"} style={{ objectFit: 'cover', ...style }} />
}

export default function WitnessTab({ caseData, onUpdate, user, apiKey, isReadOnly }) {
    const [showAdd, setShowAdd] = useState(false)
    const [selected, setSelected] = useState(null)
    const [aiLoading, setAiLoading] = useState(null)
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const [file, setFile] = useState(null)
    const [form, setForm] = useState({ name: '', anonymous: false, statement: '', date: new Date().toISOString().slice(0, 10), credibilityScore: 70, notes: '' })

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const handleAdd = useCallback(async () => {
        if (!form.statement.trim()) { setError('Statement is required.'); return }
        setSaving(true)
        try {
            const id = uid('W')
            if (file) {
                await saveFileToIDB(id, file)
            }
            const entry = { ...form, id, aiConsistencyScore: null, consistencyFlag: '', hasImage: !!file }
            logAudit(user, 'WITNESS_ADDED', caseData.id, `Witness: ${form.anonymous ? 'Anonymous' : form.name}`)
            onUpdate({ ...caseData, witnesses: [...caseData.witnesses, entry] })
            setShowAdd(false)
            setForm({ name: '', anonymous: false, statement: '', date: new Date().toISOString().slice(0, 10), credibilityScore: 70, notes: '' })
            setFile(null)
        } finally { setSaving(false) }
    }, [form, file, caseData, user, onUpdate])

    const handleDelete = (id) => {
        if (!confirm('Remove this witness?')) return
        logAudit(user, 'WITNESS_DELETED', caseData.id, `Deleted witness ${id}`)
        onUpdate({ ...caseData, witnesses: caseData.witnesses.filter(w => w.id !== id) })
        setSelected(null)
    }

    const analyzeConsistency = async (w) => {
        if (!apiKey) { setError('API key required.'); return }
        setAiLoading(w.id)
        try {
            const result = await analyzeWitnessConsistency(apiKey, w.statement, caseData.witnesses.filter(x => x.id !== w.id), caseData.description)
            const updated = {
                ...caseData,
                witnesses: caseData.witnesses.map(x => x.id === w.id ? { ...x, aiConsistencyScore: result.score, consistencyFlag: result.flag, aiRationale: result.rationale } : x),
            }
            logAudit(user, 'AI_ANALYSIS_RUN', caseData.id, `Witness consistency: ${w.name}`)
            onUpdate(updated)
        } catch (e) { setError(`AI Error: ${e.message}`) }
        setAiLoading(null)
    }

    const flagColor = { 'High Consistency': '#27AE60', 'Minor Discrepancies': '#E8A020', 'Significant Contradictions': '#C0392B' }

    return (
        <div>
            {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <SectionTitle>WITNESS STATEMENTS ({caseData.witnesses.length})</SectionTitle>
                {!isReadOnly && <Btn onClick={() => setShowAdd(true)} variant="primary" size="sm"><Plus size={13} /> ADD WITNESS</Btn>}
            </div>

            {caseData.witnesses.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#555A6A', fontFamily: 'Inter Tight' }}>
                    <User size={36} style={{ marginBottom: '10px', opacity: 0.3 }} />
                    <div>No witnesses logged yet.</div>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {caseData.witnesses.map(w => (
                    <div key={w.id} style={{
                        background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', padding: '16px',
                        cursor: 'pointer', transition: 'border-color 150ms',
                    }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = '#3A3F4E'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = '#2A2D35'}
                        onClick={() => setSelected(w)}
                    >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                            <div style={{ position: 'relative', width: '40px', height: '40px', background: 'rgba(41,128,185,0.15)', borderRadius: '4px', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <User size={18} color="#2980B9" style={{ zIndex: 1 }} />
                                {w.hasImage && (
                                    <IDBImagePreview id={w.id} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.35, zIndex: 0 }} />
                                )}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                    <span style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '15px', letterSpacing: '1px', color: '#E8EAF0' }}>
                                        {w.anonymous ? '🔒 ANONYMOUS' : w.name}
                                    </span>
                                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A' }}>{w.date}</span>
                                    {w.consistencyFlag && (
                                        <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: flagColor[w.consistencyFlag] || '#E8A020', border: `1px solid ${flagColor[w.consistencyFlag] || '#E8A020'}40`, padding: '1px 8px', borderRadius: '3px' }}>
                                            {w.consistencyFlag}
                                        </span>
                                    )}
                                    {aiLoading === w.id && <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#E8A020', animation: 'pulse 1s infinite' }}>● ANALYZING…</span>}
                                </div>
                                <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E', lineHeight: '1.6', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
                                    "{w.statement}"
                                </div>
                                {w.aiConsistencyScore != null && (
                                    <div style={{ marginTop: '10px', display: 'flex', gap: '20px' }}>
                                        <div style={{ width: '120px' }}><ScoreBar score={w.credibilityScore} label="Credibility" /></div>
                                        <div style={{ width: '120px' }}><ScoreBar score={w.aiConsistencyScore} label="AI Consistency" /></div>
                                    </div>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                                {!isReadOnly && apiKey && (
                                    <button onClick={e => { e.stopPropagation(); analyzeConsistency(w) }} disabled={!!aiLoading} style={{ background: 'rgba(232,160,32,0.1)', border: '1px solid rgba(232,160,32,0.3)', borderRadius: '3px', color: '#E8A020', cursor: 'pointer', padding: '4px 8px', fontFamily: 'IBM Plex Mono', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Zap size={11} /> AI
                                    </button>
                                )}
                                {!isReadOnly && (
                                    <button onClick={e => { e.stopPropagation(); handleDelete(w.id) }} style={{ background: 'none', border: '1px solid rgba(192,57,43,0.3)', borderRadius: '3px', color: '#C0392B', cursor: 'pointer', padding: '4px 6px', display: 'flex', alignItems: 'center' }}>
                                        <Trash2 size={13} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Detail Modal */}
            {selected && (
                <Modal title={`WITNESS — ${selected.anonymous ? 'ANONYMOUS' : selected.name}`} onClose={() => setSelected(null)} width="600px">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        {selected.hasImage && (
                            <div style={{ gridColumn: '1/-1', height: '180px', background: '#0A0C0F', borderRadius: '4px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #2A2D35', marginBottom: '8px' }}>
                                <IDBImagePreview id={selected.id} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            </div>
                        )}
                        <div><div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>ID</div><div style={{ fontFamily: 'IBM Plex Mono', color: '#E8A020', fontSize: '13px' }}>{selected.id}</div></div>
                        <div><div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>DATE</div><div style={{ fontFamily: 'IBM Plex Mono', color: '#E8EAF0', fontSize: '13px' }}>{selected.date}</div></div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '8px' }}>FULL STATEMENT</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0', lineHeight: '1.7', background: '#0A0C0F', padding: '14px', borderRadius: '4px', border: '1px solid #2A2D35' }}>
                                "{selected.statement}"
                            </div>
                        </div>
                        {selected.notes && (
                            <div style={{ gridColumn: '1/-1' }}>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>OFFICER NOTES</div>
                                <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E' }}>{selected.notes}</div>
                            </div>
                        )}
                        <div style={{ width: '140px' }}><ScoreBar score={selected.credibilityScore} label="Officer Credibility" /></div>
                        {selected.aiConsistencyScore != null && <div style={{ width: '140px' }}><ScoreBar score={selected.aiConsistencyScore} label="AI Consistency" /></div>}
                        {selected.aiRationale && (
                            <div style={{ gridColumn: '1/-1', padding: '12px 16px', background: 'rgba(232,160,32,0.06)', border: '1px solid rgba(232,160,32,0.2)', borderRadius: '4px' }}>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#E8A020', marginBottom: '6px' }}>ARIA ASSESSMENT</div>
                                <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E' }}>{selected.aiRationale}</div>
                            </div>
                        )}
                    </div>
                </Modal>
            )}

            {/* Add Modal */}
            {showAdd && !isReadOnly && (
                <Modal title="ADD WITNESS" onClose={() => setShowAdd(false)} width="560px">
                    {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E' }}>
                            <input type="checkbox" checked={form.anonymous} onChange={e => set('anonymous', e.target.checked)} />
                            Record as Anonymous
                        </label>
                        {!form.anonymous && (
                            <div>
                                <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>WITNESS NAME *</label>
                                <input value={form.name} onChange={e => set('name', e.target.value)} style={{ ...inputStyle }} placeholder="Full name" onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                            </div>
                        )}
                        <div>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>STATEMENT *</label>
                            <textarea value={form.statement} onChange={e => set('statement', e.target.value)} rows={5} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Enter witness statement…" onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                            <div>
                                <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>DATE</label>
                                <input type="date" value={form.date} onChange={e => set('date', e.target.value)} style={{ ...inputStyle }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                            </div>
                            <div>
                                <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>OFFICER CREDIBILITY (0-100)</label>
                                <input type="number" min={0} max={100} value={form.credibilityScore} onChange={e => set('credibilityScore', +e.target.value)} style={{ ...inputStyle }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                            </div>
                        </div>
                        <div>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>OFFICER NOTES</label>
                            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Reliability notes, context…" onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>WITNESS PHOTO (optional)</label>
                            <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} style={{ color: '#E8EAF0', fontFamily: 'Inter Tight', fontSize: '13px' }} />
                            {file && <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#27AE60', marginTop: '4px' }}>✓ {file.name} ({(file.size / 1024).toFixed(1)} KB)</div>}
                        </div>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '14px', borderTop: '1px solid #2A2D35' }}>
                            <Btn onClick={() => setShowAdd(false)} variant="secondary">CANCEL</Btn>
                            <Btn onClick={handleAdd} variant="primary" loading={saving}><Plus size={13} /> ADD WITNESS</Btn>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    )
}

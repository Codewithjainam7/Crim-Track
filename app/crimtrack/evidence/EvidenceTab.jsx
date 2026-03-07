'use client'
import { useState, useCallback, useEffect } from 'react'
import { Camera, Video, Mic, File, FileText, Tag, Upload, Download, Trash2, Eye, Zap } from 'lucide-react'
import { saveFileToIDB, getFileFromIDB, computeChecksum, logAudit, uid, formatDateTime } from '../utils'
import { Btn, Modal, inputStyle, ErrorBanner, AILoadingState, Tag as TagComp, SectionTitle } from '../components/ui'
import { EVIDENCE_TYPES } from '../constants'
import { analyzeEvidence } from '../apiClient'

const ICON_MAP = { Image: Camera, Video, Audio: Mic, Document: File, 'Text Note': FileText, 'Physical Item': Tag }

const IDBImagePreview = ({ id, style }) => {
    const [url, setUrl] = useState(null)
    useEffect(() => {
        let active = true
        getFileFromIDB(id).then(file => {
            if (active && file && file.type.startsWith('image/')) {
                setUrl(URL.createObjectURL(file))
            }
        })
        return () => { active = false; if (url) URL.revokeObjectURL(url) }
    }, [id])
    if (!url) return null
    return <img src={url} alt="Evidence Preview" style={{ objectFit: 'cover', ...style }} />
}

const ChainTimeline = ({ entries }) => (
    <div style={{ position: 'relative', paddingLeft: '24px' }}>
        <div style={{ position: 'absolute', left: '8px', top: 0, bottom: 0, width: '2px', background: 'rgba(232,160,32,0.3)' }} />
        {entries.map((entry, i) => (
            <div key={i} style={{ position: 'relative', marginBottom: '10px' }}>
                <div style={{ position: 'absolute', left: '-20px', top: '4px', width: '8px', height: '8px', borderRadius: '50%', background: '#E8A020' }} />
                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E' }}>{entry}</div>
            </div>
        ))}
    </div>
)

export default function EvidenceTab({ caseData, onUpdate, user, apiKey, isReadOnly }) {
    const [showAdd, setShowAdd] = useState(false)
    const [selected, setSelected] = useState(null)
    const [aiLoading, setAiLoading] = useState(null)
    const [error, setError] = useState('')
    const [form, setForm] = useState({ type: 'Image', name: '', description: '', dateCollected: new Date().toISOString().slice(0, 10), locationCollected: '', collectedBy: user.name, tags: '' })
    const [file, setFile] = useState(null)
    const [saving, setSaving] = useState(false)

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const handleAdd = useCallback(async () => {
        if (!form.name.trim() || !form.description.trim()) { setError('Name and description are required.'); return }
        setSaving(true)
        try {
            const id = uid('E')
            let checksum = ''
            if (file) {
                checksum = await computeChecksum(file)
                await saveFileToIDB(id, file)
            }
            const entry = {
                ...form,
                id,
                tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
                custody: [`Uploaded by ${user.name} at ${new Date().toISOString()}`],
                checksum,
            }
            const updated = { ...caseData, evidence: [...caseData.evidence, entry] }
            logAudit(user, 'EVIDENCE_ADDED', caseData.id, `Evidence: ${form.name}`)
            onUpdate(updated)
            setShowAdd(false)
            setForm({ type: 'Image', name: '', description: '', dateCollected: new Date().toISOString().slice(0, 10), locationCollected: '', collectedBy: user.name, tags: '' })
            setFile(null)
        } catch (e) { setError(e.message) }
        setSaving(false)
    }, [form, file, caseData, user, onUpdate])

    const handleDelete = (id) => {
        if (!confirm('Delete this evidence item?')) return
        const updated = { ...caseData, evidence: caseData.evidence.filter(e => e.id !== id) }
        logAudit(user, 'EVIDENCE_DELETED', caseData.id, `Deleted evidence ${id}`)
        onUpdate(updated)
        setSelected(null)
    }

    const handleAnalyze = async (ev) => {
        if (!apiKey) { setError('API key required for AI analysis.'); return }
        setAiLoading(ev.id)
        try {
            const analysis = await analyzeEvidence(apiKey, ev, caseData)
            const updated = {
                ...caseData,
                evidence: caseData.evidence.map(e => e.id === ev.id ? { ...e, aiAnalysis: analysis } : e),
            }
            logAudit(user, 'AI_ANALYSIS_RUN', caseData.id, `Evidence AI: ${ev.name}`)
            onUpdate(updated)
        } catch (e) { setError(`AI Error: ${e.message}`) }
        setAiLoading(null)
    }

    const handleDownload = async (ev) => {
        const blob = await getFileFromIDB(ev.id)
        if (!blob) { setError('File not found in local storage.'); return }
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url; a.download = ev.name; a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div>
            {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <SectionTitle>EVIDENCE LOG ({caseData.evidence.length})</SectionTitle>
                {!isReadOnly && <Btn onClick={() => setShowAdd(true)} variant="primary" size="sm"><Upload size={13} /> ADD EVIDENCE</Btn>}
            </div>

            {caseData.evidence.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#555A6A', fontFamily: 'Inter Tight' }}>
                    <Upload size={36} style={{ marginBottom: '10px', opacity: 0.3 }} />
                    <div>No evidence logged yet.</div>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {caseData.evidence.map(ev => {
                    const IconComp = ICON_MAP[ev.type] || File
                    return (
                        <div key={ev.id} style={{
                            background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px',
                            padding: '14px 16px', cursor: 'pointer', transition: 'border-color 150ms',
                        }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = '#3A3F4E'}
                            onMouseLeave={e => e.currentTarget.style.borderColor = '#2A2D35'}
                            onClick={() => setSelected(ev)}
                        >
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                                <div style={{ position: 'relative', width: '40px', height: '40px', background: 'rgba(232,160,32,0.1)', borderRadius: '4px', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <IconComp size={18} color="#E8A020" style={{ zIndex: 1 }} />
                                    {['Image', 'Video'].includes(ev.type) && (
                                        <IDBImagePreview id={ev.id} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.35, zIndex: 0 }} />
                                    )}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                                        <span style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '1px', color: '#E8EAF0' }}>{ev.name}</span>
                                        <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', background: '#0A0C0F', padding: '1px 8px', borderRadius: '3px', border: '1px solid #2A2D35' }}>{ev.type}</span>
                                        {aiLoading === ev.id && <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#E8A020', animation: 'pulse 1s infinite' }}>● ANALYZING…</span>}
                                    </div>
                                    <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E', marginBottom: '6px' }}>{ev.description}</div>
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                        {(ev.tags || []).map(t => <TagComp key={t} text={t} />)}
                                    </div>
                                    {ev.aiAnalysis && (
                                        <div style={{ marginTop: '8px', padding: '8px 12px', background: 'rgba(232,160,32,0.06)', borderLeft: '2px solid #E8A020', borderRadius: '2px', fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E' }}>
                                            <span style={{ color: '#E8A020', fontFamily: 'IBM Plex Mono', fontSize: '10px' }}>ARIA: </span>{ev.aiAnalysis}
                                        </div>
                                    )}
                                </div>
                                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                                    {!isReadOnly && apiKey && (
                                        <button onClick={e => { e.stopPropagation(); handleAnalyze(ev) }} disabled={!!aiLoading} style={{ background: 'rgba(232,160,32,0.1)', border: '1px solid rgba(232,160,32,0.3)', borderRadius: '3px', color: '#E8A020', cursor: 'pointer', padding: '4px 8px', fontFamily: 'IBM Plex Mono', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Zap size={11} /> AI
                                        </button>
                                    )}
                                    <button onClick={e => { e.stopPropagation(); handleDownload(ev) }} style={{ background: 'none', border: '1px solid #2A2D35', borderRadius: '3px', color: '#8A8F9E', cursor: 'pointer', padding: '4px 6px', display: 'flex', alignItems: 'center' }}>
                                        <Download size={13} />
                                    </button>
                                    {!isReadOnly && (
                                        <button onClick={e => { e.stopPropagation(); handleDelete(ev.id) }} style={{ background: 'none', border: '1px solid rgba(192,57,43,0.3)', borderRadius: '3px', color: '#C0392B', cursor: 'pointer', padding: '4px 6px', display: 'flex', alignItems: 'center' }}>
                                            <Trash2 size={13} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Evidence detail modal */}
            {selected && (
                <Modal title={`EVIDENCE — ${selected.name}`} onClose={() => setSelected(null)} width="650px">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                        {['Image', 'Video'].includes(selected.type) && (
                            <div style={{ gridColumn: '1/-1', height: '180px', background: '#0A0C0F', borderRadius: '4px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #2A2D35' }}>
                                <IDBImagePreview id={selected.id} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            </div>
                        )}
                        <div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>ID</div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '13px', color: '#E8A020' }}>{selected.id}</div>
                        </div>
                        <div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>TYPE</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0' }}>{selected.type}</div>
                        </div>
                        <div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>DATE COLLECTED</div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '12px', color: '#E8EAF0' }}>{selected.dateCollected}</div>
                        </div>
                        <div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>LOCATION</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#E8EAF0' }}>{selected.locationCollected}</div>
                        </div>
                        <div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>COLLECTED BY</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#E8EAF0' }}>{selected.collectedBy}</div>
                        </div>
                        <div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>SHA-256</div>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', wordBreak: 'break-all' }}>{selected.checksum || '—'}</div>
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '4px' }}>DESCRIPTION</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#E8EAF0', lineHeight: '1.6' }}>{selected.description}</div>
                        </div>
                    </div>

                    <SectionTitle style={{ fontSize: '13px', marginBottom: '10px' }}>CHAIN OF CUSTODY</SectionTitle>
                    <ChainTimeline entries={selected.custody || []} />

                    {selected.aiAnalysis && (
                        <div style={{ marginTop: '16px', padding: '12px 16px', background: 'rgba(232,160,32,0.06)', border: '1px solid rgba(232,160,32,0.2)', borderRadius: '4px' }}>
                            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#E8A020', marginBottom: '6px' }}>ARIA FORENSIC ASSESSMENT</div>
                            <div style={{ fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E', lineHeight: '1.6' }}>{selected.aiAnalysis}</div>
                        </div>
                    )}
                </Modal>
            )}

            {/* Add Evidence Modal */}
            {showAdd && !isReadOnly && (
                <Modal title="ADD EVIDENCE" onClose={() => setShowAdd(false)} width="600px">
                    {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>TYPE</label>
                            <select value={form.type} onChange={e => set('type', e.target.value)} style={{ ...inputStyle }}>
                                {EVIDENCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>NAME *</label>
                            <input value={form.name} onChange={e => set('name', e.target.value)} style={{ ...inputStyle }} placeholder="Evidence item name" onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>DESCRIPTION *</label>
                            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Describe the evidence…" onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>DATE COLLECTED</label>
                            <input type="date" value={form.dateCollected} onChange={e => set('dateCollected', e.target.value)} style={{ ...inputStyle }} onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>COLLECTION LOCATION</label>
                            <input value={form.locationCollected} onChange={e => set('locationCollected', e.target.value)} style={{ ...inputStyle }} placeholder="Where collected" onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>TAGS (comma-separated)</label>
                            <input value={form.tags} onChange={e => set('tags', e.target.value)} style={{ ...inputStyle }} placeholder="cctv, ballistics, witness…" onFocus={e => e.target.style.borderColor = '#E8A020'} onBlur={e => e.target.style.borderColor = '#2A2D35'} />
                        </div>
                        <div style={{ gridColumn: '1/-1' }}>
                            <label style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px' }}>ATTACH FILE (optional)</label>
                            <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} style={{ color: '#E8EAF0', fontFamily: 'Inter Tight', fontSize: '13px' }} />
                            {file && <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#27AE60', marginTop: '4px' }}>✓ {file.name} ({(file.size / 1024).toFixed(1)} KB)</div>}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #2A2D35' }}>
                        <Btn onClick={() => setShowAdd(false)} variant="secondary">CANCEL</Btn>
                        <Btn onClick={handleAdd} variant="primary" loading={saving}><Upload size={13} /> ADD EVIDENCE</Btn>
                    </div>
                </Modal>
            )}
        </div>
    )
}

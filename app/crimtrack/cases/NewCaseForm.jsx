'use client'
import { useState, useCallback } from 'react'
import { Plus, Save, ArrowLeft } from 'lucide-react'
import { generateCaseId, logAudit, setLS, getLS } from '../utils'
import { Btn, FormField, inputStyle, ErrorBanner } from '../components/ui'
import { CRIME_TYPES, STATUSES, LS_KEYS } from '../constants'

export default function NewCaseForm({ onSave, onCancel, user, existingCases }) {
    const [form, setForm] = useState({
        title: '', type: 'Robbery', status: 'Open', priority: false,
        dateFiled: new Date().toISOString().slice(0, 10),
        incidentDate: new Date().toISOString().slice(0, 10),
        location: '', lat: '', lng: '', description: '', notes: '',
    })
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)

    const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

    const validate = () => {
        const e = {}
        if (!form.title.trim()) e.title = 'Title is required'
        if (!form.location.trim()) e.location = 'Location is required'
        if (!form.description.trim()) e.description = 'Description is required'
        if (!form.dateFiled) e.dateFiled = 'Date filed is required'
        if (!form.incidentDate) e.incidentDate = 'Incident date is required'
        return e
    }

    const handleSave = useCallback(async () => {
        const e = validate()
        if (Object.keys(e).length) { setErrors(e); return }
        setSaving(true)
        try {
            const id = generateCaseId(existingCases)
            const now = new Date().toISOString()
            const newCase = {
                id, ...form,
                lat: parseFloat(form.lat) || 19.076 + (Math.random() - 0.5) * 0.1,
                lng: parseFloat(form.lng) || 72.877 + (Math.random() - 0.5) * 0.1,
                officer: user.name, officerBadge: user.badge,
                evidence: [], witnesses: [], suspects: [],
                boardNodes: [], boardConnections: [],
                aiAnalysis: null, reports: [], seniorReview: null, locked: false,
                createdAt: now, updatedAt: now,
            }
            logAudit(user, 'CASE_CREATED', id, `Created: ${form.title}`)
            onSave(newCase)
        } finally {
            setSaving(false)
        }
    }, [form, existingCases, user, onSave])

    const labelStyle = { fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', display: 'block', marginBottom: '6px', letterSpacing: '1px', textTransform: 'uppercase' }

    return (
        <div style={{ maxWidth: '760px', animation: 'slideUp 0.3s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <button onClick={onCancel} style={{ background: 'none', border: 'none', color: '#8A8F9E', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'IBM Plex Mono', fontSize: '12px' }}>
                    <ArrowLeft size={14} /> BACK
                </button>
                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '26px', letterSpacing: '3px', color: '#E8EAF0' }}>NEW CASE</div>
            </div>

            <div style={{ background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', padding: '28px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                    <div style={{ gridColumn: '1/-1' }}>
                        <label style={labelStyle}>Case Title</label>
                        <input
                            value={form.title} onChange={e => set('title', e.target.value)}
                            placeholder="e.g. Downtown Bank Robbery"
                            style={{ ...inputStyle, borderColor: errors.title ? '#C0392B' : '#2A2D35', marginBottom: 0 }}
                            onFocus={e => e.target.style.borderColor = '#E8A020'}
                            onBlur={e => e.target.style.borderColor = errors.title ? '#C0392B' : '#2A2D35'}
                        />
                        {errors.title && <div style={{ color: '#C0392B', fontSize: '11px', fontFamily: 'Inter Tight', marginTop: '4px' }}>{errors.title}</div>}
                    </div>

                    <div>
                        <label style={labelStyle}>Crime Type</label>
                        <select value={form.type} onChange={e => set('type', e.target.value)} style={{ ...inputStyle }}>
                            {CRIME_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>

                    <div>
                        <label style={labelStyle}>Status</label>
                        <select value={form.status} onChange={e => set('status', e.target.value)} style={{ ...inputStyle }}>
                            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label style={labelStyle}>Date Filed</label>
                        <input type="date" value={form.dateFiled} onChange={e => set('dateFiled', e.target.value)}
                            style={{ ...inputStyle, borderColor: errors.dateFiled ? '#C0392B' : '#2A2D35', marginBottom: 0 }}
                            onFocus={e => e.target.style.borderColor = '#E8A020'}
                            onBlur={e => e.target.style.borderColor = errors.dateFiled ? '#C0392B' : '#2A2D35'}
                        />
                        {errors.dateFiled && <div style={{ color: '#C0392B', fontSize: '11px', fontFamily: 'Inter Tight', marginTop: '4px' }}>{errors.dateFiled}</div>}
                    </div>

                    <div>
                        <label style={labelStyle}>Incident Date</label>
                        <input type="date" value={form.incidentDate} onChange={e => set('incidentDate', e.target.value)}
                            style={{ ...inputStyle, borderColor: errors.incidentDate ? '#C0392B' : '#2A2D35', marginBottom: 0 }}
                            onFocus={e => e.target.style.borderColor = '#E8A020'}
                            onBlur={e => e.target.style.borderColor = errors.incidentDate ? '#C0392B' : '#2A2D35'}
                        />
                        {errors.incidentDate && <div style={{ color: '#C0392B', fontSize: '11px', fontFamily: 'Inter Tight', marginTop: '4px' }}>{errors.incidentDate}</div>}
                    </div>

                    <div style={{ gridColumn: '1/-1' }}>
                        <label style={labelStyle}>Location</label>
                        <input value={form.location} onChange={e => set('location', e.target.value)}
                            placeholder="e.g. Central District, Mumbai"
                            style={{ ...inputStyle, borderColor: errors.location ? '#C0392B' : '#2A2D35', marginBottom: 0 }}
                            onFocus={e => e.target.style.borderColor = '#E8A020'}
                            onBlur={e => e.target.style.borderColor = errors.location ? '#C0392B' : '#2A2D35'}
                        />
                        {errors.location && <div style={{ color: '#C0392B', fontSize: '11px', fontFamily: 'Inter Tight', marginTop: '4px' }}>{errors.location}</div>}
                    </div>

                    <div>
                        <label style={labelStyle}>Latitude (optional)</label>
                        <input value={form.lat} onChange={e => set('lat', e.target.value)}
                            placeholder="e.g. 19.076" type="number" step="any"
                            style={{ ...inputStyle, marginBottom: 0 }}
                            onFocus={e => e.target.style.borderColor = '#E8A020'}
                            onBlur={e => e.target.style.borderColor = '#2A2D35'}
                        />
                    </div>

                    <div>
                        <label style={labelStyle}>Longitude (optional)</label>
                        <input value={form.lng} onChange={e => set('lng', e.target.value)}
                            placeholder="e.g. 72.877" type="number" step="any"
                            style={{ ...inputStyle, marginBottom: 0 }}
                            onFocus={e => e.target.style.borderColor = '#E8A020'}
                            onBlur={e => e.target.style.borderColor = '#2A2D35'}
                        />
                    </div>

                    <div style={{ gridColumn: '1/-1' }}>
                        <label style={labelStyle}>Description</label>
                        <textarea
                            value={form.description} onChange={e => set('description', e.target.value)}
                            rows={4} placeholder="Describe the incident in detail…"
                            style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6', borderColor: errors.description ? '#C0392B' : '#2A2D35' }}
                            onFocus={e => e.target.style.borderColor = '#E8A020'}
                            onBlur={e => e.target.style.borderColor = errors.description ? '#C0392B' : '#2A2D35'}
                        />
                        {errors.description && <div style={{ color: '#C0392B', fontSize: '11px', fontFamily: 'Inter Tight', marginTop: '4px' }}>{errors.description}</div>}
                    </div>

                    <div style={{ gridColumn: '1/-1' }}>
                        <label style={labelStyle}>Officer Notes</label>
                        <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2}
                            placeholder="Initial observations, action items…"
                            style={{ ...inputStyle, resize: 'vertical' }}
                            onFocus={e => e.target.style.borderColor = '#E8A020'}
                            onBlur={e => e.target.style.borderColor = '#2A2D35'}
                        />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontFamily: 'Inter Tight', fontSize: '13px', color: form.priority ? '#C0392B' : '#8A8F9E' }}>
                            <input type="checkbox" checked={form.priority} onChange={e => set('priority', e.target.checked)} />
                            Mark as HIGH PRIORITY
                        </label>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid #2A2D35' }}>
                    <Btn onClick={onCancel} variant="secondary">CANCEL</Btn>
                    <Btn onClick={handleSave} variant="primary" loading={saving}><Save size={14} /> CREATE CASE</Btn>
                </div>
            </div>
        </div>
    )
}

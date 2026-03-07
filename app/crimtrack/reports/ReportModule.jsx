'use client'
import { useState, useCallback } from 'react'
import { Printer, Download, CheckCircle, XCircle, Zap } from 'lucide-react'
import { Btn, AILoadingState, ErrorBanner, SectionTitle, ScoreBar, StatusPill, Card } from '../components/ui'
import { generateReportDraft } from '../apiClient'
import { logAudit, formatDateTime, computeHealthScore, computeSufficiencyIndex } from '../utils'

export default function ReportModule({ cases, user, apiKey, onUpdateCase, selectedCaseId }) {
    const [genLoading, setGenLoading] = useState(false)
    const [error, setError] = useState('')
    const [reviewComment, setComment] = useState('')
    const [actionCase, setActionCase] = useState(null)

    const targetCase = selectedCaseId ? cases.find(c => c.id === selectedCaseId) : null
    const caseList = user.role === 'senior' ? cases : cases.filter(c => c.officerBadge === user.badge)

    const generateReport = useCallback(async (c) => {
        if (!apiKey) { setError('API key required.'); return }
        setGenLoading(true)
        try {
            const draft = await generateReportDraft(apiKey, c)
            const report = {
                id: `RPT-${Date.now()}`, version: (c.reports?.length || 0) + 1,
                generatedAt: new Date().toISOString(), generatedBy: user.name,
                status: 'DRAFT', narrative: draft,
                sections: {
                    header: { caseId: c.id, title: c.title, type: c.type, status: c.status, dateFiled: c.dateFiled, officer: c.officer },
                    evidence: c.evidence,
                    witnesses: c.witnesses,
                    suspects: c.suspects,
                    aiAnalysis: c.aiAnalysis,
                    officerNotes: c.notes,
                    healthScore: computeHealthScore(c),
                    sufficiency: computeSufficiencyIndex(c),
                    signatureBlock: { officer: user.name, badge: user.badge, date: new Date().toISOString() },
                },
            }
            logAudit(user, 'REPORT_GENERATED', c.id, `Report v${report.version} generated`)
            onUpdateCase({ ...c, reports: [...(c.reports || []), report] })
        } catch (e) { setError(`AI Error: ${e.message}`) }
        setGenLoading(false)
    }, [apiKey, user, onUpdateCase])

    const handleApprove = (c, latestReport) => {
        const updated = {
            ...c,
            reports: c.reports.map(r => r.id === latestReport.id ? { ...r, status: 'APPROVED' } : r),
            seniorReview: { status: 'approved', comment: reviewComment, officer: user.name, badge: user.badge, timestamp: new Date().toISOString() },
            locked: true,
        }
        logAudit(user, 'REPORT_APPROVED', c.id, reviewComment || 'Approved')
        logAudit(user, 'CASE_SEALED', c.id, 'Case locked after approval')
        onUpdateCase(updated)
        setActionCase(null)
        setComment('')
    }

    const handleReject = (c, latestReport) => {
        if (!reviewComment.trim()) { setError('Rejection reason is required.'); return }
        const updated = {
            ...c,
            reports: c.reports.map(r => r.id === latestReport.id ? { ...r, status: 'REJECTED' } : r),
            seniorReview: { status: 'rejected', comment: reviewComment, officer: user.name, badge: user.badge, timestamp: new Date().toISOString() },
        }
        logAudit(user, 'REPORT_REJECTED', c.id, reviewComment)
        onUpdateCase(updated)
        setActionCase(null)
        setComment('')
    }

    const handlePrint = (c, report) => {
        const win = window.open('', '_blank')
        win.document.write(`<!DOCTYPE html><html><head><title>CRIMTRACK REPORT — ${c.id}</title>
<style>
  body{font-family:'Inter Tight',sans-serif;margin:0;padding:0;color:#000;background:#fff}
  .header{background:#0A0C0F;color:#E8A020;padding:24px 40px;display:flex;justify-content:space-between;align-items:center}
  .logo{font-family:monospace;font-size:24px;letter-spacing:4px}
  .badge{border:2px solid #E8A020;padding:6px 16px;font-size:12px;letter-spacing:2px}
  .body{padding:40px}
  h2{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#555;border-bottom:1px solid #ddd;padding-bottom:6px;margin:24px 0 12px}
  table{width:100%;border-collapse:collapse;margin:12px 0}
  th{background:#f5f5f5;text-align:left;padding:8px;font-size:11px;border:1px solid #ddd}
  td{padding:8px;font-size:12px;border:1px solid #ddd;vertical-align:top}
  .stamp{display:inline-block;border:3px solid red;color:red;padding:4px 12px;font-weight:bold;transform:rotate(-5deg);font-family:monospace;font-size:14px;letter-spacing:2px;margin-bottom:8px}
  p{line-height:1.7;font-size:13px}
  .sig{margin-top:40px;border-top:1px solid #ddd;padding-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:24px}
</style></head><body>
<div class="header"><div class="logo">⚖ CRIMTRACK</div><div class="badge">INVESTIGATION REPORT</div></div>
<div class="body">
  <div class="stamp">${c.status === 'Closed' ? 'CASE CLOSED' : 'CONFIDENTIAL'}</div>
  <h1 style="font-size:22px;margin:16px 0 4px">${c.title}</h1>
  <p style="font-size:11px;font-family:monospace;color:#555">${c.id} · ${c.type} · Filed: ${c.dateFiled}</p>

  <h2>CASE INFORMATION</h2>
  <table>
    <tr><th>Case ID</th><td>${c.id}</td><th>Status</th><td>${c.status}</td></tr>
    <tr><th>Title</th><td>${c.title}</td><th>Priority</th><td>${c.priority ? 'HIGH' : 'NORMAL'}</td></tr>
    <tr><th>Type</th><td>${c.type}</td><th>Location</th><td>${c.location}</td></tr>
    <tr><th>Date Filed</th><td>${c.dateFiled}</td><th>Incident Date</th><td>${c.incidentDate}</td></tr>
    <tr><th>Officer</th><td>${c.officer}</td><th>Badge</th><td>${c.officerBadge}</td></tr>
    <tr><th>Health Score</th><td>${computeHealthScore(c)}%</td><th>Sufficiency Index</th><td>${computeSufficiencyIndex(c)}%</td></tr>
  </table>

  <h2>CASE NARRATIVE</h2>
  <p>${c.description}</p>

  ${report.narrative ? report.narrative.split('\n').filter(l => l.trim()).map(line => {
            if (line === line.toUpperCase() && line.includes(':')) return `<h2>${line}</h2>`
            return `<p>${line}</p>`
        }).join('') : ''}

  <h2>EVIDENCE LOG</h2>
  <table><tr><th>#</th><th>Type</th><th>Name</th><th>Description</th><th>Collected</th></tr>
  ${c.evidence.map((e, i) => `<tr><td>${i + 1}</td><td>${e.type}</td><td>${e.name}</td><td>${e.description}</td><td>${e.dateCollected}</td></tr>`).join('')}
  </table>

  <h2>WITNESS SUMMARY</h2>
  <table><tr><th>Name</th><th>Statement (excerpt)</th><th>Credibility</th></tr>
  ${c.witnesses.map(w => `<tr><td>${w.anonymous ? 'Anonymous' : w.name}</td><td>${w.statement.slice(0, 120)}…</td><td>${w.credibilityScore}/100</td></tr>`).join('')}
  </table>

  <h2>SUSPECT ANALYSIS</h2>
  <table><tr><th>Name</th><th>Stage</th><th>Final Score</th><th>Alibi</th></tr>
  ${c.suspects.map(s => `<tr><td>${s.name}</td><td>${s.stage}</td><td>${Math.round(s.finalScore || 0)}</td><td>${s.alibi || '—'}</td></tr>`).join('')}
  </table>

  ${c.notes ? `<h2>OFFICER NOTES</h2><p>${c.notes}</p>` : ''}

  ${c.seniorReview ? `<h2>SENIOR OFFICER REVIEW</h2><p><strong>${c.seniorReview.status === 'approved' ? '✓ APPROVED' : '✗ REJECTED'}</strong> — ${c.seniorReview.officer} (${c.seniorReview.badge})<br>${c.seniorReview.comment}</p>` : ''}

  <div class="sig">
    <div><strong>Investigating Officer:</strong><br>${c.officer}<br><small>${c.officerBadge}</small><br><br>Signature: ___________________</div>
    <div><strong>Report Generated:</strong><br>${new Date(report.generatedAt).toLocaleString()}<br><br><strong>Generated by:</strong><br>${report.generatedBy}</div>
  </div>
</div></body></html>`)
        win.document.close()
        win.print()
        logAudit(user, 'REPORT_PRINTED', c.id, `v${report.version}`)
    }

    return (
        <div>
            <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '26px', letterSpacing: '3px', color: '#E8EAF0', marginBottom: '20px' }}>REPORTS</div>
            {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

            {caseList.map(c => {
                const latest = c.reports?.[c.reports.length - 1]
                const sr = c.seniorReview
                return (
                    <Card key={c.id} style={{ marginBottom: '14px', borderLeft: sr?.status === 'approved' ? '3px solid #27AE60' : sr?.status === 'rejected' ? '3px solid #C0392B' : '3px solid #2A2D35' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#E8A020' }}>{c.id}</span>
                                    <StatusPill status={c.status} />
                                    {c.priority && <span style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '10px', color: '#C0392B', border: '1px solid rgba(192,57,43,0.4)', padding: '1px 6px', borderRadius: '3px' }}>HIGH PRI</span>}
                                    {c.locked && <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', border: '1px solid #2A2D35', padding: '1px 6px', borderRadius: '3px' }}>🔒 SEALED</span>}
                                </div>
                                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '18px', letterSpacing: '1.5px', color: '#E8EAF0', marginBottom: '4px' }}>{c.title}</div>
                                <div style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#555A6A' }}>{c.reports?.length || 0} report{c.reports?.length !== 1 ? 's' : ''} · {c.officer}</div>

                                {sr && (
                                    <div style={{ marginTop: '10px', padding: '8px 12px', background: sr.status === 'approved' ? 'rgba(39,174,96,0.1)' : 'rgba(192,57,43,0.1)', border: `1px solid ${sr.status === 'approved' ? '#27AE60' : '#C0392B'}40`, borderRadius: '4px', fontFamily: 'Inter Tight', fontSize: '12px', color: sr.status === 'approved' ? '#4CAF76' : '#E87070' }}>
                                        <strong>{sr.status === 'approved' ? '✓ APPROVED' : '✗ REJECTED'}</strong> — {sr.officer} · {formatDateTime(sr.timestamp)}{sr.comment ? ` — "${sr.comment}"` : ''}
                                    </div>
                                )}

                                {latest && (
                                    <div style={{ marginTop: '8px', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A' }}>
                                        Latest: Report v{latest.version} · {latest.status} · {formatDateTime(latest.generatedAt)}
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                                {!c.locked && !genLoading && apiKey && (
                                    <Btn onClick={() => generateReport(c)} variant="primary" size="sm" loading={genLoading}><Zap size={13} /> GENERATE</Btn>
                                )}
                                {latest && (
                                    <Btn onClick={() => handlePrint(c, latest)} variant="secondary" size="sm"><Printer size={13} /> PRINT</Btn>
                                )}
                                {user.role === 'senior' && latest && latest.status === 'DRAFT' && !sr && !actionCase && (
                                    <>
                                        <Btn onClick={() => setActionCase({ c, r: latest, action: 'approve' })} variant="success" size="sm"><CheckCircle size={13} /> APPROVE</Btn>
                                        <Btn onClick={() => setActionCase({ c, r: latest, action: 'reject' })} variant="danger" size="sm"><XCircle size={13} /> REJECT</Btn>
                                    </>
                                )}
                            </div>
                        </div>

                        {actionCase?.c.id === c.id && (
                            <div style={{ marginTop: '16px', padding: '16px', background: '#0A0C0F', borderRadius: '4px', border: `1px solid ${actionCase.action === 'approve' ? '#27AE60' : '#C0392B'}40` }}>
                                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: actionCase.action === 'approve' ? '#27AE60' : '#C0392B', marginBottom: '10px' }}>
                                    {actionCase.action === 'approve' ? '✓ APPROVE REPORT' : '✗ REJECT REPORT'}
                                    {actionCase.action === 'reject' && ' — Comment required'}
                                </div>
                                <textarea value={reviewComment} onChange={e => setComment(e.target.value)} rows={2} placeholder={actionCase.action === 'approve' ? 'Optional approval comment…' : 'State reason for rejection (required)'}
                                    style={{ width: '100%', background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px', color: '#E8EAF0', fontFamily: 'Inter Tight', fontSize: '13px', padding: '8px 12px', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }} />
                                <div style={{ display: 'flex', gap: '8px', marginTop: '8px', justifyContent: 'flex-end' }}>
                                    <Btn onClick={() => { setActionCase(null); setComment('') }} variant="secondary" size="sm">CANCEL</Btn>
                                    {actionCase.action === 'approve'
                                        ? <Btn onClick={() => handleApprove(c, actionCase.r)} variant="success" size="sm"><CheckCircle size={13} /> CONFIRM APPROVE</Btn>
                                        : <Btn onClick={() => handleReject(c, actionCase.r)} variant="danger" size="sm"><XCircle size={13} /> CONFIRM REJECT</Btn>
                                    }
                                </div>
                            </div>
                        )}
                    </Card>
                )
            })}

            {genLoading && <AILoadingState message="ARIA drafting report…" />}
        </div>
    )
}

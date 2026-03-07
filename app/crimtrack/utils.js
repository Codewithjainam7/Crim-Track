import { LS_KEYS, DEMO_CASES, DEMO_AUDIT } from './constants'

// ─── LocalStorage Helpers ─────────────────────────────────────────────────────
export const getLS = (key) => {
    try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}
export const setLS = (key, data) => {
    try { localStorage.setItem(key, JSON.stringify(data)) } catch { }
}

// ─── Demo Data Seeder ─────────────────────────────────────────────────────────
export const seedDemoData = () => {
    if (localStorage.getItem(LS_KEYS.SEEDED)) return
    setLS(LS_KEYS.CASES, DEMO_CASES)
    setLS(LS_KEYS.AUDIT, DEMO_AUDIT)
    setLS(LS_KEYS.WATCHLIST, ['Rahul Desai'])
    localStorage.setItem(LS_KEYS.SEEDED, 'true')
}

// ─── Audit Logging ────────────────────────────────────────────────────────────
export const logAudit = (user, action, caseId = null, details = '') => {
    const entry = {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        user: user.name,
        userRole: user.role,
        badge: user.badge,
        action,
        caseId,
        details,
    }
    const log = getLS(LS_KEYS.AUDIT)
    log.unshift(entry)
    setLS(LS_KEYS.AUDIT, log)
}

// ─── Case Helpers ─────────────────────────────────────────────────────────────
export const generateCaseId = (cases) => {
    const year = new Date().getFullYear()
    const existing = cases.filter(c => c.id.includes(String(year))).length
    return `CASE-${year}-${String(existing + 1).padStart(3, '0')}`
}

export const computeHealthScore = (c) => {
    const evidencePoints = Math.min(c.evidence.length * 5, 30)
    const witnessPoints = Math.min(c.witnesses.length * 5, 20)
    const maxSuspScore = c.suspects.reduce((mx, s) => Math.max(mx, s.finalScore || 0), 0)
    const suspectPoints = Math.min(maxSuspScore * 0.3, 30)
    const statusBonus = { 'Open': 10, 'Under Review': 20, 'Closed': 30, 'Cold': 0 }[c.status] || 10
    return Math.round(evidencePoints + witnessPoints + suspectPoints + statusBonus)
}

export const computeSufficiencyIndex = (c) => {
    const hasPhysical = c.evidence.some(e => ['Image', 'Video', 'Audio', 'Document'].includes(e.type))
    const hasWitness = c.witnesses.length > 0
    const hasPrimary = c.suspects.some(s => s.stage === 'Primary Suspect')
    const highScore = c.suspects.some(s => (s.finalScore || 0) > 70)
    const hasReport = c.reports?.length > 0
    return (hasPhysical ? 25 : 0) + (hasWitness ? 20 : 0) + (hasPrimary ? 25 : 0) + (highScore ? 20 : 0) + (hasReport ? 10 : 0)
}

export const computeFinalScore = (physical, logical) =>
    Math.round((physical * 0.6 + logical * 0.4) * 100) / 100

export const updateCaseInLS = (updatedCase) => {
    const cases = getLS(LS_KEYS.CASES)
    const idx = cases.findIndex(c => c.id === updatedCase.id)
    if (idx !== -1) {
        cases[idx] = { ...updatedCase, updatedAt: new Date().toISOString() }
        setLS(LS_KEYS.CASES, cases)
    }
}

// ─── Format Helpers ───────────────────────────────────────────────────────────
export const formatTime = (s) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

export const formatDate = (iso) => {
    if (!iso) return '—'
    try { return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }
    catch { return iso }
}

export const formatDateTime = (iso) => {
    if (!iso) return '—'
    try { return new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
    catch { return iso }
}

// ─── IDB / File Helpers ──────────────────────────────────────────────────────
const openIDB = () => new Promise((resolve, reject) => {
    const req = indexedDB.open('crimtrack_files', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('files')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
})

export const saveFileToIDB = async (id, blob) => {
    try {
        const db = await openIDB()
        const tx = db.transaction('files', 'readwrite')
        tx.objectStore('files').put(blob, id)
        await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = rej })
    } catch (e) {
        console.error('Save file failed:', e)
    }
}

export const getFileFromIDB = async (id) => {
    try {
        const db = await openIDB()
        const tx = db.transaction('files', 'readonly')
        const req = tx.objectStore('files').get(id)
        return new Promise((res) => { req.onsuccess = () => res(req.result || null); req.onerror = () => res(null) })
    } catch { return null }
}

export const computeChecksum = async (file) => {
    try {
        const buffer = await file.arrayBuffer()
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
        return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('')
    } catch { return 'checksum-unavailable' }
}

// ─── ID generators ────────────────────────────────────────────────────────────
export const uid = (prefix = 'ID') => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

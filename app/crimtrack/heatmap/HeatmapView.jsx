'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { Map } from 'lucide-react'
import { SEVERITY_WEIGHTS } from '../constants'
import { ErrorBanner } from '../components/ui'

export default function HeatmapView({ cases }) {
    const mapRef = useRef(null)
    const mapInst = useRef(null)
    const [loaded, setLoaded] = useState(false)
    const [markers, setMarkers] = useState(true)
    const [heat, setHeat] = useState(true)
    const [error, setError] = useState('')

    const initMap = useCallback(() => {
        if (!window.L || !mapRef.current || mapInst.current) return
        try {
            const map = window.L.map(mapRef.current).setView([19.076, 72.877], 12)
            mapInst.current = map
            window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                attribution: '© CrimTrack | © OpenStreetMap | © CartoDB',
            }).addTo(map)

            const heatData = cases.map(c => [
                c.lat || 19.076 + (Math.random() - 0.5) * 0.1,
                c.lng || 72.877 + (Math.random() - 0.5) * 0.1,
                (SEVERITY_WEIGHTS[c.type] || 3) / 10,
            ])

            if (window.L.heatLayer) {
                window.L.heatLayer(heatData, {
                    radius: 35, blur: 20, maxZoom: 17,
                    gradient: { 0.2: '#2980B9', 0.4: '#27AE60', 0.6: '#E8A020', 0.8: '#E87820', 1.0: '#C0392B' },
                }).addTo(map)
            }

            if (markers) {
                cases.forEach(c => {
                    const lat = c.lat || 19.076 + (Math.random() - 0.5) * 0.1
                    const lng = c.lng || 72.877 + (Math.random() - 0.5) * 0.1
                    const icon = window.L.divIcon({
                        html: `<div style="width:12px;height:12px;border-radius:50%;background:${{ Open: '#2980B9', 'Under Review': '#E8A020', Closed: '#27AE60', Cold: '#555A6A' }[c.status] || '#E8A020'};border:2px solid #0A0C0F;box-shadow:0 0 8px rgba(232,160,32,0.5)"></div>`,
                        iconSize: [12, 12], className: '',
                    })
                    const marker = window.L.marker([lat, lng], { icon })
                    marker.bindPopup(`<div style="background:#1A1D24;color:#E8EAF0;padding:10px 14px;border-radius:4px;min-width:180px;font-family:'IBM Plex Mono',monospace;font-size:11px;border:1px solid #2A2D35"><div style="color:#E8A020;margin-bottom:4px">${c.id}</div><div style="color:#E8EAF0;font-size:13px;font-family:'Bebas Neue',cursive;letter-spacing:1px;margin-bottom:6px">${c.title}</div><div style="color:#8A8F9E">${c.type} · ${c.status}</div></div>`, { maxWidth: 300 })
                    marker.addTo(map)
                })
            }

            setLoaded(true)
        } catch (e) { setError(e.message) }
    }, [cases, markers])

    useEffect(() => {
        const loadLeaflet = () => {
            if (!document.getElementById('leaflet-css')) {
                const css = document.createElement('link')
                css.id = 'leaflet-css'; css.rel = 'stylesheet'
                css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
                document.head.appendChild(css)
            }
            const loadScript = (src, cb) => {
                if (document.querySelector(`script[src="${src}"]`)) { cb(); return }
                const s = document.createElement('script'); s.src = src; s.onload = cb; document.head.appendChild(s)
            }
            loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', () => {
                loadScript('https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js', initMap)
            })
        }
        if (window.L) initMap()
        else loadLeaflet()
    }, [initMap])

    // Reinit on filter change
    useEffect(() => {
        if (!mapInst.current) return
        mapInst.current.remove()
        mapInst.current = null
        setLoaded(false)
        initMap()
    }, [markers, heat])

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '26px', letterSpacing: '3px', color: '#E8EAF0' }}>CRIME HEATMAP</div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E' }}>
                        <input type="checkbox" checked={markers} onChange={e => { setMarkers(e.target.checked) }} />
                        Show Markers
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontFamily: 'Inter Tight', fontSize: '13px', color: '#8A8F9E' }}>
                        <input type="checkbox" checked={heat} onChange={e => { setHeat(e.target.checked) }} />
                        Heat Layer
                    </label>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A' }}>{cases.length} cases mapped</div>
                </div>
            </div>

            {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

            {/* Severity legend */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
                {[['LOW', '#2980B9'], ['MEDIUM', '#27AE60'], ['HIGH', '#E8A020'], ['SEVERE', '#E87820'], ['CRITICAL', '#C0392B']].map(([l, c]) => (
                    <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '20px', height: '8px', borderRadius: '2px', background: c }} />
                        <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#8A8F9E' }}>{l}</span>
                    </div>
                ))}
            </div>

            <div ref={mapRef} style={{ height: 'calc(100vh - 240px)', minHeight: '400px', borderRadius: '4px', border: '1px solid #2A2D35', background: '#111318' }} />

            {!loaded && !error && (
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', fontFamily: 'IBM Plex Mono', fontSize: '13px', color: '#555A6A', pointerEvents: 'none' }}>
                    Loading map…
                </div>
            )}
        </div>
    )
}

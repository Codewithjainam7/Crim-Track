'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { Plus, Trash2, Zap, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import { Btn, AILoadingState, ErrorBanner, SectionTitle } from '../components/ui'
import { logAudit, uid, getFileFromIDB } from '../utils'
import { getBoardConnections } from '../apiClient'


const NODE_COLORS = {
    suspect: { bg: '#1a0a0a', border: '#C0392B', pin: '#C0392B', text: '#E8EAF0' },
    evidence: { bg: '#0a1020', border: '#2980B9', pin: '#2980B9', text: '#E8EAF0' },
    witness: { bg: '#0a1a0a', border: '#27AE60', pin: '#27AE60', text: '#E8EAF0' },
    location: { bg: '#1a1000', border: '#E8A020', pin: '#E8A020', text: '#E8EAF0' },
}

const BoardNode = ({ node, selected, onSelect, onDragStart, onConnectionStart, isConnecting }) => {
    const c = NODE_COLORS[node.type] || NODE_COLORS.evidence
    const [hov, setHov] = useState(false)
    const nodeHeight = 80

    return (
        <g
            transform={`translate(${node.x},${node.y})`}
            style={{ cursor: isConnecting ? 'crosshair' : 'grab', animation: hov ? 'nodeGlow 1.5s ease infinite' : 'none' }}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            onClick={e => { e.stopPropagation(); if (isConnecting) onSelect(node, true); else onSelect(node) }}
            onMouseDown={e => { e.stopPropagation(); if (!isConnecting) onDragStart(e, node.id) }}
        >
            {/* Pin */}
            <circle cx={60} cy={-6} r={6} fill={c.pin} style={{ filter: `drop-shadow(0 0 4px ${c.pin}80)` }} />
            {/* Card */}
            <rect x={0} y={0} width={120} height={nodeHeight} rx={4} fill={c.bg} stroke={selected?.id === node.id ? '#E8A020' : c.border} strokeWidth={selected?.id === node.id ? 2.5 : 1.5} />

            {/* Type badge */}
            <rect x={4} y={4} width={52} height={14} rx={2} fill={`${c.border}30`} />
            <text x={30} y={14} textAnchor="middle" fill={c.border} fontSize={9} fontFamily="Bebas Neue, cursive" letterSpacing="1">{node.type?.toUpperCase()}</text>

            {/* Label */}
            <text x={60} y={38} textAnchor="middle" fill={c.text} fontSize={11} fontFamily="Bebas Neue, cursive" letterSpacing="0.5">{node.label?.slice(0, 14)}</text>
            {/* Sub label */}
            <text x={60} y={54} textAnchor="middle" fill={c.border} fontSize={9} fontFamily="IBM Plex Mono">{node.subLabel?.slice(0, 18)}</text>

            {/* Thread holes for connections */}
            {!isConnecting && (
                <circle cx={60} cy={nodeHeight + 6} r={4} fill="#0A0C0F" stroke={c.border} strokeWidth={1} cursor="crosshair"
                    onMouseDown={e => { e.stopPropagation(); onConnectionStart(node) }}
                />
            )}
            <circle cx={60} cy={-6} r={2} fill="#0A0C0F" />
        </g>
    )
}

const ConnectionLine = ({ conn, nodes }) => {
    const from = nodes.find(n => n.id === conn.from)
    const to = nodes.find(n => n.id === conn.to)
    if (!from || !to) return null
    const fromHeight = 80
    const toHeight = 80
    const fx = from.x + 60, fy = from.y + fromHeight / 2
    const tx = to.x + 60, ty = to.y + toHeight / 2
    const mx = (fx + tx) / 2, my = (fy + ty) / 2 - Math.min(40, Math.abs(fx - tx) * 0.3)
    const thick = conn.strength === 'strong' ? 3 : conn.strength === 'medium' ? 2 : 1
    const isAI = conn.source === 'ai'
    return (
        <g>
            <path d={`M ${fx} ${fy} Q ${mx} ${my} ${tx} ${ty}`} fill="none"
                stroke={isAI ? '#2980B9' : '#C0392B'}
                strokeWidth={thick} strokeDasharray={conn.strength === 'weak' || isAI ? '6,4' : 'none'}
                opacity={0.85}
                style={{ filter: `drop-shadow(0 0 3px ${isAI ? 'rgba(41,128,185,0.4)' : 'rgba(192,57,43,0.4)'})` }}
            />
            <text x={mx} y={my - 8} textAnchor="middle" fill="#E8A020" fontSize={9} fontFamily="IBM Plex Mono">{conn.label}</text>
        </g>
    )
}

export default function CorkBoard({ caseData, onUpdate, user, apiKey, isReadOnly }) {
    const svgRef = useRef(null)
    const threeRef = useRef(null)
    const [nodes, setNodes] = useState(caseData.boardNodes || [])
    const [conns, setConns] = useState(caseData.boardConnections || [])
    const [scale, setScale] = useState(1)
    const [pan, setPan] = useState({ x: 0, y: 0 })
    const [dragging, setDragging] = useState(null)
    const [selected, setSelected] = useState(null)
    const [connectingNode, setConnectingNode] = useState(null)
    const [draftLine, setDraftLine] = useState(null)
    const [aiConns, setAiConns] = useState([])
    const [aiLoading, setAiLoading] = useState(false)
    const [error, setError] = useState('')
    const [isPanning, setIsPanning] = useState(false)
    const lastPan = useRef({ x: 0, y: 0 })

    // Sync with caseData
    useEffect(() => { setNodes(caseData.boardNodes || []); setConns(caseData.boardConnections || []) }, [caseData.id])

    const saveBoard = useCallback((newNodes, newConns) => {
        onUpdate({ ...caseData, boardNodes: newNodes || nodes, boardConnections: newConns || conns })
    }, [caseData, nodes, conns, onUpdate])

    // Three.js atmospheric background
    useEffect(() => {
        if (!threeRef.current) return
        let animId, renderer
        const init = () => {
            const THREE = window.THREE
            if (!THREE) return
            const w = threeRef.current.offsetWidth, h = threeRef.current.offsetHeight
            const scene = new THREE.Scene()
            const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000)
            renderer = new THREE.WebGLRenderer({ canvas: threeRef.current, alpha: true, antialias: true })
            renderer.setSize(w, h)
            renderer.setClearColor(0x000000, 0)

            const count = 120, geo = new THREE.BufferGeometry()
            const pos = new Float32Array(count * 3)
            for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 30
            geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
            const mat = new THREE.PointsMaterial({ color: 0x7A3010, size: 0.1, transparent: true, opacity: 0.6 })
            const pts = new THREE.Points(geo, mat)
            scene.add(pts)
            camera.position.z = 12
            const animate = () => { animId = requestAnimationFrame(animate); pts.rotation.y += 0.0005; renderer.render(scene, camera) }
            animate()
        }
        if (window.THREE) init()
        else { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload = init; document.head.appendChild(s) }
        return () => { cancelAnimationFrame(animId); if (renderer) renderer.dispose() }
    }, [])

    const handleDragStart = (e, id) => {
        if (isReadOnly) return
        const svg = svgRef.current
        const pt = svg.createSVGPoint()
        pt.x = e.clientX; pt.y = e.clientY
        const svgPt = pt.matrixTransform(svg.getScreenCTM().inverse())
        setDragging({ id, offX: svgPt.x - nodes.find(n => n.id === id).x, offY: svgPt.y - nodes.find(n => n.id === id).y })
    }

    const handleMouseMove = (e) => {
        if (!svgRef.current) return
        const svg = svgRef.current
        const pt = svg.createSVGPoint()
        pt.x = e.clientX; pt.y = e.clientY
        const svgPt = pt.matrixTransform(svg.getScreenCTM().inverse())

        if (dragging) {
            const newNodes = nodes.map(n => n.id === dragging.id ? { ...n, x: svgPt.x - dragging.offX, y: svgPt.y - dragging.offY } : n)
            setNodes(newNodes)
        } else if (connectingNode) {
            setDraftLine({ x1: connectingNode.x + 60, y1: connectingNode.y + 86, x2: svgPt.x, y2: svgPt.y })
        }
    }

    const handleMouseUp = () => {
        if (dragging) { saveBoard(nodes, conns); setDragging(null) }
        if (connectingNode) { setConnectingNode(null); setDraftLine(null) }
    }

    const handleNodeSelect = (node, isConnectionTarget = false) => {
        if (isConnectionTarget && connectingNode && connectingNode.id !== node.id) {
            const newConn = { id: uid('CONN'), from: connectingNode.id, to: node.id, label: 'Linked', source: 'manual', strength: 'medium' }
            const newConns = [...conns, newConn]
            setConns(newConns)
            saveBoard(nodes, newConns)
            setConnectingNode(null)
            setDraftLine(null)
            return
        }
        setSelected(node)
    }

    const startConnection = (node) => {
        setConnectingNode(node)
        setDraftLine({ x1: node.x + 60, y1: node.y + 86, x2: node.x + 60, y2: node.y + 86 })
    }

    const addNodeFromCase = async (type, item) => {
        const nx = 80 + Math.random() * 500, ny = 80 + Math.random() * 300
        const isImage = (type === 'evidence' && ['Image', 'Video'].includes(item.type)) || !!item.hasImage
        const newNode = { id: uid('SN'), type, label: item.name || item.title || 'Node', subLabel: item.subLabel || '', x: nx, y: ny, refId: item.id, hasImage: isImage }
        const newNodes = [...nodes, newNode]
        setNodes(newNodes)
        saveBoard(newNodes, conns)
    }

    const deleteNode = (id) => {
        const newNodes = nodes.filter(n => n.id !== id)
        const newConns = conns.filter(c => c.from !== id && c.to !== id)
        setNodes(newNodes); setConns(newConns)
        saveBoard(newNodes, newConns)
        setSelected(null)
    }

    const acceptAiConn = (conn) => {
        const final = { ...conn, id: uid('CONN'), source: 'ai' }
        const newConns = [...conns, final]
        setConns(newConns)
        setAiConns(prev => prev.filter(c => c !== conn))
        saveBoard(nodes, newConns)
    }

    const runAiConnections = async () => {
        if (!apiKey) { setError('API key required.'); return }
        if (nodes.length < 2) { setError('Add at least 2 nodes first.'); return }
        setAiLoading(true)
        try {
            const suggestions = await getBoardConnections(apiKey, { ...caseData, boardNodes: nodes })
            const mapped = suggestions.map(s => ({ ...s, id: uid('AC'), pending: true }))
            setAiConns(mapped)
            logAudit(user, 'AI_ANALYSIS_RUN', caseData.id, 'Board connection suggestions')
        } catch (e) { setError(`AI Error: ${e.message}`) }
        setAiLoading(false)
    }

    const zoomIn = () => setScale(s => Math.min(s + 0.2, 3))
    const zoomOut = () => setScale(s => Math.max(s - 0.2, 0.3))
    const reset = () => { setScale(1); setPan({ x: 0, y: 0 }) }

    return (
        <div style={{ position: 'relative', height: 'calc(100vh - 180px)', background: '#0a0d14', borderRadius: '4px', border: '1px solid #2A2D35', boxShadow: 'inset 0 0 100px rgba(0,0,0,0.8)', overflow: 'hidden' }}>

            {/* Atmospheric background */}
            <canvas ref={threeRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.1, zIndex: 0, pointerEvents: 'none' }} />

            {/* Dark Grid overlay */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`, backgroundSize: '40px 40px', zIndex: 1, pointerEvents: 'none' }} />

            {error && <div style={{ position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)', zIndex: 10 }}><ErrorBanner message={error} onDismiss={() => setError('')} /></div>}

            {/* SVG Canvas */}
            <svg
                ref={svgRef}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 2, cursor: dragging ? 'grabbing' : connectingNode ? 'crosshair' : 'default' }}
                onClick={() => setSelected(null)}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
            >
                <defs>
                    <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                        <polygon points="0 0, 6 3, 0 6" fill="#C0392B" opacity="0.8" />
                    </marker>
                </defs>
                <g transform={`scale(${scale}) translate(${pan.x},${pan.y})`}>
                    {[...conns, ...aiConns].map(c => <ConnectionLine key={c.id} conn={c} nodes={nodes} />)}
                    {draftLine && (
                        <line x1={draftLine.x1} y1={draftLine.y1} x2={draftLine.x2} y2={draftLine.y2} stroke="#E8A020" strokeWidth={2} strokeDasharray="4,4" />
                    )}
                    {nodes.map(n => <BoardNode key={n.id} node={n} selected={selected} onSelect={handleNodeSelect} onDragStart={handleDragStart} onConnectionStart={startConnection} isConnecting={!!connectingNode} />)}
                </g>
            </svg>

            {/* Toolbar */}
            <div style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 5, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {/* Zoom controls */}
                <div style={{ background: 'rgba(17,19,24,0.9)', border: '1px solid #2A2D35', borderRadius: '4px', padding: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <button onClick={zoomIn} style={{ background: 'none', border: 'none', color: '#E8EAF0', cursor: 'pointer', padding: '4px', display: 'flex' }}><ZoomIn size={16} /></button>
                    <button onClick={zoomOut} style={{ background: 'none', border: 'none', color: '#E8EAF0', cursor: 'pointer', padding: '4px', display: 'flex' }}><ZoomOut size={16} /></button>
                    <button onClick={reset} style={{ background: 'none', border: 'none', color: '#8A8F9E', cursor: 'pointer', padding: '4px', display: 'flex' }}><RotateCcw size={14} /></button>
                </div>

                {/* AI connections */}
                {apiKey && !isReadOnly && (
                    <button onClick={runAiConnections} disabled={aiLoading} style={{
                        background: 'rgba(17,19,24,0.9)', border: '1px solid rgba(232,160,32,0.4)', borderRadius: '4px',
                        color: '#E8A020', cursor: 'pointer', padding: '6px 10px',
                        fontFamily: 'IBM Plex Mono', fontSize: '10px', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '6px',
                    }}>
                        <Zap size={12} /> {aiLoading ? 'THINKING…' : 'AI LINKS'}
                    </button>
                )}

                {/* Add node buttons */}
                {!isReadOnly && (
                    <div style={{ background: 'rgba(17,19,24,0.9)', border: '1px solid #2A2D35', borderRadius: '4px', padding: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {caseData.suspects.slice(0, 5).map(s => (
                            <button key={s.id} onClick={() => addNodeFromCase('suspect', { ...s, subLabel: `Score: ${Math.round(s.finalScore || 0)}` })} style={{ background: 'rgba(192,57,43,0.15)', border: '1px solid rgba(192,57,43,0.3)', borderRadius: '3px', color: '#E87070', cursor: 'pointer', padding: '3px 8px', fontFamily: 'IBM Plex Mono', fontSize: '9px', textAlign: 'left' }}>+S {s.name.slice(0, 10)}</button>
                        ))}
                        {caseData.evidence.slice(0, 3).map(e => (
                            <button key={e.id} onClick={() => addNodeFromCase('evidence', { ...e, subLabel: e.type })} style={{ background: 'rgba(41,128,185,0.15)', border: '1px solid rgba(41,128,185,0.3)', borderRadius: '3px', color: '#5BA8E0', cursor: 'pointer', padding: '3px 8px', fontFamily: 'IBM Plex Mono', fontSize: '9px', textAlign: 'left' }}>+E {e.name.slice(0, 10)}</button>
                        ))}
                        {caseData.witnesses.slice(0, 3).map(w => (
                            <button key={w.id} onClick={() => addNodeFromCase('witness', { ...w, subLabel: `Cred: ${w.credibilityScore}` })} style={{ background: 'rgba(39,174,96,0.15)', border: '1px solid rgba(39,174,96,0.3)', borderRadius: '3px', color: '#4CAF76', cursor: 'pointer', padding: '3px 8px', fontFamily: 'IBM Plex Mono', fontSize: '9px', textAlign: 'left' }}>+W {w.name.slice(0, 10)}</button>
                        ))}
                    </div>
                )}
            </div>

            {/* Legend */}
            <div style={{ position: 'absolute', bottom: '12px', right: '12px', zIndex: 5, background: 'rgba(17,19,24,0.9)', border: '1px solid #2A2D35', borderRadius: '4px', padding: '10px 14px', display: 'flex', gap: '14px', alignItems: 'center' }}>
                {[['Suspect', '#C0392B'], ['Evidence', '#2980B9'], ['Witness', '#27AE60'], ['Location', '#E8A020']].map(([l, c]) => (
                    <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: c }} />
                        <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '9px', color: '#8A8F9E' }}>{l}</span>
                    </div>
                ))}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '20px', height: '2px', background: '#C0392B' }} />
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '9px', color: '#8A8F9E' }}>Manual</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '20px', height: '2px', backgroundImage: 'repeating-linear-gradient(90deg,#2980B9 0,#2980B9 4px,transparent 4px,transparent 8px)' }} />
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '9px', color: '#8A8F9E' }}>AI Suggested</span>
                </div>
            </div>

            {/* Node detail panel */}
            {selected && (
                <div style={{ position: 'absolute', right: '12px', top: '12px', width: '220px', background: 'rgba(17,19,24,0.96)', border: `1px solid ${NODE_COLORS[selected.type]?.border || '#2A2D35'}`, borderRadius: '4px', padding: '14px', zIndex: 5 }}>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '14px', letterSpacing: '1px', color: NODE_COLORS[selected.type]?.border || '#E8EAF0', marginBottom: '4px' }}>{selected.type?.toUpperCase()}</div>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '16px', color: '#E8EAF0', marginBottom: '4px' }}>{selected.label}</div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A', marginBottom: '12px' }}>{selected.subLabel}</div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '12px' }}>ID: {selected.id}</div>
                    {!isReadOnly && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <button onClick={() => startConnection(selected)} style={{ width: '100%', background: 'rgba(232,160,32,0.1)', border: '1px solid rgba(232,160,32,0.3)', borderRadius: '3px', color: '#E8A020', cursor: 'pointer', padding: '5px 8px', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}>
                                LINK TO...
                            </button>
                            <button onClick={() => deleteNode(selected.id)} style={{ width: '100%', background: 'rgba(192,57,43,0.1)', border: '1px solid rgba(192,57,43,0.3)', borderRadius: '3px', color: '#C0392B', cursor: 'pointer', padding: '5px 8px', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}>
                                DELETE NODE
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* AI suggested connections overlay */}
            {aiConns.length > 0 && (
                <div style={{ position: 'absolute', bottom: '50px', left: '50%', transform: 'translateX(-50%)', width: '500px', background: 'rgba(17,19,24,0.96)', border: '1px solid rgba(41,128,185,0.5)', borderRadius: '4px', padding: '14px', zIndex: 5 }}>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#2980B9', marginBottom: '10px', letterSpacing: '1px' }}>ARIA SUGGESTED CONNECTIONS ({aiConns.length})</div>
                    {aiConns.map((c, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                            <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#8A8F9E', flex: 1 }}>{c.from} ──[{c.label}]──› {c.to}</span>
                            <button onClick={() => acceptAiConn(c)} style={{ background: 'rgba(39,174,96,0.2)', border: '1px solid #27AE60', borderRadius: '3px', color: '#27AE60', cursor: 'pointer', padding: '3px 8px', fontFamily: 'IBM Plex Mono', fontSize: '10px' }}>✓ ACCEPT</button>
                            <button onClick={() => setAiConns(prev => prev.filter(x => x !== c))} style={{ background: 'rgba(192,57,43,0.2)', border: '1px solid #C0392B', borderRadius: '3px', color: '#C0392B', cursor: 'pointer', padding: '3px 8px', fontFamily: 'IBM Plex Mono', fontSize: '10px' }}>✕</button>
                        </div>
                    ))}
                </div>
            )}

            {aiLoading && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,12,15,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
                    <AILoadingState message="ARIA analyzing board connections…" />
                </div>
            )}
        </div>
    )
}

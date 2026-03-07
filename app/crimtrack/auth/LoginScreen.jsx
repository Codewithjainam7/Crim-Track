'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { Shield, Eye, EyeOff } from 'lucide-react'
import { USERS } from '../constants'
import { logAudit, seedDemoData } from '../utils'
import { ErrorBanner, inputStyle } from '../components/ui'

const ShieldLogo = () => (
    <svg width="80" height="90" viewBox="0 0 80 90" fill="none">
        <path d="M40 2L4 16V46C4 65 20 82 40 88C60 82 76 65 76 46V16L40 2Z"
            fill="#1A1D24" stroke="#E8A020" strokeWidth="2" />
        <text x="40" y="58" textAnchor="middle" fill="#E8A020"
            fontFamily="Bebas Neue, cursive" fontSize="16" letterSpacing="2">CRIM</text>
        <text x="40" y="72" textAnchor="middle" fill="#E8A020"
            fontFamily="Bebas Neue, cursive" fontSize="12" letterSpacing="1">TRACK</text>
        <polygon points="40,8 42,14 49,14 43,18 45,24 40,20 35,24 37,18 31,14 38,14" fill="#E8A020" />
    </svg>
)

export default function LoginScreen({ onLogin }) {
    const canvasRef = useRef(null)
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPass, setShowPass] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [shake, setShake] = useState(false)

    // Three.js particle background
    useEffect(() => {
        let animId, renderer
        const init = () => {
            const THREE = window.THREE
            if (!THREE || !canvasRef.current) return
            const scene = new THREE.Scene()
            const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
            renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, alpha: true, antialias: true })
            renderer.setSize(window.innerWidth, window.innerHeight)
            renderer.setClearColor(0x000000, 0)

            const count = 250
            const geo = new THREE.BufferGeometry()
            const pos = new Float32Array(count * 3)
            for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 25
            geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))

            const mat = new THREE.PointsMaterial({ color: 0xE8A020, size: 0.06, transparent: true, opacity: 0.7 })
            const particles = new THREE.Points(geo, mat)
            scene.add(particles)

            // Lines between nearby particles
            const linePts = []
            const posArr = geo.attributes.position.array
            for (let i = 0; i < count; i++) {
                for (let j = i + 1; j < count; j++) {
                    const dx = posArr[i * 3] - posArr[j * 3], dy = posArr[i * 3 + 1] - posArr[j * 3 + 1], dz = posArr[i * 3 + 2] - posArr[j * 3 + 2]
                    if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 3.5) {
                        linePts.push(posArr[i * 3], posArr[i * 3 + 1], posArr[i * 3 + 2])
                        linePts.push(posArr[j * 3], posArr[j * 3 + 1], posArr[j * 3 + 2])
                    }
                }
            }
            const lineGeo = new THREE.BufferGeometry()
            lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePts), 3))
            const lineMat = new THREE.LineBasicMaterial({ color: 0xE8A020, opacity: 0.12, transparent: true })
            scene.add(new THREE.LineSegments(lineGeo, lineMat))

            camera.position.z = 8

            const onMove = (e) => {
                camera.position.x = (e.clientX / window.innerWidth - 0.5) * 3
                camera.position.y = -(e.clientY / window.innerHeight - 0.5) * 3
            }
            window.addEventListener('mousemove', onMove)

            const animate = () => {
                animId = requestAnimationFrame(animate)
                particles.rotation.y += 0.0008
                particles.rotation.x += 0.0004
                renderer.render(scene, camera)
            }
            animate()

            const onResize = () => {
                camera.aspect = window.innerWidth / window.innerHeight
                camera.updateProjectionMatrix()
                renderer.setSize(window.innerWidth, window.innerHeight)
            }
            window.addEventListener('resize', onResize)
            return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('resize', onResize) }
        }

        let cleanup
        if (window.THREE) {
            cleanup = init()
        } else {
            const script = document.createElement('script')
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
            script.onload = () => { cleanup = init() }
            document.head.appendChild(script)
        }
        return () => {
            cancelAnimationFrame(animId)
            if (renderer) renderer.dispose()
            if (cleanup) cleanup()
        }
    }, [])

    const triggerShake = useCallback(() => {
        setShake(true)
        setTimeout(() => setShake(false), 600)
    }, [])

    const handleLogin = useCallback(async (e) => {
        e.preventDefault()
        setError('')
        if (!username || !password) {
            setError('Username and password are required.')
            triggerShake()
            return
        }
        const user = USERS[username]
        if (!user || user.password !== password) {
            setError('Invalid credentials. This attempt has been logged.')
            triggerShake()
            logAudit({ name: username, role: 'unknown', badge: 'N/A' }, 'LOGIN_FAILED', null, `Failed attempt for "${username}"`)
            return
        }
        setLoading(true)
        try {
            seedDemoData()
            logAudit({ ...user, name: user.name }, 'LOGIN_SUCCESS', null, 'Login successful')
            onLogin({ ...user, username, apiKey: 'groq-configured' })
        } catch (err) {
            setError('Login failed. Please try again.')
            triggerShake()
        } finally {
            setLoading(false)
        }
    }, [username, password, triggerShake, onLogin])

    return (
        <div style={{ position: 'fixed', inset: 0, background: '#0A0C0F', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 0 }}>
            <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: 0 }} />

            {/* Dark overlay */}
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(10,12,15,0.3) 0%, rgba(10,12,15,0.85) 100%)', zIndex: 1 }} />

            <div style={{
                position: 'relative', zIndex: 2, width: '420px',
                background: '#111318', border: '1px solid #2A2D35',
                borderRadius: '6px', boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
                animation: shake ? 'shake 0.5s ease' : 'fadeIn 0.4s ease',
                overflow: 'hidden',
            }}>
                {/* Top accent bar */}
                <div style={{ height: '3px', background: 'linear-gradient(90deg, #E8A020, #C07010, #E8A020)' }} />

                <div style={{ padding: '36px 36px 32px' }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
                        <ShieldLogo />
                        <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '28px', letterSpacing: '4px', color: '#E8A020', marginTop: '12px' }}>CRIMTRACK</div>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#555A6A', marginTop: '4px', letterSpacing: '2px' }}>SECURE LAW ENFORCEMENT PORTAL</div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleLogin}>
                        {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', marginBottom: '6px', letterSpacing: '1px', textTransform: 'uppercase' }}>Badge / Username</label>
                            <input
                                value={username} onChange={e => setUsername(e.target.value)}
                                placeholder="inv.officer"
                                style={{ ...inputStyle, width: '100%' }}
                                onFocus={e => e.target.style.borderColor = '#E8A020'}
                                onBlur={e => e.target.style.borderColor = '#2A2D35'}
                                autoComplete="username"
                            />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E', marginBottom: '6px', letterSpacing: '1px', textTransform: 'uppercase' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPass ? 'text' : 'password'}
                                    value={password} onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    style={{ ...inputStyle, width: '100%', paddingRight: '44px' }}
                                    onFocus={e => e.target.style.borderColor = '#E8A020'}
                                    onBlur={e => e.target.style.borderColor = '#2A2D35'}
                                    autoComplete="current-password"
                                />
                                <button type="button" onClick={() => setShowPass(!showPass)} style={{
                                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                                    background: 'none', border: 'none', color: '#555A6A', cursor: 'pointer',
                                }}>{showPass ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                            </div>
                        </div>



                        <button type="submit" disabled={loading} style={{
                            width: '100%', padding: '13px',
                            background: loading ? '#555A6A' : 'linear-gradient(135deg, #E8A020, #C07010)',
                            border: 'none', borderRadius: '4px',
                            fontFamily: 'Bebas Neue, cursive', fontSize: '18px', letterSpacing: '3px',
                            color: '#000', cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                            transition: 'all 200ms ease',
                            boxShadow: loading ? 'none' : '0 4px 20px rgba(232,160,32,0.25)',
                        }}>
                            {loading ? (
                                <>
                                    <span style={{ display: 'inline-block', width: '18px', height: '18px', border: '2px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                                    AUTHENTICATING...
                                </>
                            ) : (
                                <><Shield size={18} /> ACCESS SYSTEM</>
                            )}
                        </button>
                    </form>

                    <div style={{ marginTop: '20px', padding: '12px 16px', background: '#0A0C0F', borderRadius: '4px', border: '1px solid #1A1D24' }}>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A', marginBottom: '6px', letterSpacing: '1px' }}>DEMO CREDENTIALS</div>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E' }}>inv.officer / officer123 — Investigator</div>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E' }}>sr.officer / senior123 — Commander</div>
                    </div>
                </div>

                {/* Bottom status bar */}
                <div style={{ padding: '8px 20px', background: '#0A0C0F', borderTop: '1px solid #1A1D24', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#555A6A' }}>v2.4.1 SECURE</span>
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '10px', color: '#27AE60' }}>● ENCRYPTED</span>
                </div>
            </div>
        </div>
    )
}

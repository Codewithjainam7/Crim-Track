'use client'
import { STATUS_COLORS } from '../constants'

export const StatusPill = ({ status }) => {
    const c = STATUS_COLORS[status] || { bg: 'rgba(85,90,106,0.2)', border: '#555A6A', text: '#8A8F9E' }
    return (
        <span style={{
            fontFamily: 'Bebas Neue, cursive', letterSpacing: '1.5px', fontSize: '11px',
            padding: '2px 10px', borderRadius: '4px',
            border: `1px solid ${c.border}`, color: c.text, background: c.bg,
            whiteSpace: 'nowrap', display: 'inline-block',
        }}>{status}</span>
    )
}

export const PriorityBadge = ({ high }) => high ? (
    <span style={{
        fontFamily: 'Bebas Neue, cursive', fontSize: '10px', letterSpacing: '1px',
        padding: '2px 8px', borderRadius: '4px',
        background: 'rgba(192,57,43,0.2)', border: '1px solid #C0392B', color: '#C0392B',
    }}>⚠ HIGH</span>
) : null

export const ScoreBar = ({ score, label }) => {
    const color = score >= 80 ? '#C0392B' : score >= 60 ? '#E87820' : score >= 40 ? '#E8A020' : score >= 20 ? '#D4C020' : '#555A6A'
    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E' }}>{label}</span>
                <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '13px', color }}>{score}</span>
            </div>
            <div style={{ height: '6px', background: '#2A2D35', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{
                    height: '100%', width: `${score}%`,
                    background: `linear-gradient(90deg, ${color}88, ${color})`,
                    borderRadius: '2px', transition: 'width 800ms cubic-bezier(0.4,0,0.2,1)',
                    boxShadow: `0 0 8px ${color}60`,
                }} />
            </div>
        </div>
    )
}

export const AILoadingState = ({ message = 'Consulting ARIA...' }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '32px' }}>
        <div style={{ position: 'relative', width: '60px', height: '60px' }}>
            <div style={{ position: 'absolute', inset: 0, border: '2px solid transparent', borderTopColor: '#E8A020', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <div style={{ position: 'absolute', inset: '15px', background: 'rgba(232,160,32,0.3)', borderRadius: '50%', animation: 'scanPulse 1.5s ease-in-out infinite' }} />
        </div>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '13px', color: '#E8A020' }}>{message}</div>
        <div style={{ height: '2px', width: '200px', background: '#2A2D35', borderRadius: '1px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: '60%', background: 'linear-gradient(90deg,transparent,#E8A020,transparent)', animation: 'scanPulse 1.5s ease-in-out infinite' }} />
        </div>
    </div>
)

export const ErrorBanner = ({ message, onDismiss }) => (
    <div style={{
        background: 'rgba(192,57,43,0.15)', border: '1px solid #C0392B',
        borderRadius: '4px', padding: '12px 16px', marginBottom: '16px',
        display: 'flex', alignItems: 'center', gap: '12px',
        fontFamily: 'Inter Tight', fontSize: '13px', color: '#E87070',
        animation: 'fadeIn 0.2s ease',
    }}>
        <span style={{ flex: 1 }}>⛔ {message}</span>
        {onDismiss && (
            <button onClick={onDismiss} style={{ background: 'none', border: 'none', color: '#E87070', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>✕</button>
        )}
    </div>
)

export const SuccessBanner = ({ message }) => (
    <div style={{
        background: 'rgba(39,174,96,0.15)', border: '1px solid #27AE60',
        borderRadius: '4px', padding: '12px 16px', marginBottom: '16px',
        fontFamily: 'Inter Tight', fontSize: '13px', color: '#4CAF76',
        animation: 'fadeIn 0.2s ease',
    }}>✓ {message}</div>
)

export const Modal = ({ title, onClose, children, width = '600px' }) => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    return (
        <div
            onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
            onKeyDown={handleKey}
            style={{
                position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 1000, padding: '24px',
            }}
        >
            <div style={{
                background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px',
                width, maxWidth: '95vw', maxHeight: '90vh', overflow: 'hidden',
                display: 'flex', flexDirection: 'column',
                boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
                animation: 'modalIn 0.2s ease',
            }}>
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '16px 20px', borderBottom: '1px solid #2A2D35',
                }}>
                    <div style={{ fontFamily: 'Bebas Neue, cursive', fontSize: '18px', letterSpacing: '2px', color: '#E8EAF0' }}>{title}</div>
                    <button onClick={onClose} style={{
                        background: 'none', border: 'none', color: '#8A8F9E', cursor: 'pointer',
                        fontSize: '20px', padding: '4px 8px', borderRadius: '4px',
                        transition: 'color 150ms',
                    }}
                        onMouseEnter={e => e.target.style.color = '#E8EAF0'}
                        onMouseLeave={e => e.target.style.color = '#8A8F9E'}
                    >✕</button>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>{children}</div>
            </div>
        </div>
    )
}

export const Btn = ({ children, onClick, variant = 'primary', size = 'md', disabled = false, loading = false, style: sx = {} }) => {
    const variants = {
        primary: { background: '#E8A020', color: '#000', border: '1px solid #E8A020' },
        secondary: { background: 'transparent', color: '#E8EAF0', border: '1px solid #2A2D35' },
        danger: { background: 'rgba(192,57,43,0.15)', color: '#C0392B', border: '1px solid #C0392B' },
        success: { background: 'rgba(39,174,96,0.15)', color: '#27AE60', border: '1px solid #27AE60' },
        ghost: { background: 'transparent', color: '#8A8F9E', border: '1px solid transparent' },
    }
    const sizes = { sm: { padding: '4px 10px', fontSize: '12px' }, md: { padding: '8px 16px', fontSize: '13px' }, lg: { padding: '12px 24px', fontSize: '15px' } }
    const v = variants[variant] || variants.primary
    const s = sizes[size] || sizes.md
    return (
        <button
            onClick={onClick}
            disabled={disabled || loading}
            style={{
                background: v.background, color: v.color, border: v.border,
                ...s, borderRadius: '4px', cursor: disabled || loading ? 'not-allowed' : 'pointer',
                fontFamily: 'Bebas Neue, cursive', letterSpacing: '1px',
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                transition: 'all 150ms ease', opacity: disabled ? 0.5 : 1,
                ...sx,
            }}
            onMouseEnter={e => { if (!disabled && !loading) e.currentTarget.style.opacity = '0.82' }}
            onMouseLeave={e => { if (!disabled && !loading) e.currentTarget.style.opacity = '1' }}
        >
            {loading ? <span style={{ display: 'inline-block', width: '12px', height: '12px', border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> : null}
            {children}
        </button>
    )
}

export const FormField = ({ label, error, children }) => (
    <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontFamily: 'Inter Tight', fontSize: '12px', color: '#8A8F9E', marginBottom: '6px', letterSpacing: '0.5px', textTransform: 'uppercase' }}>{label}</label>
        {children}
        {error && <div style={{ fontFamily: 'Inter Tight', fontSize: '11px', color: '#C0392B', marginTop: '4px' }}>{error}</div>}
    </div>
)

export const inputStyle = {
    width: '100%', padding: '10px 14px',
    background: '#0A0C0F', border: '1px solid #2A2D35', borderRadius: '4px',
    color: '#E8EAF0', fontFamily: 'Inter Tight, sans-serif', fontSize: '14px',
    outline: 'none', transition: 'border-color 150ms ease', boxSizing: 'border-box',
}

export const Card = ({ children, style: sx = {} }) => (
    <div style={{
        background: '#1A1D24', border: '1px solid #2A2D35', borderRadius: '4px',
        padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
        ...sx,
    }}>{children}</div>
)

export const SectionTitle = ({ children, style: sx = {} }) => (
    <div style={{
        fontFamily: 'Bebas Neue, cursive', fontSize: '16px', letterSpacing: '2px',
        color: '#E8A020', marginBottom: '16px', ...sx,
    }}>{children}</div>
)

export const Tag = ({ text }) => (
    <span style={{
        fontFamily: 'IBM Plex Mono', fontSize: '11px', color: '#8A8F9E',
        background: '#0A0C0F', border: '1px solid #2A2D35', borderRadius: '3px',
        padding: '2px 6px', display: 'inline-block',
    }}>#{text}</span>
)

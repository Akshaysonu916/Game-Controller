import React, { useRef, useState } from 'react';

interface AnalogStickProps {
    onChange: (x: number, y: number) => void;
    onButtonPress: (active: boolean) => void;
    size?: number;
}

export const AnalogStick: React.FC<AnalogStickProps> = ({ onChange, onButtonPress, size = 130 }) => {
    const [pos, setPos] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const capturedPointerId = useRef<number | null>(null);
    const lastTap = useRef<number>(0);

    const clampToCircle = (dx: number, dy: number, maxR: number) => {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxR) return { x: (dx / dist) * maxR, y: (dy / dist) * maxR };
        return { x: dx, y: dy };
    };

    const handlePointerDown = (e: React.PointerEvent) => {
        e.preventDefault();
        const now = Date.now();
        if (now - lastTap.current < 300) {
            onButtonPress(true);
            if (navigator.vibrate) navigator.vibrate(20);
            setTimeout(() => onButtonPress(false), 100);
        }
        lastTap.current = now;
        capturedPointerId.current = e.pointerId;
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        update(e);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        e.preventDefault();
        if (capturedPointerId.current === e.pointerId) update(e);
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        e.preventDefault();
        if (capturedPointerId.current === e.pointerId) {
            try { (e.currentTarget as Element).releasePointerCapture(e.pointerId); } catch (_) { }
            capturedPointerId.current = null;
            setPos({ x: 0, y: 0 });
            onChange(0, 0);
        }
    };

    const update = (e: React.PointerEvent) => {
        if (!containerRef.current) return;
        const r = containerRef.current.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const maxR = r.width / 2 - 8;
        const clamped = clampToCircle(e.clientX - cx, e.clientY - cy, maxR);
        setPos(clamped);
        onChange(clamped.x / maxR, clamped.y / maxR);
    };

    const thumbSize = size * 0.46;

    return (
        <div
            ref={containerRef}
            style={{
                width: size,
                height: size,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 40% 35%, #2a2a2a, #111)',
                border: '3px solid #222',
                boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.8)',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                touchAction: 'none',
                flexShrink: 0,
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={e => e.preventDefault()}
        >
            {/* Cross-hair guides */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 1, background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />

            {/* Thumb */}
            <div
                style={{
                    position: 'absolute',
                    width: thumbSize,
                    height: thumbSize,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle at 35% 30%, #666, #1a1a1a)',
                    border: '1.5px solid #444',
                    boxShadow: '0 6px 16px rgba(0,0,0,0.9)',
                    transform: `translate(${pos.x}px, ${pos.y}px)`,
                    transition: capturedPointerId.current !== null ? 'none' : 'transform 0.15s ease-out',
                    pointerEvents: 'none',
                }}
            >
                <div style={{
                    position: 'absolute', inset: 6, borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.06)',
                }} />
            </div>
        </div>
    );
};

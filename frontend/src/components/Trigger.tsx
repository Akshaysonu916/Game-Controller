import React from 'react';

interface TriggerProps {
    label: string;
    onChange: (val: number) => void;
}

export const Trigger: React.FC<TriggerProps> = ({ label, onChange }) => {
    const active = React.useRef(false);

    const handleDown = (e: React.PointerEvent) => {
        e.preventDefault();
        if (!active.current) {
            active.current = true;
            if (navigator.vibrate) navigator.vibrate(15);
            onChange(1.0);
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
        }
    };
    const handleUp = (e: React.PointerEvent) => {
        e.preventDefault();
        active.current = false;
        onChange(0.0);
        try { (e.currentTarget as Element).releasePointerCapture(e.pointerId); } catch (_) { }
    };

    return (
        <div
            style={{
                width: 88,
                height: 44,
                borderRadius: '20px 20px 8px 8px',
                background: 'linear-gradient(160deg, #333, #111)',
                borderTop: '4px solid rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: 'inset 0 -3px 8px rgba(255,255,255,0.05), 0 4px 10px rgba(0,0,0,0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'rgba(255,255,255,0.7)',
                fontWeight: 'bold',
                fontSize: 13,
                cursor: 'pointer',
                touchAction: 'none',
                userSelect: 'none',
                letterSpacing: '0.05em',
                flexShrink: 0,
            }}
            onPointerDown={handleDown}
            onPointerUp={handleUp}
            onPointerOut={handleUp}
            onPointerCancel={handleUp}
            onContextMenu={e => e.preventDefault()}
        >
            {label}
        </div>
    );
};

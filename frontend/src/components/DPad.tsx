import React from 'react';

interface DPadProps {
    onChange: (dir: 'up' | 'down' | 'left' | 'right', active: boolean) => void;
}

const DPAD_SIZE = 144;
const ARM_W = 46;
const ARM_H = 54;

export const DPad: React.FC<DPadProps> = ({ onChange }) => {
    const makeHandlers = (dir: 'up' | 'down' | 'left' | 'right') => ({
        onPointerDown: (e: React.PointerEvent) => {
            e.preventDefault();
            if (navigator.vibrate) navigator.vibrate(10);
            onChange(dir, true);
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
        },
        onPointerUp: (e: React.PointerEvent) => { e.preventDefault(); onChange(dir, false); },
        onPointerOut: (e: React.PointerEvent) => { e.preventDefault(); onChange(dir, false); },
        onPointerCancel: (e: React.PointerEvent) => { e.preventDefault(); onChange(dir, false); },
        onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    });

    const armStyle: React.CSSProperties = {
        position: 'absolute',
        background: 'linear-gradient(145deg, #2e2e2e, #1a1a1a)',
        border: '1px solid rgba(255,255,255,0.07)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(255,255,255,0.4)',
        fontSize: 14,
        fontWeight: 'bold',
        cursor: 'pointer',
        touchAction: 'none',
        userSelect: 'none',
        transition: 'background 0.05s',
    };

    return (
        <div style={{ position: 'relative', width: DPAD_SIZE, height: DPAD_SIZE, flexShrink: 0 }}>
            {/* Up */}
            <div {...makeHandlers('up')} style={{ ...armStyle, top: 0, left: (DPAD_SIZE - ARM_W) / 2, width: ARM_W, height: ARM_H, borderRadius: '8px 8px 0 0' }}>▲</div>
            {/* Down */}
            <div {...makeHandlers('down')} style={{ ...armStyle, bottom: 0, left: (DPAD_SIZE - ARM_W) / 2, width: ARM_W, height: ARM_H, borderRadius: '0 0 8px 8px' }}>▼</div>
            {/* Left */}
            <div {...makeHandlers('left')} style={{ ...armStyle, left: 0, top: (DPAD_SIZE - ARM_W) / 2, width: ARM_H, height: ARM_W, borderRadius: '8px 0 0 8px' }}>◀</div>
            {/* Right */}
            <div {...makeHandlers('right')} style={{ ...armStyle, right: 0, top: (DPAD_SIZE - ARM_W) / 2, width: ARM_H, height: ARM_W, borderRadius: '0 8px 8px 0' }}>▶</div>
            {/* Center */}
            <div style={{ position: 'absolute', width: ARM_W, height: ARM_W, background: '#1a1a1a', left: (DPAD_SIZE - ARM_W) / 2, top: (DPAD_SIZE - ARM_W) / 2 }} />
        </div>
    );
};

import React, { useEffect, useState } from 'react';
import { useMapping } from '../context/MappingContext';
import { useControllerNetwork } from '../hooks/useControllerNetwork';

export const Dashboard: React.FC<{ onOpenSettings: () => void }> = ({ onOpenSettings }) => {
    const { mode, setMode } = useMapping();
    const { connected, latency, playerNumber } = useControllerNetwork();
    const [fps, setFps] = useState(60);

    // simple fps counter
    useEffect(() => {
        let frame = 0;
        let lastTime = performance.now();
        const loop = () => {
            const now = performance.now();
            frame++;
            if (now - lastTime >= 1000) {
                setFps(frame);
                frame = 0;
                lastTime = now;
            }
            requestAnimationFrame(loop);
        };
        const id = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(id);
    }, []);

    return (
        <div style={{
            position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', gap: 16, alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '6px 16px', borderRadius: 20, zIndex: 1000,
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)', color: 'white',
            fontSize: 12, fontWeight: 600, userSelect: 'none',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: connected ? '#22c55e' : '#ef4444', boxShadow: connected ? '0 0 8px #22c55e' : '0 0 8px #ef4444' }} />
                <span>P{playerNumber || 1}</span>
            </div>
            <div style={{ width: 1, height: 12, background: 'rgba(255,255,255,0.2)' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: latency && latency < 50 ? '#22c55e' : latency && latency < 100 ? '#eab308' : '#ef4444' }}>
                    {latency || '<10'}ms
                </span>
            </div>
            <div style={{ width: 1, height: 12, background: 'rgba(255,255,255,0.2)' }} />
            <div style={{ color: 'rgba(255,255,255,0.6)' }}>{fps} FPS</div>

            <div style={{ width: 1, height: 12, background: 'rgba(255,255,255,0.2)' }} />
            <button
                onClick={onOpenSettings}
                style={{
                    background: 'none', border: 'none', color: 'white', padding: '4px 8px',
                    fontSize: 16, cursor: 'pointer', transition: '0.2s'
                }}
                title="Settings"
            >
                ⚙
            </button>
            <button
                onClick={() => setMode(mode === 'play' ? 'edit' : 'play')}
                style={{
                    background: mode === 'edit' ? '#ef4444' : 'rgba(255,255,255,0.1)',
                    border: 'none', color: 'white', padding: '4px 12px',
                    borderRadius: 12, fontSize: 11, fontWeight: 'bold', cursor: 'pointer',
                    transition: '0.2s'
                }}
            >
                {mode === 'edit' ? 'SAVE LAYOUT' : 'EDIT'}
            </button>
        </div>
    );
};

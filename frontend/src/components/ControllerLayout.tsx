import React, { useState } from 'react';
import { useControllerNetwork } from '../hooks/useControllerNetwork';
import { ActionButton } from './ActionButton';
import { DPad } from './DPad';
import { AnalogStick } from './AnalogStick';
import { Trigger } from './Trigger';
import { Dashboard } from './Dashboard';
import { DraggableWrapper } from './DraggableWrapper';
import { SettingsPage } from './SettingsPage';

const XBOX_COLORS = {
    a: 'var(--color-a)',
    b: 'var(--color-b)',
    x: 'var(--color-x)',
    y: 'var(--color-y)',
};

export const ControllerLayout: React.FC = () => {
    const { connected, paired, error, pair, updateState } = useControllerNetwork();
    const [code, setCode] = useState('');
    const [settingsOpen, setSettingsOpen] = useState(false);

    if (!paired) {
        return (
            <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                minHeight: '100vh', background: 'linear-gradient(135deg, #0f0f0f, #1a1a1a)', color: 'white',
                fontFamily: 'sans-serif',
            }}>
                <h1 style={{ fontSize: 36, fontWeight: 900, letterSpacing: '0.1em', color: '#107C10', marginBottom: 32, textShadow: '0 0 20px rgba(16,124,16,0.5)' }}>
                    X-VIRTUAL
                </h1>
                <div style={{
                    background: '#1c1c1c', border: '1px solid #333', borderRadius: 20,
                    padding: '32px', width: 300, boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
                }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: connected ? '#22c55e' : '#ef4444', marginBottom: 16 }}>
                        ● Backend: {connected ? 'Connected' : 'Disconnected'}
                    </div>
                    <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>Enter Pairing Code</h2>
                    {error && (
                        <div style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)', padding: '8px 12px', borderRadius: 8, marginBottom: 12, fontSize: 13 }}>
                            {error}
                        </div>
                    )}
                    <input
                        type="text"
                        style={{
                            width: '100%', background: '#111', color: 'white',
                            padding: '12px', border: '1px solid #444', borderRadius: 10,
                            fontFamily: 'monospace', fontSize: 24, textAlign: 'center',
                            letterSpacing: '0.3em', textTransform: 'uppercase',
                            boxSizing: 'border-box', marginBottom: 16,
                            outline: 'none',
                        }}
                        placeholder="XXXXX"
                        value={code}
                        onChange={e => setCode(e.target.value.toUpperCase())}
                        maxLength={6}
                    />
                    <button
                        onClick={() => pair(code)}
                        disabled={!connected || code.length < 3}
                        style={{
                            width: '100%', background: connected && code.length >= 3 ? '#107C10' : '#333',
                            color: 'white', fontWeight: 'bold', padding: '12px', border: 'none',
                            borderRadius: 10, fontSize: 16, cursor: connected ? 'pointer' : 'not-allowed',
                            transition: 'background 0.2s',
                        }}
                    >
                        CONNECT
                    </button>
                </div>
            </div>
        );
    }

    const btn = (key: string) => (active: boolean) => {
        updateState((s: any) => { s.buttons[key] = active; });
    };
    const dpad = (dir: string, active: boolean) => {
        updateState((s: any) => { s.dpad[dir] = active; });
    };
    const stick = (which: 'leftStick' | 'rightStick') => (x: number, y: number) => {
        updateState((s: any) => { s[which] = { x, y }; });
    };
    const trig = (t: 'lt' | 'rt') => (v: number) => {
        updateState((s: any) => { s.triggers[t] = v; });
    };

    return (
        <div style={{
            width: '100vw', height: '100vh', overflow: 'hidden',
            background: 'var(--bg-gradient)',
            display: 'flex', flexDirection: 'column', position: 'relative',
            touchAction: 'none',
            userSelect: 'none',
            WebkitUserSelect: 'none',
        }}>
            {settingsOpen && <SettingsPage onClose={() => setSettingsOpen(false)} />}

            <Dashboard onOpenSettings={() => setSettingsOpen(true)} />

            {/* ===== TOP ROW: Triggers & Bumpers ===== */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '8px 24px 0', gap: 8 }}>
                {/* Left triggers */}
                <DraggableWrapper id="group_left_trig">
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <Trigger label="LT" onChange={trig('lt')} />
                        <div
                            style={{
                                width: 88, height: 38, borderRadius: 999,
                                background: 'linear-gradient(160deg, #2e2e2e, #1a1a1a)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.7)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'rgba(255,255,255,0.7)', fontWeight: 700, fontSize: 13,
                                cursor: 'pointer', touchAction: 'none', userSelect: 'none',
                            }}
                            onPointerDown={(e) => { e.preventDefault(); if (navigator.vibrate) navigator.vibrate(12); btn('lb')(true); (e.currentTarget as Element).setPointerCapture(e.pointerId); }}
                            onPointerUp={() => btn('lb')(false)}
                            onPointerOut={() => btn('lb')(false)}
                            onPointerCancel={() => btn('lb')(false)}
                        >
                            LB
                        </div>
                    </div>
                </DraggableWrapper>

                {/* Center menu buttons */}
                <DraggableWrapper id="group_menu">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 4 }}>
                        <ActionButton label="⧉" onPress={btn('back')} size="small" colorClass="#222" textColor="rgba(255,255,255,0.5)" />
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                            <ActionButton
                                label="⊙"
                                onPress={btn('guide')}
                                size="large"
                                colorClass="#0d3a10"
                                textColor="#107C10"
                                className=""
                            />
                            <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.05em' }}>GUIDE</span>
                        </div>
                        <ActionButton label="≡" onPress={btn('start')} size="small" colorClass="#222" textColor="rgba(255,255,255,0.5)" />
                    </div>
                </DraggableWrapper>

                {/* Right triggers */}
                <DraggableWrapper id="group_right_trig">
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <Trigger label="RT" onChange={trig('rt')} />
                        <div
                            style={{
                                width: 88, height: 38, borderRadius: 999,
                                background: 'linear-gradient(160deg, #2e2e2e, #1a1a1a)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.7)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'rgba(255,255,255,0.7)', fontWeight: 700, fontSize: 13,
                                cursor: 'pointer', touchAction: 'none', userSelect: 'none',
                            }}
                            onPointerDown={(e) => { e.preventDefault(); if (navigator.vibrate) navigator.vibrate(12); btn('rb')(true); (e.currentTarget as Element).setPointerCapture(e.pointerId); }}
                            onPointerUp={() => btn('rb')(false)}
                            onPointerOut={() => btn('rb')(false)}
                            onPointerCancel={() => btn('rb')(false)}
                        >
                            RB
                        </div>
                    </div>
                </DraggableWrapper>
            </div>

            {/* ===== MAIN BODY ===== */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 24px 16px' }}>
                {/* Left side: Left stick + DPad */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
                    <DraggableWrapper id="stick_left"><AnalogStick onChange={stick('leftStick')} onButtonPress={btn('l3')} /></DraggableWrapper>
                    <DraggableWrapper id="dpad"><DPad onChange={dpad} /></DraggableWrapper>
                </div>

                {/* Right side: ABXY + Right stick */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
                    {/* ABXY cluster */}
                    <DraggableWrapper id="group_abxy">
                        <div style={{ position: 'relative', width: 144, height: 144 }}>
                            {/* Y - top */}
                            <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)' }}>
                                <ActionButton label="Y" onPress={btn('y')} colorClass="#3d3000" textColor={XBOX_COLORS.y} />
                            </div>
                            {/* A - bottom */}
                            <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)' }}>
                                <ActionButton label="A" onPress={btn('a')} colorClass="#0a2a0a" textColor={XBOX_COLORS.a} />
                            </div>
                            {/* X - left */}
                            <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)' }}>
                                <ActionButton label="X" onPress={btn('x')} colorClass="#001830" textColor={XBOX_COLORS.x} />
                            </div>
                            {/* B - right */}
                            <div style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)' }}>
                                <ActionButton label="B" onPress={btn('b')} colorClass="#2a0005" textColor={XBOX_COLORS.b} />
                            </div>
                        </div>
                    </DraggableWrapper>

                    <DraggableWrapper id="stick_right">
                        <AnalogStick onChange={stick('rightStick')} onButtonPress={btn('r3')} />
                    </DraggableWrapper>
                </div>
            </div>
        </div>
    );
};

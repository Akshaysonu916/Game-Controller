import React from 'react';
import { useSettings } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';
import { useMapping } from '../context/MappingContext';

export const SettingsPage: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { hapticStrength, setHapticStrength, resetSettings: resetSettingsState } = useSettings();
    const { preset, setPreset, mode: colorMode, setMode: setColorMode } = useTheme();
    const { resetLayout } = useMapping();

    const groupStyle: React.CSSProperties = {
        background: 'rgba(255,255,255,0.05)',
        padding: 16,
        borderRadius: 16,
        marginBottom: 16,
        border: '1px solid rgba(255,255,255,0.1)'
    };

    return (
        <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)',
            color: 'white', zIndex: 99999, overflowY: 'auto',
            padding: '40px 20px', fontFamily: 'sans-serif'
        }}>
            <button
                onClick={onClose}
                style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: 'white', fontSize: 24, cursor: 'pointer' }}
            >
                ✕
            </button>
            <h1 style={{ textAlign: 'center', marginBottom: 32 }}>Settings</h1>

            <div style={{ maxWidth: 500, margin: '0 auto' }}>
                <div style={groupStyle}>
                    <h3 style={{ margin: '0 0 16px' }}>Haptic Feedback</h3>
                    <select
                        value={hapticStrength}
                        onChange={e => setHapticStrength(e.target.value as any)}
                        style={{ width: '100%', padding: 12, background: '#111', color: 'white', border: '1px solid #333', borderRadius: 8 }}
                    >
                        <option value="off">Off</option>
                        <option value="weak">Weak</option>
                        <option value="medium">Medium</option>
                        <option value="strong">Strong</option>
                    </select>
                </div>

                <div style={groupStyle}>
                    <h3 style={{ margin: '0 0 16px' }}>Theme Preset</h3>
                    <select
                        value={preset}
                        onChange={e => setPreset(e.target.value as any)}
                        style={{ width: '100%', padding: 12, background: '#111', color: 'white', border: '1px solid #333', borderRadius: 8 }}
                    >
                        <option value="xbox">Xbox Green</option>
                        <option value="playstation">PlayStation Blue</option>
                        <option value="nintendo">Nintendo Red</option>
                        <option value="neon">Neon</option>
                        <option value="cyberpunk">Cyberpunk</option>
                        <option value="amoled">Amoled Black</option>
                        <option value="glass">Glassmorphism</option>
                    </select>
                </div>

                <div style={groupStyle}>
                    <h3 style={{ margin: '0 0 16px' }}>Color Mode</h3>
                    <select
                        value={colorMode}
                        onChange={e => setColorMode(e.target.value as any)}
                        style={{ width: '100%', padding: 12, background: '#111', color: 'white', border: '1px solid #333', borderRadius: 8 }}
                    >
                        <option value="system">Auto / System</option>
                        <option value="dark">Dark</option>
                        <option value="light">Light</option>
                    </select>
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
                    <button
                        onClick={() => {
                            if (window.confirm("Reset Button Layouts to default?")) resetLayout();
                        }}
                        style={{ flex: 1, padding: 16, background: '#ef4444', color: 'white', border: 'none', borderRadius: 12, fontWeight: 'bold' }}
                    >
                        Reset Layout
                    </button>
                    <button
                        onClick={() => {
                            if (window.confirm("Reset all settings to default?")) resetSettingsState();
                        }}
                        style={{ flex: 1, padding: 16, background: '#333', color: 'white', border: 'none', borderRadius: 12, fontWeight: 'bold' }}
                    >
                        Reset Settings
                    </button>
                </div>
            </div>
        </div>
    );
};

import React, { createContext, useContext, useState, useEffect } from 'react';

export type HapticStrength = 'off' | 'weak' | 'medium' | 'strong';

interface SettingsState {
    hapticStrength: HapticStrength;
    analogSensitivity: number; // 0.1 to 2.0
    deadZone: number; // 0.0 to 1.0
    language: string;
}

interface SettingsContextProps extends SettingsState {
    setHapticStrength: (s: HapticStrength) => void;
    setAnalogSensitivity: (v: number) => void;
    setDeadZone: (v: number) => void;
    resetSettings: () => void;
    triggerHaptic: (patternType?: 'click' | 'heavy' | 'error' | 'success') => void;
}

const defaultSettings: SettingsState = {
    hapticStrength: 'medium',
    analogSensitivity: 1.0,
    deadZone: 0.1,
    language: 'en'
};

const SettingsContext = createContext<SettingsContextProps | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [settings, setSettings] = useState<SettingsState>(() => {
        try {
            const saved = localStorage.getItem('xcontroller_settings');
            return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
        } catch {
            return defaultSettings;
        }
    });

    useEffect(() => {
        localStorage.setItem('xcontroller_settings', JSON.stringify(settings));
    }, [settings]);

    const triggerHaptic = (patternType: 'click' | 'heavy' | 'error' | 'success' = 'click') => {
        if (settings.hapticStrength === 'off' || !('vibrate' in navigator)) return;

        let multiplier = 1;
        if (settings.hapticStrength === 'weak') multiplier = 0.5;
        if (settings.hapticStrength === 'strong') multiplier = 1.5;

        let pattern: number | number[] = 0;
        switch (patternType) {
            case 'click': pattern = 15 * multiplier; break;
            case 'heavy': pattern = 50 * multiplier; break;
            case 'error': pattern = [30 * multiplier, 50, 30 * multiplier, 50, 50 * multiplier]; break;
            case 'success': pattern = [20 * multiplier, 40, 20 * multiplier, 100, 40 * multiplier]; break;
        }

        try {
            navigator.vibrate(pattern);
        } catch (e) {
            console.warn('Vibration API error:', e);
        }
    };

    const value = {
        ...settings,
        setHapticStrength: (s: HapticStrength) => setSettings(p => ({ ...p, hapticStrength: s })),
        setAnalogSensitivity: (v: number) => setSettings(p => ({ ...p, analogSensitivity: v })),
        setDeadZone: (v: number) => setSettings(p => ({ ...p, deadZone: v })),
        resetSettings: () => setSettings(defaultSettings),
        triggerHaptic
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const ctx = useContext(SettingsContext);
    if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
    return ctx;
};

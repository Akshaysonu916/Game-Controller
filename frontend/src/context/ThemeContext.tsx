import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemePreset = 'xbox' | 'playstation' | 'nintendo' | 'neon' | 'cyberpunk' | 'amoled' | 'glass';
export type ColorMode = 'light' | 'dark' | 'system';

interface ThemeState {
    preset: ThemePreset;
    mode: ColorMode;
}

interface ThemeContextProps extends ThemeState {
    setPreset: (preset: ThemePreset) => void;
    setMode: (mode: ColorMode) => void;
}

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<ThemeState>(() => {
        try {
            const saved = localStorage.getItem('xcontroller_theme');
            return saved ? JSON.parse(saved) : { preset: 'xbox', mode: 'system' };
        } catch {
            return { preset: 'xbox', mode: 'system' };
        }
    });

    useEffect(() => {
        localStorage.setItem('xcontroller_theme', JSON.stringify(theme));

        // Update body data-attributes for CSS targeting
        document.documentElement.setAttribute('data-theme', theme.preset);

        // Compute dark mode
        let isDark = theme.mode === 'dark';
        if (theme.mode === 'system') {
            isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        }

        if (isDark || theme.preset === 'amoled') {
            document.documentElement.classList.add('dark');
            document.documentElement.classList.remove('light');
        } else {
            document.documentElement.classList.add('light');
            document.documentElement.classList.remove('dark');
        }
    }, [theme]);

    // Listen to system mode changes if mode is 'system'
    useEffect(() => {
        const listener = (e: MediaQueryListEvent) => {
            if (theme.mode === 'system') {
                if (e.matches) {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                } else {
                    document.documentElement.classList.add('light');
                    document.documentElement.classList.remove('dark');
                }
            }
        };
        const mm = window.matchMedia('(prefers-color-scheme: dark)');
        mm.addEventListener('change', listener);
        return () => mm.removeEventListener('change', listener);
    }, [theme.mode]);

    const value = {
        ...theme,
        setPreset: (preset: ThemePreset) => setTheme(p => ({ ...p, preset })),
        setMode: (mode: ColorMode) => setTheme(p => ({ ...p, mode }))
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
    return ctx;
};

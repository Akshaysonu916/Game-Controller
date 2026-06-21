import React, { createContext, useContext, useState, useEffect } from 'react';

export interface LayoutPosition {
    x: number;
    y: number;
    scale: number;
    opacity: number;
    shape: 'circle' | 'square' | 'rounded';
}

export interface ButtonLayouts {
    [buttonId: string]: LayoutPosition;
}

export interface MappingState {
    layouts: ButtonLayouts;
    mode: 'play' | 'edit'; // 'edit' enables drag & drop, 'play' is normal
}

interface MappingContextProps extends MappingState {
    setButtonLayout: (id: string, layout: Partial<LayoutPosition>) => void;
    setMode: (mode: 'play' | 'edit') => void;
    resetLayout: () => void;
    exportLayout: () => string;
    importLayout: (jsonStr: string) => boolean;
}

const defaultLayouts: ButtonLayouts = {
    // We will populate with default fallback coords later
};

const defaultMappingState: MappingState = {
    layouts: defaultLayouts,
    mode: 'play'
};

const MappingContext = createContext<MappingContextProps | undefined>(undefined);

export const MappingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<MappingState>(() => {
        try {
            const saved = localStorage.getItem('xcontroller_layout');
            if (saved) {
                return { ...defaultMappingState, layouts: JSON.parse(saved) };
            }
        } catch { }
        return defaultMappingState;
    });

    useEffect(() => {
        localStorage.setItem('xcontroller_layout', JSON.stringify(state.layouts));
    }, [state.layouts]);

    const value: MappingContextProps = {
        ...state,
        setMode: (mode) => setState(p => ({ ...p, mode })),
        setButtonLayout: (id, newLayout) => {
            setState(p => {
                const existing = p.layouts[id] || { x: 0, y: 0, scale: 1, opacity: 1, shape: 'circle' };
                return {
                    ...p,
                    layouts: {
                        ...p.layouts,
                        [id]: { ...existing, ...newLayout }
                    }
                };
            });
        },
        resetLayout: () => setState(p => ({ ...p, layouts: defaultLayouts })),
        exportLayout: () => JSON.stringify(state.layouts),
        importLayout: (str) => {
            try {
                const parsed = JSON.parse(str);
                if (typeof parsed === 'object') {
                    setState(p => ({ ...p, layouts: parsed }));
                    return true;
                }
                return false;
            } catch {
                return false;
            }
        }
    };

    return (
        <MappingContext.Provider value={value}>
            {children}
        </MappingContext.Provider>
    );
};

export const useMapping = () => {
    const ctx = useContext(MappingContext);
    if (!ctx) throw new Error('useMapping must be used within MappingProvider');
    return ctx;
};

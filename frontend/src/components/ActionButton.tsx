import React, { useRef } from 'react';

interface ActionButtonProps {
    label: string;
    colorClass?: string;
    textColor?: string;
    onPress: (active: boolean) => void;
    size?: 'normal' | 'small' | 'large';
    className?: string;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
    label,
    colorClass = '#3a3a3a',
    textColor = 'white',
    onPress,
    size = 'normal',
    className = ''
}) => {
    const isPressed = useRef(false);

    const handlePointerDown = (e: React.PointerEvent) => {
        e.preventDefault();
        if (!isPressed.current) {
            isPressed.current = true;
            if (navigator.vibrate) navigator.vibrate(15);
            onPress(true);
            (e.target as Element).setPointerCapture(e.pointerId);
        }
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        e.preventDefault();
        if (isPressed.current) {
            isPressed.current = false;
            onPress(false);
            try { (e.target as Element).releasePointerCapture(e.pointerId); } catch (_) { }
        }
    };

    let diameter = 56;
    let fontSize = 18;
    if (size === 'small') { diameter = 40; fontSize = 12; }
    if (size === 'large') { diameter = 64; fontSize = 24; }

    return (
        <button
            style={{
                width: diameter,
                height: diameter,
                borderRadius: '50%',
                background: `radial-gradient(circle at 35% 35%, ${colorClass}dd, ${colorClass}88)`,
                color: textColor,
                fontSize,
                fontWeight: 'bold',
                border: '1.5px solid rgba(255,255,255,0.15)',
                boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.12), 0 4px 10px rgba(0,0,0,0.8), 0 0 0 1px rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                userSelect: 'none',
                WebkitUserSelect: 'none',
                touchAction: 'none',
                flexShrink: 0,
                transition: 'filter 0.05s, transform 0.05s',
            }}
            className={className}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerOut={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
        >
            {label}
        </button>
    );
};

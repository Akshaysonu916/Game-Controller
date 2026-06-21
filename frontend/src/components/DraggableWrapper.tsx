import React, { useRef, useState, useEffect } from 'react';
import { useMapping } from '../context/MappingContext';

export interface DraggableWrapperProps {
    id: string; // unique mapping ID (e.g., "btn_a", "stick_left")
    children: React.ReactNode;
    defaultX?: number;
    defaultY?: number;
}

export const DraggableWrapper: React.FC<DraggableWrapperProps> = ({ id, children, defaultX = 0, defaultY = 0 }) => {
    const { mode, layouts, setButtonLayout } = useMapping();
    const [isDragging, setIsDragging] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const layout = layouts[id] || { x: defaultX, y: defaultY, scale: 1, opacity: 1, shape: 'circle' };

    const [pos, setPos] = useState({ x: layout.x, y: layout.y });
    const startPos = useRef({ x: 0, y: 0 });
    const startMouse = useRef({ x: 0, y: 0 });

    useEffect(() => {
        setPos({ x: layout.x, y: layout.y });
    }, [layout.x, layout.y]);

    const handlePointerDown = (e: React.PointerEvent) => {
        if (mode !== 'edit') return;
        e.stopPropagation();
        e.preventDefault();
        setIsDragging(true);
        startMouse.current = { x: e.clientX, y: e.clientY };
        startPos.current = { x: pos.x, y: pos.y };
        (e.target as Element).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDragging || mode !== 'edit') return;
        e.preventDefault();
        const dx = e.clientX - startMouse.current.x;
        const dy = e.clientY - startMouse.current.y;
        setPos({ x: startPos.current.x + dx, y: startPos.current.y + dy });
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        if (!isDragging || mode !== 'edit') return;
        setIsDragging(false);

        // Save new layout position to context
        setButtonLayout(id, { x: pos.x, y: pos.y });
        try { (e.target as Element).releasePointerCapture(e.pointerId); } catch (_) { }
    };

    const editStyles: React.CSSProperties = mode === 'edit' ? {
        border: '2px dashed rgba(255,100,100,0.8)',
        backgroundColor: 'rgba(255,100,100,0.1)',
        cursor: 'move',
        zIndex: 9999,
    } : {};

    return (
        <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
                transform: `translate(${pos.x}px, ${pos.y}px) scale(${layout.scale})`,
                opacity: layout.opacity,
                touchAction: mode === 'edit' ? 'none' : 'auto',
                position: 'relative',
                ...editStyles
            }}
        >
            {/* If in edit mode, block descendant pointer events so the wrapper catches the drag */}
            <div style={{ pointerEvents: mode === 'edit' ? 'none' : 'auto', width: '100%', height: '100%' }}>
                {children}
            </div>
        </div>
    );
};

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export interface ControllerState {
    buttons: {
        a: boolean; b: boolean; x: boolean; y: boolean;
        lb: boolean; rb: boolean; start: boolean; back: boolean; guide: boolean;
        l3: boolean; r3: boolean;
    };
    dpad: { up: boolean; down: boolean; left: boolean; right: boolean; };
    leftStick: { x: number; y: number; };
    rightStick: { x: number; y: number; };
    triggers: { lt: number; rt: number; };
}

export function useControllerNetwork() {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [connected, setConnected] = useState(false);
    const [paired, setPaired] = useState(false);
    const [error, setError] = useState('');
    const [latency, setLatency] = useState<number>(0);
    const [playerNumber, setPlayerNumber] = useState<number>(1);

    const stateRef = useRef<ControllerState>({
        buttons: { a: false, b: false, x: false, y: false, lb: false, rb: false, start: false, back: false, guide: false, l3: false, r3: false },
        dpad: { up: false, down: false, left: false, right: false },
        leftStick: { x: 0, y: 0 },
        rightStick: { x: 0, y: 0 },
        triggers: { lt: 0, rt: 0 }
    });

    const lastSendTime = useRef(0);
    const rafRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        // Always connect to the same host that served the frontend, just on port 3000
        // This works on both PC (localhost) and mobile phones (192.168.x.x)
        const url = `http://${window.location.hostname}:3000`;
        const s = io(url, { transports: ['websocket', 'polling'] });
        setSocket(s);

        s.on('connect', () => {
            setConnected(true);
            setError('');
        });

        s.on('disconnect', () => {
            setConnected(false);
            setPaired(false);
        });

        s.on('paired_success', (data: any) => {
            setPaired(true);
            setPlayerNumber(data?.playerNumber || 1);
            setError('');
            startLoop(s);
        });

        s.on('paired_failure', (data) => {
            setError(data.message || 'Failed to pair');
            setPaired(false);
        });

        const pingInterval = setInterval(() => {
            const start = performance.now();
            s.emit('ping', () => {
                setLatency(Math.round(performance.now() - start));
            });
        }, 2000);

        return () => {
            clearInterval(pingInterval);
            s.disconnect();
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    const pair = (code: string) => {
        if (socket && connected) {
            socket.emit('pair_controller', code);
        }
    };

    const startLoop = (s: Socket) => {
        const loop = () => {
            const now = performance.now();
            if (now - lastSendTime.current > 16.6) { // ~60 FPS
                s.emit('controller_state', stateRef.current);
                lastSendTime.current = now;
            }
            rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
    };

    const updateState = (updater: (state: ControllerState) => void) => {
        updater(stateRef.current);
    };

    return { connected, paired, error, pair, updateState, socket, latency, playerNumber };
}

import { Server, Socket } from 'socket.io';
import { activeRooms, createRoom, addControllerToRoom, socketToClient } from './state';

export function generatePairingCode(): string {
    return Math.random().toString(36).substring(2, 7).toUpperCase();
}

export function registerPairingHandlers(io: Server, socket: Socket) {

    socket.on('register_receiver', () => {
        let code = generatePairingCode();
        while (activeRooms.has(code)) {
            code = generatePairingCode();
        }

        createRoom(code, socket.id);
        socket.join(code);
        socket.emit('receiver_registered', { code });
        console.log(`[Pairing] Receiver registered on port: ${code} (Socket: ${socket.id})`);
    });

    socket.on('pair_controller', (code: string) => {
        if (!code) return;
        code = code.toUpperCase();

        if (activeRooms.has(code)) {
            const playerNumber = addControllerToRoom(code, socket.id);

            if (playerNumber !== null) {
                socket.join(code);

                socket.emit('paired_success', { code, playerNumber });
                // Let the receiver know which player connected
                socket.to(code).emit('controller_connected', { playerNumber, id: socket.id });
                console.log(`[Pairing] Controller ${socket.id} joined ${code} as Player ${playerNumber}`);
            } else {
                socket.emit('paired_failure', { message: 'Room is full (max 4 players)' });
            }
        } else {
            socket.emit('paired_failure', { message: 'Invalid pairing code or receiver not active' });
        }
    });

}

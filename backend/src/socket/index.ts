import { Server, Socket } from 'socket.io';
import { registerPairingHandlers } from './pairing.handler';
import { registerControllerHandlers } from './controller.handler';
import { socketToClient, destroyRoom, removeControllerFromRoom, activeRooms } from './state';

export function initializeSockets(io: Server) {
    io.on('connection', (socket: Socket) => {
        console.log(`New connection: ${socket.id}`);

        // Register module-specific handlers
        registerPairingHandlers(io, socket);
        registerControllerHandlers(io, socket);

        socket.on('ping', (cb) => {
            if (typeof cb === 'function') cb();
        });

        socket.on('disconnect', () => {
            console.log(`Disconnected: ${socket.id}`);

            const client = socketToClient.get(socket.id);
            if (!client) return;

            if (client.type === 'receiver') {
                const code = client.code;
                destroyRoom(code);
                io.to(code).emit('receiver_disconnected');
                console.log(`[Disconnect] Receiver left, destroying room: ${code}`);
            } else if (client.type === 'controller') {
                const playerNumber = client.playerNumber;
                const room = removeControllerFromRoom(socket.id);

                if (room) {
                    // Notify receiver that this specific player disconnected
                    io.to(room.receiverSocketId).emit('controller_disconnected', { playerNumber, id: socket.id });
                    console.log(`[Disconnect] Controller Player ${playerNumber} left room: ${client.code}`);
                }
            }
        });
    });
}

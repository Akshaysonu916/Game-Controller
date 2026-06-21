import { Server, Socket } from 'socket.io';
import { socketToClient, activeRooms } from './state';

export function registerControllerHandlers(io: Server, socket: Socket) {

    // Forward state to receiver
    socket.on('controller_state', (data) => {
        const client = socketToClient.get(socket.id);
        if (client && client.type === 'controller' && client.playerNumber) {
            // Append the playerNumber so receiver knows which gamepad to update
            const enrichedData = { ...data, playerNumber: client.playerNumber };
            socket.broadcast.to(client.code).emit('controller_state', enrichedData);
        }
    });

    // Haptic feedback relay from receiver to controller
    socket.on('trigger_haptic', (data: { playerNumber?: number, duration?: number, pattern?: number[] }) => {
        const client = socketToClient.get(socket.id);
        if (client && client.type === 'receiver') {
            const room = activeRooms.get(client.code);
            if (room) {
                if (data.playerNumber) {
                    // Send to specific player
                    const targetSocketId = room.controllers[data.playerNumber];
                    if (targetSocketId) {
                        io.to(targetSocketId).emit('haptic_feedback', data);
                    }
                } else {
                    // Broadcast to all controllers in the room
                    socket.broadcast.to(client.code).emit('haptic_feedback', data);
                }
            }
        }
    });

}

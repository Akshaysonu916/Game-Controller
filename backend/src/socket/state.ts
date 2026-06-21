// src/socket/state.ts

export interface RoomState {
    code: string;
    receiverSocketId: string;
    controllers: {
        [playerNumber: number]: string; // Maps player number (1-4) to controller's socket.id
    };
}

export type ClientType = 'receiver' | 'controller';

export interface ClientConnection {
    socketId: string;
    code: string;
    type: ClientType;
    playerNumber?: number; // Only for 'controller'
}

// Map a 5-char code to the room state
export const activeRooms = new Map<string, RoomState>();

// Map a socket ID to its connection details for fast lookup on disconnect
export const socketToClient = new Map<string, ClientConnection>();

export function createRoom(code: string, receiverSocketId: string): RoomState {
    const room: RoomState = {
        code,
        receiverSocketId,
        controllers: {}
    };
    activeRooms.set(code, room);
    socketToClient.set(receiverSocketId, {
        socketId: receiverSocketId,
        code,
        type: 'receiver'
    });
    return room;
}

export function destroyRoom(code: string) {
    const room = activeRooms.get(code);
    if (!room) return;

    // Cleanup receiver lookup
    socketToClient.delete(room.receiverSocketId);

    // Cleanup controllers lookup
    for (const playerNum of Object.values(room.controllers)) {
        if (playerNum) {
            socketToClient.delete(playerNum);
        }
    }

    activeRooms.delete(code);
}

export function addControllerToRoom(code: string, socketId: string): number | null {
    const room = activeRooms.get(code);
    if (!room) return null;

    // Find first available player slot (1 to 4)
    for (let i = 1; i <= 4; i++) {
        if (!room.controllers[i]) {
            room.controllers[i] = socketId;
            socketToClient.set(socketId, {
                socketId,
                code,
                type: 'controller',
                playerNumber: i
            });
            return i;
        }
    }

    return null; // Room is full
}

export function removeControllerFromRoom(socketId: string): RoomState | null {
    const client = socketToClient.get(socketId);
    if (!client || client.type !== 'controller' || !client.playerNumber) return null;

    const room = activeRooms.get(client.code);
    if (!room) return null;

    delete room.controllers[client.playerNumber];
    socketToClient.delete(socketId);
    return room;
}

import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3000;

// Map pairing code to active receiver socket ID
const activeReceivers = new Map<string, string>();
// Map receiver socket ID to their code for fast cleanup
const receiverToCode = new Map<string, string>();
// Map controller socket ID to the code they are paired with
const controllerToCode = new Map<string, string>();

function generatePairingCode(): string {
  // Generate a random 5-character string
  return Math.random().toString(36).substring(2, 7).toUpperCase();
}

io.on('connection', (socket: Socket) => {
  console.log(`New connection: ${socket.id}`);

  // Receiver registers to generate a pairing code
  socket.on('register_receiver', () => {
    // Generate unique code
    let code = generatePairingCode();
    while (activeReceivers.has(code)) {
      code = generatePairingCode();
    }

    activeReceivers.set(code, socket.id);
    receiverToCode.set(socket.id, code);

    socket.join(code);
    socket.emit('receiver_registered', { code });
    console.log(`Receiver registered with code: ${code} (Socket: ${socket.id})`);
  });

  // Controller attempts to pair with a receiver
  socket.on('pair_controller', (code: string) => {
    if (!code) return;
    code = code.toUpperCase();

    if (activeReceivers.has(code)) {
      socket.join(code);
      controllerToCode.set(socket.id, code);
      socket.emit('paired_success', { code });
      // Notify receiver about the new controller
      socket.to(code).emit('controller_connected');
      console.log(`Controller ${socket.id} paired with code: ${code}`);
    } else {
      socket.emit('paired_failure', { message: 'Invalid pairing code or receiver not active' });
    }
  });

  // Relay real-time controller state to the receiver
  socket.on('controller_state', (data) => {
    const code = controllerToCode.get(socket.id);
    if (code) {
      // Send to the room, excluding sender
      socket.broadcast.to(code).emit('controller_state', data);
    }
  });

  // Haptic feedback relay (receiver -> controller or backend -> controller)
  socket.on('trigger_haptic', (data) => {
    // Example: send haptic vibration command back to the controller
    const code = receiverToCode.get(socket.id);
    if (code) {
      socket.broadcast.to(code).emit('haptic_feedback', data);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Disconnected: ${socket.id}`);

    // Check if it was a receiver
    if (receiverToCode.has(socket.id)) {
      const code = receiverToCode.get(socket.id)!;
      activeReceivers.delete(code);
      receiverToCode.delete(socket.id);
      io.to(code).emit('receiver_disconnected');
      console.log(`Receiver disconnected, destroying code: ${code}`);
    }

    // Check if it was a controller
    if (controllerToCode.has(socket.id)) {
      const code = controllerToCode.get(socket.id)!;
      controllerToCode.delete(socket.id);
      io.to(code).emit('controller_disconnected');
      console.log(`Controller disconnected from code: ${code}`);
    }
  });
});

// Basic health endpoint for debugging
app.get('/health', (req, res) => {
  res.json({ status: 'ok', receivers: activeReceivers.size });
});

httpServer.listen(typeof PORT === 'string' ? parseInt(PORT) : PORT, '0.0.0.0', () => {
  console.log(`Backend WebSocket Server listening on 0.0.0.0:${PORT}`);
});

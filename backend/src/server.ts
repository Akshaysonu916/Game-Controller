import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { initializeSockets } from './socket';
import { activeRooms } from './socket/state';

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

// Initialize modular socket architecture
initializeSockets(io);

// Basic health endpoint for debugging
app.get('/health', (req, res) => {
  res.json({ status: 'ok', receivers: activeRooms.size });
});

httpServer.listen(typeof PORT === 'string' ? parseInt(PORT) : PORT, '0.0.0.0', () => {
  console.log(`Backend WebSocket Server listening on 0.0.0.0:${PORT}`);
});

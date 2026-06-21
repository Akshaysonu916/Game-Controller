# Virtual Game Controller System
A cross-platform Virtual Xbox controller that turns your smartphone into a wireless PC Gamepad with haptics and zero-lag websockets.

## Key Upgrades & Features
- 🚀 **Multiplayer Ready:** Up to 4 players can connect simultaneously via a single pairing code.
- 🎨 **Dynamic Theme Engine:** Switch between Xbox Green, PlayStation Blue, Nintendo Red, Neon, Amoled, and Cyberpunk styles instantly.
- 📐 **Custom Layouts Engine:** Drag, drop, scale, and reorganize all buttons to your preference. Changes are saved locally.
- 📳 **Native Haptics:** Feel every bump and button press with custom vibration intensity settings.
- ⚡ **Real-time Latency Dashboard:** Monitor your exact framerate, ping, and connection state directly from the overlay.

## Folder Structure
- `/frontend`: React/Vite PWA and Capacitor App
- `/backend`: Node.js Express server to handle connections via Socket.IO
- `/receiver`: Python Windows Receiver utilizing ViGEmBus and vgamepad

## Installation & Deployment Guide

### 1. Backend Server
1. Ensure Node.js is installed (v18+).
2. Open a terminal to `/backend`
3. Run `npm install`
4. Run `npm run build`
5. Run `npm start`
The server will now accept connections on port 3000. For production, expose this using a reverse proxy with SSL (required for Mobile Haptics and PWA installation). 

### 2. Controller App (Frontend)
1. Open a terminal to `/frontend`
2. Run `npm install`
3. Run `npm run build`
4. Serve the `dist/` directory via a web server (e.g. Nginx).
5. For best results, secure it via HTTPS. Users can navigate to the URL and "Add to Home Screen" to install it as a PWA, granting fullscreen and locking orientation automatically.

**Mobile Wrappers (Capacitor)**
- You can build native apps using Capacitor.
1. `npx cap sync android`
2. `npx cap open android` (Requires Android Studio)

### 3. Windows PC Receiver
This utility runs on the gaming PC and converts your incoming connection to a physical controller.
1. Install [ViGEmBus](https://github.com/nefarius/ViGEmBus/releases).
2. Open a terminal to `/receiver`.
3. Create a python virtual environment: `python -m venv venv`
4. Activate it: `venv\Scripts\activate`
5. Install dependencies: `pip install -r requirements.txt` (or pip install vgamepad "python-socketio[client]" qrcode colorama requests)
6. Run `python main.py`

When the receiver connects to the backend, it will generate a PAIRING CODE and a QR code. 
Enter the code in your mobile application to pair successfully and begin transmitting inputs at 60Hz.

import socketio
import vgamepad as vg
import qrcode
import time
import sys

# Create socket instance
sio = socketio.Client()

# Initialize Virtual Gamepads for 4 players
gamepads = {}
print("Initializing Virtual Gamepads...")
try:
    for i in range(1, 5):
        gamepads[i] = vg.VX360Gamepad()
        print(f"Virtual Gamepad {i} initialized.")
except Exception as e:
    print(f"Failed to initialize virtual gamepads (ViGEmBus driver might not be installed): {e}")
    sys.exit(1)

@sio.event
def connect():
    print("\nConnected to backend server!")
    sio.emit('register_receiver')

@sio.event
def disconnect():
    print("Disconnected from backend server.")
    for p_num, gp in gamepads.items():
        gp.reset()
        gp.update()

@sio.on('receiver_registered')
def on_registered(data):
    code = data.get('code')
    print("\n==============================================")
    print(f" PAIRING CODE: {code}")
    print("==============================================\n")
    
    try:
        qr = qrcode.QRCode(version=1, box_size=10, border=2)
        qr.add_data(code)
        qr.make(fit=True)
        qr.print_ascii()
    except Exception as e:
        print(f"Failed to generate QR: {e}")
    
    print("Enter this code in the Controller App.")

@sio.on('controller_connected')
def on_controller_connected(data):
    player_num = data.get('playerNumber', 1)
    sid = data.get('id', 'Unknown')
    print(f"\n[SUCCESS] Controller Connected! Player {player_num} (Socket: {sid})\n")

@sio.on('controller_disconnected')
def on_controller_disconnected(data):
    player_num = data.get('playerNumber', 1)
    print(f"\n[WARNING] Player {player_num} disconnected. Resetting their controller.\n")
    if player_num in gamepads:
        gp = gamepads[player_num]
        gp.reset()
        gp.update()

@sio.on('controller_state')
def on_state(data):
    player_num = data.get('playerNumber', 1)
    gamepad = gamepads.get(player_num)
    
    if not gamepad:
        return
        
    try:
        # Buttons
        btns = data.get('buttons', {})
        if btns.get('a'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_A)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_A)
            
        if btns.get('b'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_B)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_B)
            
        if btns.get('x'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_X)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_X)
            
        if btns.get('y'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_Y)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_Y)
            
        if btns.get('lb'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_LEFT_SHOULDER)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_LEFT_SHOULDER)
            
        if btns.get('rb'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_RIGHT_SHOULDER)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_RIGHT_SHOULDER)
            
        if btns.get('start'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_START)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_START)
            
        if btns.get('back'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_BACK)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_BACK)
            
        if btns.get('guide'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_GUIDE)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_GUIDE)
            
        if btns.get('l3'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_LEFT_THUMB)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_LEFT_THUMB)
            
        if btns.get('r3'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_RIGHT_THUMB)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_RIGHT_THUMB)

        # Triggers (0.0 to 1.0)
        trigs = data.get('triggers', {})
        gamepad.left_trigger_float(value_float=float(trigs.get('lt', 0)))
        gamepad.right_trigger_float(value_float=float(trigs.get('rt', 0)))
        
        # DPad
        dpad = data.get('dpad', {})
        if dpad.get('up'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_UP)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_UP)
            
        if dpad.get('down'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_DOWN)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_DOWN)
            
        if dpad.get('left'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_LEFT)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_LEFT)
            
        if dpad.get('right'): gamepad.press_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_RIGHT)
        else: gamepad.release_button(button=vg.XUSB_BUTTON.XUSB_GAMEPAD_DPAD_RIGHT)

        # Analog Sticks (-1.0 to 1.0)
        ls = data.get('leftStick', {})
        gamepad.left_joystick_float(x_value_float=float(ls.get('x', 0)), y_value_float=float(-ls.get('y', 0)))
        
        rs = data.get('rightStick', {})
        gamepad.right_joystick_float(x_value_float=float(rs.get('x', 0)), y_value_float=float(-rs.get('y', 0)))

        # Update controller
        gamepad.update()
        
    except Exception as e:
        pass # Ignore errors from bad data

def main():
    print("Starting Virtual Game Controller Receiver...")
    server_url = 'http://localhost:3000'
    
    try:
        print(f"Connecting to {server_url}...")
        sio.connect(server_url)
        sio.wait()
    except Exception as e:
        print(f"Connection error: {e}")
        time.sleep(3)

if __name__ == '__main__':
    main()

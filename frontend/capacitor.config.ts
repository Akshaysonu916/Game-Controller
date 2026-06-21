import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.xvirtual.app',
    appName: 'X-Virtual',
    webDir: 'dist',
    plugins: {
        Haptics: {
            // Haptic preferences can go here if using native haptic engine
        }
    }
};

export default config;

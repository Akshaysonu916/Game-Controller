import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.virtualcontroller.app',
    appName: 'Virtual Controller',
    webDir: 'dist',
    bundledWebRuntime: false,
    server: {
        // Allows direct http access to dev server or local backend
        cleartext: true
    }
};

export default config;

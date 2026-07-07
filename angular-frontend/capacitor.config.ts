import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.plantai.app',
  appName: 'PlantAI',
  webDir: 'dist/angular-frontend/browser',
  server: {
    androidScheme: 'https'
  }
};

export default config;

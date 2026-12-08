import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.forma.workout',
  appName: 'Forma',
  webDir: 'dist',
  android: {
    backgroundColor: '#F8FAFC',
    allowMixedContent: false,
  },
  ios: {
    backgroundColor: '#F8FAFC',
    contentInset: 'always',
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'native',
      style: 'LIGHT',
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'LIGHT',
    },
  },
};

export default config;

import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'today-zero-won',
  brand: {
    displayName: '오늘도 무지출',
    primaryColor: '#FF6B9D',
    icon: './assets/icon-600x600.png',
  },
  permissions: [],
  navigationBar: {
    withBackButton: true,
    withHomeButton: true,
  },
  web: {
    port: 8080,
    commands: {
      dev: 'vite',
      build: 'vite build',
    },
  },
});

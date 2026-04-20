import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'today-zero-won',
  brand: {
    displayName: '오늘도 무지출',
    primaryColor: '#F29A9E',
    icon: 'https://static.toss.im/appsintoss/25943/f536a0fa-e16e-4573-b9b5-155715e59b19.png',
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

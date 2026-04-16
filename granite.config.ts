import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'today-no-spend',
  brand: {
    displayName: '오늘도 무지출',
    primaryColor: '#FF6B9D',
    icon: './assets/icon-600x600.png',
    bridgeColorMode: 'basic',
  },
  navigationBar: {
    withBackButton: true,
    withHomeButton: true,
  },
  scheme: 'today-no-spend',
  permissions: [],
  plugins: [],
});

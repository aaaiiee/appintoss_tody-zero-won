/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  readonly VITE_REWARDED_AD_GROUP_ID?: string;
  readonly VITE_BANNER_AD_TEXT_ID?: string;
  readonly VITE_BANNER_AD_IMAGE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

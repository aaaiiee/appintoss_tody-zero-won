export const BANNER_AD_TEST_LIST = 'ait-ad-test-banner-id';
export const BANNER_AD_TEST_FEED = 'ait-ad-test-native-image-id';

export const BANNER_AD_PROD_TEXT =
  import.meta.env.VITE_BANNER_AD_TEXT_ID ?? BANNER_AD_TEST_LIST;
export const BANNER_AD_PROD_IMAGE =
  import.meta.env.VITE_BANNER_AD_IMAGE_ID ?? BANNER_AD_TEST_FEED;

export const getBannerAdGroupId = (variant: 'text' | 'image' = 'text') => {
  if (import.meta.env.DEV) {
    return variant === 'text' ? BANNER_AD_TEST_LIST : BANNER_AD_TEST_FEED;
  }
  return variant === 'text' ? BANNER_AD_PROD_TEXT : BANNER_AD_PROD_IMAGE;
};

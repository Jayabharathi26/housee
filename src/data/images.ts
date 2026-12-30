import { ImageSourcePropType } from 'react-native';

export const BrandImages = {
  icon: require('../../assets/images/housee-icon.jpg'),
  onboarding1: require('../../assets/images/onboarding-1.jpg'),
  onboarding2: require('../../assets/images/onboarding-2.jpg'),
  onboarding3: require('../../assets/images/onboarding-3.jpg'),
};

export const PropertyAssetMap: Record<string, ImageSourcePropType> = {
  'chennai-apt': require('../../assets/images/properties/chennai-apt.jpg'),
  'chennai-villa': require('../../assets/images/properties/chennai-villa.jpg'),
  'chennai-pg': require('../../assets/images/properties/chennai-pg.jpg'),
  'coimbatore-house': require('../../assets/images/properties/coimbatore-house.jpg'),
  'coimbatore-1bhk': require('../../assets/images/properties/coimbatore-1bhk.jpg'),
  'bengaluru-villa': require('../../assets/images/properties/bengaluru-villa.jpg'),
  'bengaluru-2bhk': require('../../assets/images/properties/bengaluru-2bhk.jpg'),
  'hyderabad-apt': require('../../assets/images/properties/hyderabad-apt.jpg'),
  'hyderabad-house': require('../../assets/images/properties/hyderabad-house.jpg'),
  'mumbai-studio': require('../../assets/images/properties/mumbai-studio.jpg'),
  'mumbai-2bhk': require('../../assets/images/properties/mumbai-2bhk.jpg'),
  'pune-kitchen-apt': require('../../assets/images/properties/pune-kitchen-apt.jpg'),
  'velachery-ext': require('../../assets/images/onboarding-1.jpg'),
  'koramangala-living': require('../../assets/images/onboarding-3.jpg'),
};

export const GALLERY_SAMPLE_KEYS = Object.keys(PropertyAssetMap);

export function resolveImageSource(keyOrUri?: string): ImageSourcePropType {
  if (!keyOrUri) return PropertyAssetMap['chennai-apt'];
  if (PropertyAssetMap[keyOrUri]) return PropertyAssetMap[keyOrUri];
  return { uri: keyOrUri };
}

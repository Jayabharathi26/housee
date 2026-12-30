import { Image, StyleSheet, Text, View } from 'react-native';

import { BrandImages } from '@/data/images';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
  showTagline?: boolean;
}

export function BrandLogo({ size = 'md', light = false, showTagline = false }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 68 : 44;
  const wordSize = size === 'sm' ? 18 : size === 'lg' ? 32 : 22;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconFrame,
          {
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize * 0.28,
            borderColor: light ? 'rgba(216,190,145,0.45)' : 'rgba(23,76,69,0.12)',
          },
        ]}>
        <Image source={BrandImages.icon} style={styles.iconImg} resizeMode="cover" />
      </View>
      <Text
        style={[
          styles.wordmark,
          {
            fontSize: wordSize,
            color: light ? Colors.white : Colors.primary,
          },
        ]}>
        HOUSEE
      </Text>
      {showTagline ? (
        <Text style={[styles.tagline, { color: light ? 'rgba(248,248,245,0.82)' : Colors.textSecondary }]}>
          Find a place to call home.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  iconFrame: {
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: Colors.primary,
  },
  iconImg: {
    width: '100%',
    height: '100%',
  },
  wordmark: {
    fontFamily: Typography.headingExtraBold,
    letterSpacing: 3.2,
    marginTop: 2,
  },
  tagline: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13.5,
    letterSpacing: 0.3,
  },
});

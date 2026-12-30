import { Platform, ViewStyle } from 'react-native';

export const Colors = {
  // Brand Palette
  primary: '#174C45',       // Deep Teal
  primaryDark: '#103A35',   // Dark Teal (for subtle gradients & pressed states)
  primarySoft: '#E6EFED',   // Very soft teal tint for selected surfaces
  secondary: '#A9B9A5',     // Sage Green
  secondarySoft: '#EDF1EC', // Soft sage surface
  accent: '#D8BE91',        // Warm Champagne
  accentSoft: '#F6EFE2',    // Subtle champagne tint

  // Neutrals
  background: '#F8F8F5',    // Main off-white background
  card: '#FFFFFF',          // Card / Input / Bottom sheet background
  surfaceAlt: '#F1F2EE',    // Subtle recessed field surface
  textPrimary: '#202A27',   // Primary text
  textSecondary: '#737D78', // Secondary text
  textMuted: '#9AA39E',     // Placeholder / helper text
  border: '#E7EAE5',        // Hairlines & borders
  borderStrong: '#D2D8CF',  // Active input border

  // Semantic
  success: '#26845B',
  successSoft: '#E8F4EE',
  warning: '#D89B42',
  warningSoft: '#FBF3E4',
  error: '#D9534F',
  errorSoft: '#FBECEB',
  info: '#5484B8',
  infoSoft: '#EBF2F9',

  // Overlays & Specials
  white: '#FFFFFF',
  black: '#111614',
  scrim: 'rgba(16, 26, 23, 0.52)',
  glassWhite: 'rgba(255, 255, 255, 0.92)',
  glassDark: 'rgba(16, 58, 53, 0.72)',
} as const;

export const Gradients = {
  brand: ['#174C45', '#103A35'] as const,
  heroOverlay: ['rgba(16, 26, 23, 0.04)', 'rgba(16, 26, 23, 0.68)'] as const,
  cardScrim: ['rgba(16, 26, 23, 0)', 'rgba(16, 26, 23, 0.58)'] as const,
};

export const Typography = {
  // Loaded via @expo-google-fonts/manrope & @expo-google-fonts/inter
  headingBold: 'Manrope_700Bold',
  headingSemiBold: 'Manrope_600SemiBold',
  headingExtraBold: 'Manrope_800ExtraBold',
  bodyRegular: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

export const FontSize = {
  display: 30,
  h1: 26,
  h2: 21,
  h3: 18,
  cardTitle: 16,
  body: 15,
  bodySm: 14,
  caption: 12.5,
  micro: 11,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  card: 16,
  lg: 18,
  xl: 22,
  sheet: 24,
  pill: 999,
} as const;

export const Shadows: Record<'soft' | 'card' | 'floating' | 'none', ViewStyle> = {
  none: {},
  soft: Platform.select({
    ios: {
      shadowColor: '#174C45',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
    },
    android: { elevation: 2 },
    web: {
      boxShadow: '0px 2px 10px rgba(23, 76, 69, 0.06)',
    } as ViewStyle,
    default: {},
  }) as ViewStyle,
  card: Platform.select({
    ios: {
      shadowColor: '#103A35',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
    android: { elevation: 4 },
    web: {
      boxShadow: '0px 6px 20px rgba(16, 58, 53, 0.07)',
    } as ViewStyle,
    default: {},
  }) as ViewStyle,
  floating: Platform.select({
    ios: {
      shadowColor: '#103A35',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
    android: { elevation: 8 },
    web: {
      boxShadow: '0px 10px 28px rgba(16, 58, 53, 0.14)',
    } as ViewStyle,
    default: {},
  }) as ViewStyle,
};

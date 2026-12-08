// Apple-style design tokens (iOS system colours, grouped backgrounds).
// Token names are unchanged so every screen keeps working as before;
// only the values changed.

export const lightTheme = {
  colors: {
    primary: '#007AFF',
    primaryDark: '#0062CC',
    onPrimary: '#ffffff',
    primaryContainer: '#E3F0FF',
    onPrimaryContainer: '#004A99',
    secondary: '#34C759',
    onSecondary: '#ffffff',
    secondaryContainer: '#E2F7E8',
    onSecondaryContainer: '#14632B',
    tertiary: '#FF3B30',
    onTertiary: '#ffffff',
    tertiaryContainer: '#FFE9E8',
    onTertiaryContainer: '#8F1D16',
    error: '#FF3B30',
    onError: '#ffffff',
    errorContainer: '#FFE9E8',
    onErrorContainer: '#8F1D16',
    background: '#F2F2F7',
    onBackground: '#000000',
    surface: '#FFFFFF',
    onSurface: '#000000',
    surfaceVariant: '#E9E9EE',
    onSurfaceVariant: 'rgba(60, 60, 67, 0.6)',
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: '#FFFFFF',
    surfaceContainer: '#E9E9EE',
    surfaceContainerHigh: '#DCDCE2',
    surfaceContainerHighest: '#C7C7CC',
    outline: 'rgba(60, 60, 67, 0.29)',
    outlineVariant: 'rgba(60, 60, 67, 0.14)',
  }
};

export const darkTheme = {
  colors: {
    primary: '#0A84FF',
    primaryDark: '#0060DF',
    onPrimary: '#ffffff',
    primaryContainer: '#12365E',
    onPrimaryContainer: '#B9D9FF',
    secondary: '#30D158',
    onSecondary: '#ffffff',
    secondaryContainer: '#14401F',
    onSecondaryContainer: '#A9E8B8',
    tertiary: '#FF453A',
    onTertiary: '#ffffff',
    tertiaryContainer: '#4A1712',
    onTertiaryContainer: '#FFC9C4',
    error: '#FF453A',
    onError: '#ffffff',
    errorContainer: '#4A1712',
    onErrorContainer: '#FFC9C4',
    background: '#000000',
    onBackground: '#ffffff',
    surface: '#1C1C1E',
    onSurface: '#ffffff',
    surfaceVariant: '#2C2C2E',
    onSurfaceVariant: 'rgba(235, 235, 245, 0.6)',
    surfaceContainerLowest: '#1C1C1E',
    surfaceContainerLow: '#1C1C1E',
    surfaceContainer: '#2C2C2E',
    surfaceContainerHigh: '#3A3A3C',
    surfaceContainerHighest: '#48484A',
    outline: 'rgba(84, 84, 88, 0.65)',
    outlineVariant: 'rgba(84, 84, 88, 0.4)',
  }
};

export const typography = {
  displayMetric: { fontSize: 48, fontWeight: '700', lineHeight: 56, letterSpacing: -1 },
  headlineLg: { fontSize: 34, fontWeight: '700', lineHeight: 41, letterSpacing: -0.4 },
  headlineLgMobile: { fontSize: 28, fontWeight: '700', lineHeight: 34, letterSpacing: -0.3 },
  titleMd: { fontSize: 17, fontWeight: '600', lineHeight: 22 },
  bodyMd: { fontSize: 17, fontWeight: '400', lineHeight: 22 },
  labelSm: { fontSize: 13, fontWeight: '500', lineHeight: 18 },
};

export const spacing = {
  xs: 4,
  sm: 12,
  base: 8,
  md: 24,
  lg: 40,
  xl: 64,
  gutter: 24,
  marginMobile: 16,
  marginDesktop: 48,
};

export const shape = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 26,
  full: 9999,
};

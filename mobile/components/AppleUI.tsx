import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { Text } from '@/components/Text';
import { useThemeContext } from '../context/ThemeContext';

// Shared Apple-style building blocks (presentation only).

export const TILE_COLORS = ['#0A84FF', '#BF5AF2', '#FF9F0A', '#30D158', '#FF453A', '#64D2FF', '#5E5CE6', '#FF6482'];

export function tileColor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return TILE_COLORS[h % TILE_COLORS.length];
}

export function AttendanceRing({ percentage, size = 116, color }: { percentage: number; size?: number; color?: string }) {
  const { theme } = useThemeContext();
  const stroke = 13;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, percentage || 0));
  const ringColor = color || (pct >= 75 ? theme.colors.secondary : '#FF9F0A');
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={ringColor} strokeOpacity={0.18} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={ringColor}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * pct) / 100}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ fontSize: 29, fontWeight: '700', letterSpacing: -0.5, color: theme.colors.onSurface }}>{pct}%</Text>
        <Text style={{ fontSize: 12, fontWeight: '500', color: theme.colors.onSurfaceVariant }}>Attendance</Text>
      </View>
    </View>
  );
}

export function StatusMark({ status, size = 24 }: { status: string; size?: number }) {
  const { theme } = useThemeContext();
  if (status === 'present') {
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialIcons name="check" size={size * 0.66} color="#fff" />
      </View>
    );
  }
  if (status === 'absent' || status === 'cancelled') {
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.error, alignItems: 'center', justifyContent: 'center' }}>
        <MaterialIcons name="close" size={size * 0.66} color="#fff" />
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.8, borderColor: theme.colors.outline }} />
  );
}

export function Chevron() {
  const { theme } = useThemeContext();
  return <MaterialIcons name="chevron-right" size={22} color={theme.colors.outline} />;
}

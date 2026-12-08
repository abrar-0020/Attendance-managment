import { TopTabs as SwipeTabs } from 'expo-router/js-top-tabs';
import { MaterialIcons } from '@expo/vector-icons';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useThemeContext } from '../../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_WIDTH = 68;
const BAR_PADDING = 7;
const ICONS: Record<string, any> = {
  index: 'home',
  stats: 'bar-chart',
  calendar: 'calendar-today',
  settings: 'settings',
};

// Instagram-style floating glass capsule: centred, icons only, selected
// bubble slides with the swipe. Same routes/handlers as before.
function FloatingTabBar({ state, descriptors, navigation, position }: any) {
  const { theme, isDark } = useThemeContext();
  const insets = useSafeAreaInsets();

  const bubbleX = position.interpolate({
    inputRange: state.routes.map((_: any, i: number) => i),
    outputRange: state.routes.map((_: any, i: number) => i * TAB_WIDTH),
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.wrap, { bottom: insets.bottom + 18 }]} pointerEvents="box-none">
      <View
        style={[
          styles.capsule,
          {
            backgroundColor: isDark ? 'rgba(44,44,46,0.72)' : 'rgba(255,255,255,0.72)',
            borderColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.08)',
          },
        ]}
      >
        <View style={[styles.rim, { backgroundColor: isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.9)' }]} />
        <Animated.View
          style={[
            styles.bubble,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.07)',
              transform: [{ translateX: bubbleX }],
            },
          ]}
        />
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };
          const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });
          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel || options.title}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tab}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name={ICONS[route.name] || 'circle'}
                size={27}
                color={focused ? theme.colors.onSurface : theme.colors.onSurfaceVariant}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <SwipeTabs
      tabBarPosition="bottom"
      tabBar={(props: any) => <FloatingTabBar {...props} />}
      screenOptions={{
        swipeEnabled: true,
      }}>
      <SwipeTabs.Screen name="index" options={{ title: 'Home' }} />
      <SwipeTabs.Screen name="stats" options={{ title: 'Analytics' }} />
      <SwipeTabs.Screen name="calendar" options={{ title: 'Attendance' }} />
      <SwipeTabs.Screen name="settings" options={{ title: 'Settings' }} />
    </SwipeTabs>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  capsule: {
    flexDirection: 'row',
    padding: BAR_PADDING,
    borderRadius: 999,
    borderWidth: 0.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.45,
    shadowRadius: 30,
    elevation: 16,
  },
  rim: {
    position: 'absolute',
    top: 1,
    left: 28,
    right: 28,
    height: 1,
    borderRadius: 1,
  },
  bubble: {
    position: 'absolute',
    top: BAR_PADDING,
    bottom: BAR_PADDING,
    left: BAR_PADDING,
    width: TAB_WIDTH,
    borderRadius: 999,
  },
  tab: {
    width: TAB_WIDTH,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

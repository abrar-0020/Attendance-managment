import React, { useState, useCallback } from 'react';
import { haptics } from '../../utils/haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { Text } from '@/components/Text';
import { MaterialIcons } from '@expo/vector-icons';
import { storage } from '../../services/storage';
import { useRouter, useFocusEffect } from 'expo-router';
import { useThemeContext } from '../../context/ThemeContext';
import { AnimatedFadeIn } from '../../components/AnimatedFadeIn';
import { Chevron } from '../../components/AppleUI';

export default function SettingsView() {
  const router = useRouter();
  const { theme, isDark, toggleTheme } = useThemeContext();
  const styles = makeStyles(theme, isDark);
  
  const [profile, setProfile] = useState<any>({});
  const [notifPrefs, setNotifPrefs] = useState<any>({ notifications: true });

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const p = (await storage.getProfile()) || {};
    setProfile(p);
  };

  const handleToggleTheme = async (val: boolean) => {
    await haptics.selection();
    toggleTheme(val);
  };

  const clearAllData = () => {
    haptics.warning();
    Alert.alert(
      "Logout",
      "Are you sure you want to log out and clear all data?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: "destructive", 
          onPress: async () => {
            await storage.clearAll();
            loadData();
          }
        }
      ]
    );
  };


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
      <AnimatedFadeIn delay={0}>
        <Text style={styles.pageKicker}>AttendMe</Text>
        <Text style={styles.pageTitle}>Settings</Text>
      </AnimatedFadeIn>
        
      <AnimatedFadeIn delay={50}>
        <View style={styles.profileHero}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(profile.name || 'S').charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile.name || 'Student'}</Text>
            </View>
            <Chevron />
          </View>
        </View>
      </AnimatedFadeIn>

      <AnimatedFadeIn delay={100}>
        <View style={styles.settingsGroup}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          
          <View style={styles.cardGroup}>
            <TouchableOpacity style={styles.settingRow} onPress={() => { haptics.selection(); router.push('/settings-modals/linways-sync'); }}>
              <View style={[styles.iconBox, { backgroundColor: '#0A84FF' }]}>
                <MaterialIcons name="sync" size={18} color="#fff" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Linways Auto-Sync</Text>
              </View>
              <Chevron />
            </TouchableOpacity>
            
            <View style={styles.divider} />

            <TouchableOpacity style={styles.settingRow} onPress={() => { haptics.selection(); router.push('/settings-modals/manage-classes'); }}>
              <View style={[styles.iconBox, { backgroundColor: '#BF5AF2' }]}>
                <MaterialIcons name="class" size={18} color="#fff" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Manage Timetable</Text>
              </View>
              <Chevron />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.settingRow} onPress={() => { haptics.selection(); router.push('/settings-modals/privacy-policy'); }}>
              <View style={[styles.iconBox, { backgroundColor: '#636366' }]}>
                <MaterialIcons name="lock-outline" size={18} color="#fff" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Privacy & Security</Text>
              </View>
              <Chevron />
            </TouchableOpacity>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={[styles.iconBox, { backgroundColor: '#FF453A' }]}>
                <MaterialIcons name="notifications-none" size={18} color="#fff" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Notifications</Text>
              </View>
              <Switch 
                value={notifPrefs.notifications}
                onValueChange={(v) => setNotifPrefs({notifications: v})}
                trackColor={{ true: theme.colors.secondary, false: isDark ? theme.colors.surfaceContainerHighest : '#e5e7eb' }}
                thumbColor="white"
                style={{ transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] }}
              />
            </View>
          </View>
        </View>
      </AnimatedFadeIn>
      <AnimatedFadeIn delay={150}>
        <View style={styles.settingsGroup}>
          <Text style={styles.sectionTitle}>PREFERENCES</Text>
          
          <View style={styles.cardGroup}>
            
            <View style={styles.settingRow}>
              <View style={[styles.iconBox, { backgroundColor: '#5E5CE6' }]}>
                <MaterialIcons name="dark-mode" size={18} color="#fff" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Dark Mode</Text>
              </View>
              <Switch 
                value={isDark}
                onValueChange={handleToggleTheme}
                trackColor={{ true: theme.colors.secondary, false: isDark ? theme.colors.surfaceContainerHighest : '#e5e7eb' }}
                thumbColor="white"
                style={{ transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] }}
              />
            </View>
          </View>
        </View>
      </AnimatedFadeIn>
        
      <AnimatedFadeIn delay={200}>
        <View style={styles.settingsGroup}>
          <Text style={styles.sectionTitle}>SUPPORT</Text>
          
          <View style={styles.cardGroup}>
            
            <TouchableOpacity style={styles.settingRow} onPress={() => { haptics.selection(); router.push('/settings-modals/about-app'); }}>
              <View style={[styles.iconBox, { backgroundColor: '#8E8E93' }]}>
                <MaterialIcons name="info-outline" size={18} color="#fff" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>About App</Text>
                <Text style={styles.settingDesc}>Version 2.1.1</Text>
              </View>
              <Chevron />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={clearAllData} activeOpacity={0.85}>
          <Text style={styles.logoutBtnText}>Log Out</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>AttendMe 2.1.1</Text>
      </AnimatedFadeIn>

      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (theme: any, isDark: boolean) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 120 },
  pageKicker: { fontSize: 15, fontWeight: '500', color: theme.colors.onSurfaceVariant },
  pageTitle: { fontSize: 34, fontWeight: '700', letterSpacing: -0.4, color: theme.colors.onSurface, marginTop: 2 },
  profileHero: {
    backgroundColor: theme.colors.surface,
    borderRadius: 26,
    padding: 16,
    marginTop: 18,
    marginBottom: 8,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: '#5E5CE6',
    justifyContent: 'center', alignItems: 'center',
    marginRight: 14,
  },
  avatarText: { fontSize: 24, fontWeight: '600', color: '#fff' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 20, fontWeight: '600', color: theme.colors.onSurface },
  settingsGroup: { marginTop: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '500', color: theme.colors.onSurfaceVariant, textTransform: 'uppercase', letterSpacing: 0.3, marginBottom: 8, marginLeft: 16 },
  cardGroup: {
    backgroundColor: theme.colors.surface,
    borderRadius: 26,
    overflow: 'hidden',
  },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.outline, marginLeft: 76 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, minHeight: 56 },
  iconBox: { width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  settingText: { flex: 1, marginLeft: 14, marginRight: 12 },
  settingTitle: { fontSize: 16, color: theme.colors.onSurface },
  settingDesc: { fontSize: 13, color: theme.colors.onSurfaceVariant, marginTop: 1 },
  logoutBtn: { alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surface, paddingVertical: 16, borderRadius: 26, marginTop: 24 },
  logoutBtnText: { color: theme.colors.error, fontSize: 17 },
  versionText: { textAlign: 'center', fontSize: 13, color: theme.colors.onSurfaceVariant, marginTop: 18 },
});

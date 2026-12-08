import React, { useState, useEffect, useCallback } from 'react';
import { haptics } from '../../utils/haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, TouchableOpacity, FlatList, Dimensions, ToastAndroid } from 'react-native';
import { Text } from '@/components/Text';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from '@/components/LinearGradient';
import { useRouter, useFocusEffect } from 'expo-router';

import { storage } from '../../services/storage';
import { timetableService } from '../../services/timetable';
import { linwaysSync } from '../../services/linwaysSync';
import { dateUtils } from '../../utils/dateUtils';
import { useThemeContext } from '../../context/ThemeContext';
import { notificationService } from '../../services/notifications';
import { refreshWidget } from '../../utils/widgetRefresh';
import { AnimatedFadeIn } from '../../components/AnimatedFadeIn';
import { AttendanceRing, Chevron } from '../../components/AppleUI';

const { width } = Dimensions.get('window');

let hasSyncedThisSession = false;

export default function HomeView() {
  const { theme, isDark } = useThemeContext();
  const styles = makeStyles(theme);
  const router = useRouter();

  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);
  const [profile, setProfile] = useState<any>({ name: 'Student' });
  const [overall, setOverall] = useState({ attended: 0, total: 0, bunksLeft: 0, percentage: 0 });
  const [nextClass, setNextClass] = useState<any>(null);
  const [recentRecords, setRecentRecords] = useState<any[]>([]);

  // Check on first mount only if Linways is configured
  useEffect(() => {
    linwaysSync.isConfigured().then(configured => {
      setIsConfigured(configured);
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {

    const cfg = await linwaysSync.getConfig();
    if (cfg && cfg.autoSync !== false && !hasSyncedThisSession) {
      hasSyncedThisSession = true;
      linwaysSync.sync().then(async () => {
        const p = await storage.getProfile() || { name: 'Student' };
        setProfile(p);
        await computeStats();
        await findNextClass();
      }).catch(() => {
        ToastAndroid.show('Linways sync failed', ToastAndroid.SHORT);
        hasSyncedThisSession = false;
      });
    }

    const p = await storage.getProfile() || { name: 'Student' };
    setProfile(p);
    await computeStats();
    await findNextClass();
    await loadRecentAttendance();
  };

  const loadRecentAttendance = async () => {
    const records = await storage.getRecords();
    const timetable = await storage.getTimetable();
    
    // Group by date
    const byDate: Record<string, any[]> = {};
    records.filter((r: any) => r.status !== 'unmarked').forEach((r: any) => {
      if (!byDate[r.date]) byDate[r.date] = [];
      const tt = timetable.find((t: any) => t.subject === r.subject);
      byDate[r.date].push({ ...r, subjectName: tt?.subjectName || r.subject });
    });

    const sortedDates = Object.keys(byDate).sort((a, b) => new Date(b).getTime() - new Date(a).getTime()).slice(0, 3);
    
    const grouped = sortedDates.map(dateStr => {
      const dayRecs = byDate[dateStr];
      
      // Calculate Check-in (first start time) and Check-out (last end time)
      const times = dayRecs.map(r => r.starttime).filter(Boolean).sort();
      const endTimes = dayRecs.map(r => r.endtime).filter(Boolean).sort();
      
      const checkIn = times.length > 0 ? times[0] : '-';
      const checkOut = endTimes.length > 0 ? endTimes[endTimes.length - 1] : '-';
      
      // Count present classes
      const attended = dayRecs.filter(r => r.status === 'present').length;
      
      return {
        date: dateStr,
        attended,
        total: dayRecs.length,
        checkIn,
        checkOut,
        records: dayRecs
      };
    });
    
    setRecentRecords(grouped);
  };

  const computeStats = async () => {
    const timetable = await storage.getTimetable();
    const records = await storage.getRecords();
    const baseCounts = await storage.getBaseCounts();
    
    let subjects = [...new Set(timetable.map((t: any) => t.subject))].filter(Boolean);
    const recordSubjects = [...new Set(records.map((r: any) => r.subject))].filter(Boolean);
    
    recordSubjects.forEach(rs => {
      if (!subjects.includes(rs)) {
        subjects.push(rs);
      }
    });

    let totalAttended = 0;
    let totalClasses = 0;

    subjects.forEach((sub: any) => {
      const subRecords = records.filter((r: any) => r.subject === sub && r.status !== 'unmarked');
      const presentRecs = subRecords.filter((r: any) => r.status === 'present').length;
      const totalRecs = subRecords.length;
      const baseTotal = baseCounts[sub] ? baseCounts[sub].total : 0;
      const baseAttended = baseCounts[sub] ? baseCounts[sub].attended : 0;
      totalAttended += (presentRecs + baseAttended);
      totalClasses += (totalRecs + baseTotal);
    });

    const percentage = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0;
    const bunksLeft = totalClasses > 0 ? Math.max(0, Math.floor((totalAttended / 0.75) - totalClasses)) : 0;
    setOverall({ attended: totalAttended, total: totalClasses, bunksLeft, percentage });
  };

  const findNextClass = async () => {
    const todayStr = dateUtils.formatDate(new Date());
    const todayClasses = await timetableService.getClassesForDate(todayStr);
    const records = (await storage.getRecords()).filter((r: any) => r.date === todayStr);
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const next = todayClasses.find((cls: any) => {
      if (!cls.starttime) return false;
      const [h, m] = cls.starttime.split(':').map(Number);
      const classMinutes = h * 60 + (m || 0);
      const rec = records.find((r: any) => r.hour === cls.hour && r.subject === cls.subject);
      return classMinutes >= currentMinutes - 30 && !rec;
    });
    setNextClass(next || null);
  };

  const markClass = async (status: string) => {
    if (!nextClass) return;
    if (status === 'present') haptics.success();
    else haptics.medium();

    const todayStr = dateUtils.formatDate(new Date());
    await storage.addRecord({ date: todayStr, subject: nextClass.subject, hour: nextClass.hour, status });
    notificationService.notifyAttendanceMarked(
      nextClass.subjectName || nextClass.subject,
      status as 'present' | 'absent',
      todayStr,
    );
    refreshWidget();
    await computeStats();
    await findNextClass();
    await loadRecentAttendance();
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  };
  const firstName = profile.name ? profile.name.split(' ')[0] : 'Student';
  const getTodayLabel = () => new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });

  const renderHeader = () => (
    <>
      <AnimatedFadeIn delay={0}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.dateText}>{getTodayLabel()}</Text>
            <Text style={styles.largeTitle}>Today</Text>
          </View>
          <TouchableOpacity style={styles.iconButton}>
            <MaterialIcons name="notifications-none" size={22} color={theme.colors.onSurface} />
          </TouchableOpacity>
        </View>
      </AnimatedFadeIn>

      <AnimatedFadeIn delay={50}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <AttendanceRing percentage={overall.percentage} />
            <View style={styles.summaryCopy}>
              <Text style={styles.summaryTitle}>Overall Attendance</Text>
              <Text style={styles.summaryText}>
                {overall.percentage >= 75
                  ? <>You can miss <Text style={styles.summaryStrong}>{overall.bunksLeft} more class{overall.bunksLeft !== 1 ? 'es' : ''}</Text> and stay above 75%.</>
                  : <>You are below the <Text style={styles.summaryStrong}>75%</Text> target. Attend upcoming classes to recover.</>}
              </Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{overall.attended}</Text>
              <Text style={styles.statLabel}>Attended</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{overall.total - overall.attended}</Text>
              <Text style={styles.statLabel}>Missed</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{overall.total}</Text>
              <Text style={styles.statLabel}>Total Classes</Text>
            </View>
          </View>
        </View>
      </AnimatedFadeIn>

      <AnimatedFadeIn delay={100}>
        <Text style={styles.sectionTitle}>Next Class</Text>
        <View style={styles.nextCard}>
          {nextClass ? (
            <>
              <View style={styles.nextHead}>
                <Text style={styles.nextWhen}>Starts {nextClass.starttime}</Text>
                <Text style={styles.nextRoom}>Room {nextClass.room || 'TBA'}</Text>
              </View>
              <Text style={styles.nextName}>{nextClass.subjectName || nextClass.subject}</Text>
              <Text style={styles.nextMeta}>{nextClass.starttime} – {nextClass.endtime}</Text>
              <View style={styles.nextActions}>
                <TouchableOpacity style={styles.presentBtn} onPress={() => markClass('present')} activeOpacity={0.85}>
                  <Text style={styles.presentBtnText}>Mark Present</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.absentBtn} onPress={() => markClass('absent')} activeOpacity={0.85}>
                  <Text style={styles.absentBtnText}>Mark Absent</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.nextName}>No more classes</Text>
              <Text style={styles.nextMeta}>You're all set for today!</Text>
            </>
          )}
        </View>
      </AnimatedFadeIn>

      <AnimatedFadeIn delay={150}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Attendance</Text>
          <TouchableOpacity onPress={() => router.push('/calendar')}>
            <Text style={styles.seeMoreBtn}>See all</Text>
          </TouchableOpacity>
        </View>
      </AnimatedFadeIn>
    </>
  );

  const renderRecentRecord = ({ item, index }: { item: any, index: number }) => (
    <AnimatedFadeIn delay={150 + (index * 40)}>
      <View style={styles.historyRow}>
        <View style={styles.historyDateTile}>
          <Text style={styles.historyDateNum}>{new Date(item.date).getDate()}</Text>
          <Text style={styles.historyDateDay}>{new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' })}</Text>
        </View>
        <View style={styles.historyRightContent}>
          <Text style={styles.historySubjectName}>{item.attended}/{item.total} Classes Attended</Text>
          <Text style={styles.historyMoreText}>{item.checkIn} to {item.checkOut}</Text>
        </View>
        <Chevron />
      </View>
    </AnimatedFadeIn>
  );

  // Still loading config — show nothing to prevent a flash
  if (isConfigured === null) return null;

  // Not configured — show a setup prompt; navigate only on explicit button tap
  if (isConfigured === false) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 32 }]}>
        <MaterialIcons name="sync-lock" size={64} color={theme.colors.primary} />
        <Text style={{ fontSize: 22, fontFamily: 'Manrope-Bold', color: theme.colors.onSurface, marginTop: 24, textAlign: 'center' }}>
          Setup Required
        </Text>
        <Text style={{ fontSize: 15, color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 12, lineHeight: 22 }}>
          Connect your Linways account to start tracking attendance automatically.
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/settings-modals/linways-sync')}
          style={{ backgroundColor: theme.colors.primary, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 999, marginTop: 32 }}
        >
          <Text style={{ color: theme.colors.onPrimary, fontFamily: 'Manrope-SemiBold', fontSize: 16 }}>Connect Linways</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={recentRecords}
        keyExtractor={(item, index) => item.date || index.toString()}
        ListHeaderComponent={renderHeader()}
        renderItem={renderRecentRecord}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <AnimatedFadeIn delay={150}>
            <View style={styles.emptyHistory}>
              <Text style={styles.emptyText}>No recent attendance records</Text>
            </View>
          </AnimatedFadeIn>
        }
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />
    </SafeAreaView>
  );
}

const makeStyles = (theme: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 120 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  dateText: { fontSize: 15, fontWeight: '500', color: theme.colors.onSurfaceVariant },
  largeTitle: { fontSize: 34, fontWeight: '700', letterSpacing: -0.4, color: theme.colors.onSurface, marginTop: 2 },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.surfaceVariant, marginTop: 14 },
  summaryCard: { backgroundColor: theme.colors.surface, borderRadius: 26, padding: 20, marginTop: 18 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  summaryCopy: { flex: 1 },
  summaryTitle: { fontSize: 17, fontWeight: '600', color: theme.colors.onSurface },
  summaryText: { fontSize: 15, lineHeight: 21, color: theme.colors.onSurfaceVariant, marginTop: 5 },
  summaryStrong: { fontWeight: '600', color: theme.colors.onSurface },
  statsRow: { flexDirection: 'row', marginTop: 18, paddingTop: 15, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.outline },
  stat: { flex: 1 },
  statValue: { fontSize: 20, fontWeight: '600', color: theme.colors.onSurface },
  statLabel: { fontSize: 13, color: theme.colors.onSurfaceVariant, marginTop: 1 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26 },
  sectionTitle: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3, color: theme.colors.onSurface, marginTop: 26, marginBottom: 10 },
  seeMoreBtn: { color: theme.colors.primary, fontSize: 15, fontWeight: '500' },
  nextCard: { backgroundColor: theme.colors.surface, borderRadius: 26, padding: 20 },
  nextHead: { flexDirection: 'row', justifyContent: 'space-between' },
  nextWhen: { fontSize: 13, fontWeight: '600', color: '#FF9F0A' },
  nextRoom: { fontSize: 13, color: theme.colors.onSurfaceVariant },
  nextName: { fontSize: 17, fontWeight: '600', lineHeight: 22, color: theme.colors.onSurface, marginTop: 7 },
  nextMeta: { fontSize: 15, color: theme.colors.onSurfaceVariant, marginTop: 2 },
  nextActions: { flexDirection: 'row', gap: 12, marginTop: 18 },
  presentBtn: { flex: 1, backgroundColor: theme.colors.secondary, borderRadius: 999, paddingVertical: 14, alignItems: 'center' },
  presentBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  absentBtn: { flex: 0.8, backgroundColor: theme.colors.surfaceVariant, borderRadius: 999, paddingVertical: 14, alignItems: 'center' },
  absentBtnText: { color: theme.colors.onSurface, fontSize: 16, fontWeight: '600' },
  historyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface, borderRadius: 26, padding: 16, gap: 14 },
  historyDateTile: { width: 52, height: 52, borderRadius: 14, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
  historyDateNum: { fontSize: 20, fontWeight: '700', color: '#fff', lineHeight: 22 },
  historyDateDay: { fontSize: 11, fontWeight: '500', color: 'rgba(255,255,255,0.85)' },
  historyRightContent: { flex: 1 },
  historySubjectName: { fontSize: 16, color: theme.colors.onSurface },
  historyMoreText: { fontSize: 14, color: theme.colors.onSurfaceVariant, marginTop: 1 },
  emptyHistory: { alignItems: 'center', padding: 24, backgroundColor: theme.colors.surface, borderRadius: 26 },
  emptyText: { color: theme.colors.onSurfaceVariant, fontSize: 15 },
});
